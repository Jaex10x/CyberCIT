"""JSON API for the CyberCIT site: accounts, progress and a person's own exercises.

The site and this API share one address, so Django's session cookie signs people in
and its CSRF protection covers every change. An account is optional: the site works
without one and keeps progress in the browser.

Errors come back as {"errors": {field: message}}, with "form" for the whole form.
"""

import json
import re
from functools import wraps

from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.forms import PasswordResetForm, SetPasswordForm
from django.contrib.auth.tokens import default_token_generator
from django.core.cache import cache
from django.db import transaction
from django.http import JsonResponse
from django.utils.http import urlsafe_base64_decode
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.debug import sensitive_variables

from .forms import SignupForm
from .models import Exercise, FinishedItem, User

REMEMBER_ME_SECONDS = 60 * 60 * 24 * 14  # 2 weeks
MAX_BODY = 200_000  # bytes
MAX_ITEMS = 500  # finished lessons, labs and exercises of one person
MAX_EXERCISES = 100
MAX_DEVICES = 40
MAX_GOALS = 12
ITEM_RE = re.compile(r'[a-z0-9-]{1,60}')

# Wrong passwords allowed for one email from one address before a pause.
LOGIN_TRIES = 8
LOGIN_PAUSE_SECONDS = 10 * 60
RESET_TRIES = 4

WRONG_LOGIN = 'That email and password do not match an account.'
TOO_MANY = 'Too many tries. Wait ten minutes, then try again.'
BAD_LINK = 'This link has expired or was already used. Ask for a new one.'


def _error(message, status=400, field='form'):
    return JsonResponse({'errors': {field: message}}, status=status)


def _form_errors(form):
    return {
        'form' if field == '__all__' else field: messages[0]['message']
        for field, messages in form.errors.get_json_data().items()
    }


def api(*methods, account=False):
    """A JSON view: checks the method, reads the body into request.data, and with
    account=True answers 401 when nobody is logged in."""

    def decorate(view):
        @wraps(view)
        @never_cache
        def wrapped(request, *args, **kwargs):
            if request.method not in methods:
                response = _error('This address does not accept that.', 405)
                response['Allow'] = ', '.join(methods)
                return response
            if account and not request.user.is_authenticated:
                return _error('Log in first.', 401)
            request.data = {}
            if request.method in ('POST', 'PUT'):
                if len(request.body) > MAX_BODY:
                    return _error('That is too large to save.', 413)
                try:
                    request.data = json.loads(request.body or b'{}')
                except ValueError:
                    request.data = None
                # Postgres cannot store a NUL character.
                if not isinstance(request.data, dict) or rb'\u0000' in request.body:
                    return _error('The request is not valid JSON.')
            return view(request, *args, **kwargs)

        return wrapped

    return decorate


def _text(data, key):
    value = data.get(key)
    return value if isinstance(value, str) else ''


def _items(value):
    """The valid item ids in a list from the browser."""
    if not isinstance(value, list):
        return []
    return [i for i in dict.fromkeys(v for v in value if isinstance(v, str)) if ITEM_RE.fullmatch(i)]


# ---- Limits on guessing ----------------------------------------------------------


def _tries_key(request, action, email):
    return f'{action}:{request.META.get("REMOTE_ADDR")}:{email.strip().lower()[:254]}'.replace(' ', '_')


def _count_try(key):
    if not cache.add(key, 1, LOGIN_PAUSE_SECONDS):
        try:
            cache.incr(key)
        except ValueError:  # it expired in between
            cache.set(key, 1, LOGIN_PAUSE_SECONDS)


# ---- Accounts --------------------------------------------------------------------


def _finished(user):
    return list(user.finished.order_by('pk').values_list('item', flat=True))


def _finish(user, items):
    room = MAX_ITEMS - user.finished.count()
    known = set(user.finished.filter(item__in=items).values_list('item', flat=True))
    new = [i for i in items if i not in known][: max(0, room)]
    FinishedItem.objects.bulk_create([FinishedItem(user=user, item=i) for i in new], ignore_conflicts=True)


def _me(user, status=200):
    return JsonResponse(
        {
            'user': {'id': user.pk, 'name': user.full_name, 'email': user.email},
            'done': _finished(user),
        },
        status=status,
    )


@ensure_csrf_cookie
@api('GET')
def me(request):
    """Who is logged in. Also gives the browser its CSRF cookie."""
    if request.user.is_authenticated:
        return _me(request.user)
    return JsonResponse({'user': None})


@sensitive_variables('password', 'form')
@api('POST')
def signup(request):
    password = _text(request.data, 'password')
    form = SignupForm(
        data={
            'full_name': _text(request.data, 'name'),
            'email': _text(request.data, 'email'),
            'password': password,
            'confirm': password,
        }
    )
    if not form.is_valid():
        errors = _form_errors(form)
        errors.pop('confirm', None)
        if 'full_name' in errors:
            errors['name'] = errors.pop('full_name')
        return JsonResponse({'errors': errors}, status=400)
    with transaction.atomic():
        user = form.save()
        _finish(user, _items(request.data.get('done')))
    login(request, user, backend=settings.AUTHENTICATION_BACKENDS[0])
    request.session.set_expiry(REMEMBER_ME_SECONDS)
    return _me(user, 201)


@sensitive_variables('password')
@api('POST')
def log_in(request):
    email, password = _text(request.data, 'email'), _text(request.data, 'password')
    key = _tries_key(request, 'login', email)
    if cache.get(key, 0) >= LOGIN_TRIES:
        return _error(TOO_MANY, 429)
    user = authenticate(request, username=email, password=password)
    if user is None:
        _count_try(key)
        return _error(WRONG_LOGIN)
    cache.delete(key)
    login(request, user)
    request.session.set_expiry(REMEMBER_ME_SECONDS if request.data.get('remember') is True else 0)
    _finish(user, _items(request.data.get('done')))
    return _me(user)


@api('POST')
def log_out(request):
    logout(request)
    return JsonResponse({'user': None})


@api('POST')
def forgot_password(request):
    """Emails a link to choose a new password. The answer is the same whether or not
    the email has an account."""
    form = PasswordResetForm({'email': _text(request.data, 'email').strip()})
    if not form.is_valid():
        return _error('That does not look like an email address.', field='email')
    key = _tries_key(request, 'reset', form.cleaned_data['email'])
    if cache.get(key, 0) < RESET_TRIES:
        _count_try(key)
        form.save(
            # The address comes from the settings. The Host header of a request can be faked.
            domain_override=settings.SITE_URL,
            subject_template_name='api/reset_subject.txt',
            email_template_name='api/reset_email.txt',
        )
    return JsonResponse({'sent': True})


def _user_of_link(data):
    try:
        user = User.objects.get(pk=urlsafe_base64_decode(_text(data, 'uid')).decode(), is_active=True)
    except (User.DoesNotExist, ValueError, OverflowError):
        return None
    return user if default_token_generator.check_token(user, _text(data, 'token')) else None


@sensitive_variables('password', 'form')
@api('POST')
def reset_password(request):
    user = _user_of_link(request.data)
    if user is None:
        return _error(BAD_LINK)
    password = _text(request.data, 'password')
    form = SetPasswordForm(user, {'new_password1': password, 'new_password2': password})
    if not form.is_valid():
        errors = _form_errors(form)
        message = errors.get('new_password2') or errors.get('new_password1') or errors.get('form')
        return _error(message, field='password')
    form.save()  # this also ends the sessions that used the old password
    return JsonResponse({'changed': True})


# ---- Progress --------------------------------------------------------------------


@api('GET', 'POST', account=True)
def progress(request):
    """GET the finished items. POST {"add": [...], "remove": [...]} to change them."""
    if request.method == 'POST':
        remove = _items(request.data.get('remove'))
        with transaction.atomic():
            request.user.finished.filter(item__in=remove).delete()
            _finish(request.user, [i for i in _items(request.data.get('add')) if i not in remove])
    return JsonResponse({'done': _finished(request.user)})


# ---- Exercises -------------------------------------------------------------------


def _exercise_data(e):
    return {
        'id': e.pk,
        'title': e.title,
        'brief': e.brief,
        'net': e.net,
        'goals': e.goals,
        'remove': e.remove,
    }


def _exercise_problem(data):
    """What stops this exercise from being saved, as {field: message}, or None. The
    site checks the network itself; this only keeps the stored shape sane."""
    title, net, goals, remove = (data.get(k) for k in ('title', 'net', 'goals', 'remove'))
    if not isinstance(title, str) or not title.strip():
        return {'title': 'Give the exercise a title.'}
    if len(title) > 80:
        return {'title': 'Use at most 80 characters.'}
    if len(_text(data, 'brief')) > 600:
        return {'brief': 'Use at most 600 characters.'}
    devices = net.get('devices') if isinstance(net, dict) else None
    cables = net.get('cables') if isinstance(net, dict) else None
    if not isinstance(devices, list) or not isinstance(cables, list) or not devices:
        return {'form': 'Put at least one device on the bench.'}
    if len(devices) > MAX_DEVICES or len(cables) > MAX_DEVICES * 4:
        return {'form': f'Use at most {MAX_DEVICES} devices.'}
    if not all(isinstance(x, dict) for x in devices + cables):
        return {'form': 'The network could not be read.'}
    if not isinstance(goals, list) or not goals or not all(isinstance(g, dict) for g in goals):
        return {'form': 'Add at least one goal.'}
    if len(goals) > MAX_GOALS:
        return {'form': f'Use at most {MAX_GOALS} goals.'}
    if not isinstance(remove, list) or not set(map(str, remove)) <= {'cables', 'addresses', 'routes'}:
        return {'form': 'Choose what is missing at the start.'}
    return None


def _fill(exercise, data):
    exercise.title = ' '.join(data['title'].split())
    exercise.brief = _text(data, 'brief').strip()
    exercise.net = {'devices': data['net']['devices'], 'cables': data['net']['cables']}
    exercise.goals = data['goals']
    exercise.remove = data['remove']
    exercise.save()


@api('GET', 'POST', account=True)
def exercises(request):
    mine = request.user.exercises
    if request.method == 'GET':
        return JsonResponse({'exercises': [_exercise_data(e) for e in mine.all()]})
    if mine.count() >= MAX_EXERCISES:
        return _error(f'You have {MAX_EXERCISES} exercises, the most an account can hold. Delete one first.')
    problem = _exercise_problem(request.data)
    if problem:
        return JsonResponse({'errors': problem}, status=400)
    exercise = Exercise(owner=request.user)
    _fill(exercise, request.data)
    return JsonResponse({'exercise': _exercise_data(exercise)}, status=201)


@api('PUT', 'DELETE', account=True)
def exercise(request, pk):
    # Someone else's exercise answers the same as one that does not exist.
    found = request.user.exercises.filter(pk=pk).first()
    if found is None:
        return _error('This exercise no longer exists.', 404)
    if request.method == 'DELETE':
        with transaction.atomic():
            request.user.finished.filter(item=f'mine-{pk}').delete()
            found.delete()
        return JsonResponse({'deleted': True})
    problem = _exercise_problem(request.data)
    if problem:
        return JsonResponse({'errors': problem}, status=400)
    _fill(found, request.data)
    return JsonResponse({'exercise': _exercise_data(found)})

"""Pages for the CyberCIT React frontend.

Django serves the built frontend (FRONTEND_DIST/index.html) for every page,
with the page's data put into a <script id="page-data"> tag: the CSRF token,
the signed-in user, the Supabase settings for Google sign-in, and on a failed
form post the errors and the values typed (never the password). The forms post
straight back here as normal HTML forms.
"""

import logging
from pathlib import Path

from django.conf import settings
from django.contrib.auth import login as auth_login
from django.contrib.auth.decorators import login_required
from django.core.exceptions import ImproperlyConfigured
from django.http import HttpResponse
from django.middleware.csrf import get_token
from django.shortcuts import redirect, resolve_url
from django.utils.html import json_script
from django.utils.http import url_has_allowed_host_and_scheme, urlencode
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.debug import sensitive_post_parameters
from django.views.decorators.http import require_POST

from . import supabase_auth
from .forms import GoogleSignupForm, LoginForm, SignupForm
from .models import User

log = logging.getLogger(__name__)

REMEMBER_ME_SECONDS = 60 * 60 * 24 * 14  # 2 weeks
BROWSER_SESSION = 0  # the session ends when the browser closes

# Session keys: a message for the next login page, and a Google sign-in that
# still needs its account finished.
LOGIN_ERROR_KEY = 'login_error'
GOOGLE_SIGNUP_KEY = 'google_signup'

GOOGLE_FAILED = 'Google sign in didn’t work. Please try again, or use your email or student ID.'
GOOGLE_UNAVAILABLE = 'Google sign in isn’t available right now. Please use your email or student ID.'
ACCOUNT_DISABLED = 'This account can’t sign in right now. Ask your teacher or school IT office for help.'


def _index_html():
    index = Path(settings.FRONTEND_DIST) / 'index.html'
    try:
        return index.read_text(encoding='utf-8')
    except FileNotFoundError:
        raise ImproperlyConfigured(
            f'No frontend build at {index}. Run "npm run build" in the CyberCIT folder, '
            'or point FRONTEND_DIST in .env at its dist folder.'
        )


def _user_data(user):
    if not user.is_authenticated:
        return None
    return {
        'fullName': user.full_name,
        'email': user.email,
        'role': user.role,
        'studentId': user.student_id,
    }


def _form_data(form, values):
    errors = {}
    for field, messages in form.errors.get_json_data().items():
        errors['form' if field == '__all__' else field] = messages[0]['message']
    return {'values': values, 'errors': errors}


def _supabase_data():
    # The publishable key is meant for browsers; it only starts the Google sign-in.
    if not supabase_auth.is_configured():
        return None
    return {'url': settings.SUPABASE_URL, 'publishableKey': settings.SUPABASE_PUBLISHABLE_KEY}


def _render_page(request, data=None):
    payload = {
        'csrfToken': get_token(request),
        'user': _user_data(request.user),
        'supabase': _supabase_data(),
        **(data or {}),
    }
    html = _index_html().replace('</head>', f'{json_script(payload, "page-data")}\n</head>', 1)
    return HttpResponse(html)


def _next_url(request):
    """Where to go after logging in: ?next= if it is on this site, else home."""
    candidate = request.POST.get('next') or request.GET.get('next')
    if candidate and url_has_allowed_host_and_scheme(
        candidate, allowed_hosts={request.get_host()}, require_https=request.is_secure()
    ):
        return candidate
    return resolve_url(settings.LOGIN_REDIRECT_URL)


def landing(request):
    return _render_page(request)


@sensitive_post_parameters('password')
@csrf_protect
@never_cache
def login_view(request):
    next_url = _next_url(request)
    if request.user.is_authenticated:
        return redirect(next_url)

    if request.method != 'POST':
        data = {'next': next_url}
        # A Google sign-in that failed sends the user back here with a message.
        error = request.session.pop(LOGIN_ERROR_KEY, None)
        if error:
            data['form'] = {'values': {}, 'errors': {'form': error}}
        return _render_page(request, data)

    form = LoginForm(request, data=request.POST)
    if form.is_valid():
        _log_in(request, form.user, form.cleaned_data['remember'])
        return redirect(next_url)

    values = {
        'identifier': request.POST.get('identifier', ''),
        'role': request.POST.get('role', User.Role.STUDENT),
        'remember': bool(request.POST.get('remember')),
    }
    return _render_page(request, {'next': next_url, 'form': _form_data(form, values)})


@sensitive_post_parameters('password', 'confirm')
@csrf_protect
@never_cache
def signup_view(request):
    if request.user.is_authenticated:
        return redirect(settings.LOGIN_REDIRECT_URL)

    if request.method != 'POST':
        return _render_page(request)

    form = SignupForm(data=request.POST)
    if form.is_valid():
        user = form.save()
        auth_login(request, user)
        request.session.set_expiry(BROWSER_SESSION)
        return redirect(settings.LOGIN_REDIRECT_URL)

    values = {field: request.POST.get(field, '') for field in ('full_name', 'email', 'role', 'student_id')}
    return _render_page(request, {'form': _form_data(form, values)})


def _log_in(request, user, remember):
    auth_login(request, user)
    request.session.set_expiry(REMEMBER_ME_SECONDS if remember else BROWSER_SESSION)


def _back_to_login(request, message, next_url):
    request.session[LOGIN_ERROR_KEY] = message
    url = resolve_url(settings.LOGIN_URL)
    if next_url != resolve_url(settings.LOGIN_REDIRECT_URL):
        url += '?' + urlencode({'next': next_url})
    return redirect(url)


@never_cache
def auth_callback(request):
    """Where Supabase Auth sends the browser back after Google. The React page
    finishes the sign-in and posts the token to google_login."""
    return _render_page(request)


@sensitive_post_parameters('access_token')
@csrf_protect
@never_cache
@require_POST
def google_login(request):
    """Sign in with the Supabase access token from a Google sign-in."""
    next_url = _next_url(request)
    remember = bool(request.POST.get('remember'))
    token = request.POST.get('access_token', '')

    try:
        identity = supabase_auth.google_identity(token)
    except supabase_auth.SupabaseUnavailable as error:
        log.warning('Google sign-in: Supabase Auth unavailable: %s', error)
        return _back_to_login(request, GOOGLE_UNAVAILABLE, next_url)
    if identity is None:
        return _back_to_login(request, GOOGLE_FAILED, next_url)
    supabase_auth.end_session(token)

    # The account this Google login belongs to: the one it was linked to before,
    # else the one with the same (Google-verified) email, which it links to now.
    user = User.objects.filter(supabase_id=identity['supabase_id']).first()
    if user is None:
        user = User.objects.filter(email__iexact=identity['email']).first()
        if user is not None and user.supabase_id is not None:
            # That email's account is already linked to another Supabase user.
            return _back_to_login(request, GOOGLE_FAILED, next_url)

    if user is None:
        # A new account: ask for the rest (role, student ID) first.
        request.session[GOOGLE_SIGNUP_KEY] = {**identity, 'next': next_url, 'remember': remember}
        return redirect('google_signup')

    if not user.is_active:
        return _back_to_login(request, ACCOUNT_DISABLED, next_url)
    if user.supabase_id is None:
        user.supabase_id = identity['supabase_id']
        user.save(update_fields=['supabase_id'])
    _log_in(request, user, remember)
    return redirect(next_url)


@csrf_protect
@never_cache
def google_signup_view(request):
    """Finish a new account after a first Google sign-in."""
    if request.user.is_authenticated:
        return redirect(settings.LOGIN_REDIRECT_URL)
    pending = request.session.get(GOOGLE_SIGNUP_KEY)
    if not pending:
        return redirect('signup')

    google = {'email': pending['email'], 'fullName': pending['full_name']}
    if request.method != 'POST':
        return _render_page(request, {'google': google})

    form = GoogleSignupForm(
        data=request.POST, email=pending['email'], supabase_id=pending['supabase_id']
    )
    if form.is_valid():
        user = form.save()
        del request.session[GOOGLE_SIGNUP_KEY]
        _log_in(request, user, pending['remember'])
        return redirect(pending['next'])

    values = {field: request.POST.get(field, '') for field in ('full_name', 'role', 'student_id')}
    return _render_page(request, {'google': google, 'form': _form_data(form, values)})


@login_required
@never_cache
def home(request):
    return _render_page(request)

"""Pages for the CyberCIT React frontend.

Django serves the built frontend (FRONTEND_DIST/index.html) for every page,
with the page's data put into a <script id="page-data"> tag: the CSRF token,
the signed-in user, and on a failed form post the errors and the values typed
(never the password). The forms post straight back here as normal HTML forms.
"""

from pathlib import Path

from django.conf import settings
from django.contrib.auth import login as auth_login
from django.contrib.auth.decorators import login_required
from django.core.exceptions import ImproperlyConfigured
from django.http import HttpResponse
from django.middleware.csrf import get_token
from django.shortcuts import redirect, resolve_url
from django.utils.html import json_script
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.debug import sensitive_post_parameters

from .forms import LoginForm, SignupForm
from .models import User

REMEMBER_ME_SECONDS = 60 * 60 * 24 * 14  # 2 weeks
BROWSER_SESSION = 0  # the session ends when the browser closes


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


def _render_page(request, data=None):
    payload = {'csrfToken': get_token(request), 'user': _user_data(request.user), **(data or {})}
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
        return _render_page(request, {'next': next_url})

    form = LoginForm(request, data=request.POST)
    if form.is_valid():
        auth_login(request, form.user)
        remember = form.cleaned_data['remember']
        request.session.set_expiry(REMEMBER_ME_SECONDS if remember else BROWSER_SESSION)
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


@login_required
@never_cache
def home(request):
    return _render_page(request)

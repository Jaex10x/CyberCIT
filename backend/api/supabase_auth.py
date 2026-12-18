"""Sign in with Google, through Supabase Auth.

The browser does the Google part with supabase-js and gets a Supabase access
token. It posts that token here, and Django asks Supabase Auth who it belongs
to (GET /auth/v1/user). Supabase checks the signature, expiry and session, so
Django never has to verify a JWT itself. After that Django keeps its own
session, and the Supabase session is signed out.
"""

import json
import logging
import urllib.error
import urllib.request

from django.conf import settings

log = logging.getLogger(__name__)

TIMEOUT_SECONDS = 10


class SupabaseUnavailable(Exception):
    """Supabase Auth couldn't be reached, or answered with something unexpected."""


def is_configured():
    return bool(settings.SUPABASE_URL and settings.SUPABASE_PUBLISHABLE_KEY)


def _call(method, path, access_token):
    request = urllib.request.Request(
        f'{settings.SUPABASE_URL}/auth/v1/{path}',
        method=method,
        headers={
            'apikey': settings.SUPABASE_PUBLISHABLE_KEY,
            'Authorization': f'Bearer {access_token}',
        },
    )
    return urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS)


def google_identity(access_token):
    """Who a Supabase access token belongs to, if they signed in with Google.

    Returns {'supabase_id', 'email', 'full_name'}, or None when the token is
    not valid, or its user has no Google identity with a verified email that
    matches theirs. Raises SupabaseUnavailable if Supabase can't be asked.
    """
    if not access_token or not is_configured():
        return None
    try:
        with _call('GET', 'user', access_token) as response:
            user = json.load(response)
    except urllib.error.HTTPError as error:
        if error.code in (400, 401, 403, 404):
            return None  # not a valid token, or its session has ended
        raise SupabaseUnavailable(f'Supabase Auth answered {error.code}') from error
    except (urllib.error.URLError, TimeoutError, ValueError) as error:
        raise SupabaseUnavailable(str(error)) from error

    email = (user.get('email') or '').strip().lower()
    google = next(
        (i for i in user.get('identities') or [] if i.get('provider') == 'google'),
        None,
    )
    if not google or not email or not user.get('email_confirmed_at'):
        return None
    data = google.get('identity_data') or {}
    # Only trust the email Google itself verified. This also shuts out anyone
    # who made a Supabase account some other way with someone else's email.
    if not data.get('email_verified') or (data.get('email') or '').strip().lower() != email:
        return None

    name = data.get('full_name') or data.get('name') or ''
    return {
        'supabase_id': user['id'],
        'email': email,
        'full_name': ' '.join(name.split()),
    }


def end_session(access_token):
    """Sign the token's Supabase session out: Django has its own from here on."""
    try:
        _call('POST', 'logout?scope=local', access_token).close()
    except (urllib.error.URLError, TimeoutError) as error:
        # The user is signed in to Django either way; the Supabase session just
        # lives until it expires.
        log.warning('Could not sign out of Supabase Auth: %s', error)

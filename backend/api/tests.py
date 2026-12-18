import json
import re
import shutil
import tempfile
from pathlib import Path

from django.contrib.auth import SESSION_KEY
from django.test import TestCase, override_settings
from django.urls import reverse

from .forms import INVALID_LOGIN
from .models import User

PASSWORD = 'Packet-Tracer-42!'
PAGE_DATA_RE = re.compile(r'<script id="page-data" type="application/json">(.*?)</script>', re.S)


class PageTestCase(TestCase):
    """Serves a stand-in frontend build, so the tests don't need `npm run build`."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls._dist = tempfile.mkdtemp()
        Path(cls._dist, 'index.html').write_text(
            '<!doctype html><html><head><title>CyberCIT</title></head>'
            '<body><div id="root"></div></body></html>',
            encoding='utf-8',
        )
        cls._settings = override_settings(FRONTEND_DIST=cls._dist)
        cls._settings.enable()

    @classmethod
    def tearDownClass(cls):
        cls._settings.disable()
        shutil.rmtree(cls._dist, ignore_errors=True)
        super().tearDownClass()

    def page_data(self, response):
        match = PAGE_DATA_RE.search(response.content.decode())
        self.assertIsNotNone(match, 'page-data script missing')
        return json.loads(match.group(1))

    def make_student(self, **fields):
        data = {
            'email': 'alex.reyes@school.edu',
            'full_name': 'Alex Reyes',
            'role': User.Role.STUDENT,
            'student_id': '2024-00123',
            **fields,
        }
        return User.objects.create_user(password=PASSWORD, **data)

    def signup_data(self, **fields):
        return {
            'full_name': 'Maria Santos',
            'email': 'maria.santos@school.edu',
            'role': 'student',
            'student_id': '2024-00456',
            'password': PASSWORD,
            'confirm': PASSWORD,
            **fields,
        }


class SignupTests(PageTestCase):
    def test_signup_creates_user_and_logs_them_in(self):
        response = self.client.post(reverse('signup'), self.signup_data())

        self.assertRedirects(response, reverse('home'), fetch_redirect_response=False)
        user = User.objects.get(email='maria.santos@school.edu')
        self.assertEqual(user.full_name, 'Maria Santos')
        self.assertEqual(user.student_id, '2024-00456')
        self.assertNotEqual(user.password, PASSWORD)  # hashed, never stored as typed
        self.assertTrue(user.check_password(PASSWORD))
        self.assertEqual(str(user.pk), self.client.session[SESSION_KEY])

        home = self.client.get(reverse('home'))
        self.assertEqual(self.page_data(home)['user']['fullName'], 'Maria Santos')

    def test_duplicate_email_is_rejected(self):
        self.make_student(email='maria.santos@school.edu', student_id='2023-99999')

        response = self.client.post(
            reverse('signup'), self.signup_data(email='Maria.Santos@School.edu')
        )

        self.assertEqual(response.status_code, 200)
        form = self.page_data(response)['form']
        self.assertIn('email', form['errors'])
        self.assertEqual(form['values']['full_name'], 'Maria Santos')  # input kept
        self.assertNotIn('password', form['values'])
        self.assertEqual(User.objects.count(), 1)
        self.assertNotIn(SESSION_KEY, self.client.session)

    def test_teacher_signs_up_without_student_id(self):
        response = self.client.post(
            reverse('signup'),
            self.signup_data(role='teacher', student_id='ignored', email='t@school.edu'),
        )
        self.assertRedirects(response, reverse('home'), fetch_redirect_response=False)
        self.assertIsNone(User.objects.get(email='t@school.edu').student_id)

    def test_mismatched_and_weak_passwords_are_rejected(self):
        response = self.client.post(
            reverse('signup'), self.signup_data(password='12345678', confirm='12345679')
        )
        errors = self.page_data(response)['form']['errors']
        self.assertIn('confirm', errors)
        self.assertIn('password', errors)
        self.assertFalse(User.objects.exists())


class LoginTests(PageTestCase):
    def setUp(self):
        self.user = self.make_student()

    def test_login_with_email(self):
        response = self.client.post(
            reverse('login'), {'identifier': 'ALEX.REYES@school.edu', 'password': PASSWORD}
        )
        self.assertRedirects(response, reverse('home'), fetch_redirect_response=False)
        self.assertEqual(str(self.user.pk), self.client.session[SESSION_KEY])

    def test_login_with_student_id(self):
        response = self.client.post(
            reverse('login'), {'identifier': '2024-00123', 'password': PASSWORD}
        )
        self.assertRedirects(response, reverse('home'), fetch_redirect_response=False)
        self.assertEqual(str(self.user.pk), self.client.session[SESSION_KEY])

    def test_wrong_password_shows_generic_error(self):
        wrong_password = self.client.post(
            reverse('login'), {'identifier': '2024-00123', 'password': 'not-it'}
        )
        unknown_user = self.client.post(
            reverse('login'), {'identifier': 'nobody@school.edu', 'password': PASSWORD}
        )

        for response in (wrong_password, unknown_user):
            form = self.page_data(response)['form']
            self.assertEqual(form['errors'], {'form': INVALID_LOGIN})
            self.assertNotIn('password', form['values'])
        self.assertEqual(self.page_data(wrong_password)['form']['values']['identifier'], '2024-00123')
        self.assertNotIn(SESSION_KEY, self.client.session)

    def test_remember_me_sets_session_length(self):
        self.client.post(reverse('login'), {'identifier': '2024-00123', 'password': PASSWORD})
        self.assertTrue(self.client.session.get_expire_at_browser_close())

        self.client.post(reverse('logout'))
        self.client.post(
            reverse('login'), {'identifier': '2024-00123', 'password': PASSWORD, 'remember': 'on'}
        )
        self.assertFalse(self.client.session.get_expire_at_browser_close())
        self.assertEqual(self.client.session.get_expiry_age(), 60 * 60 * 24 * 14)

    def test_login_sends_user_back_to_next(self):
        response = self.client.post(
            reverse('login') + '?next=/home/',
            {'identifier': '2024-00123', 'password': PASSWORD},
        )
        self.assertRedirects(response, '/home/', fetch_redirect_response=False)

    def test_login_ignores_offsite_next(self):
        response = self.client.post(
            reverse('login'),
            {'identifier': '2024-00123', 'password': PASSWORD, 'next': 'https://evil.example/'},
        )
        self.assertRedirects(response, reverse('home'), fetch_redirect_response=False)


class HomeAndLogoutTests(PageTestCase):
    def test_home_redirects_when_logged_out(self):
        response = self.client.get(reverse('home'))
        self.assertRedirects(
            response, f"{reverse('login')}?next=/home/", fetch_redirect_response=False
        )

    def test_logout_ends_session(self):
        self.make_student()
        self.client.post(reverse('login'), {'identifier': '2024-00123', 'password': PASSWORD})
        self.assertIn(SESSION_KEY, self.client.session)

        response = self.client.post(reverse('logout'))

        self.assertRedirects(response, reverse('landing'), fetch_redirect_response=False)
        self.assertNotIn(SESSION_KEY, self.client.session)
        self.assertEqual(self.client.get(reverse('home')).status_code, 302)

    def test_logout_rejects_get(self):
        self.assertEqual(self.client.get(reverse('logout')).status_code, 405)

    def test_forms_require_csrf_token(self):
        client = self.client_class(enforce_csrf_checks=True)
        response = client.post(reverse('login'), {'identifier': 'x', 'password': 'y'})
        self.assertEqual(response.status_code, 403)


GOOGLE_ID = '7d0f8a52-3c1e-4b6a-9f2d-1a2b3c4d5e6f'


def google_user(email='alex.reyes@school.edu', name='Alex Reyes', verified=True, provider='google'):
    """A Supabase Auth /user response for someone who signed in with Google."""
    return {
        'id': GOOGLE_ID,
        'email': email,
        'email_confirmed_at': '2026-12-18T05:00:00Z',
        'identities': [
            {
                'provider': provider,
                'identity_data': {'email': email, 'email_verified': verified, 'full_name': name},
            }
        ],
    }


@override_settings(SUPABASE_URL='https://example.supabase.co', SUPABASE_PUBLISHABLE_KEY='sb_publishable_test')
class GoogleIdentityTests(TestCase):
    """api.supabase_auth.google_identity, with Supabase Auth's answer faked."""

    def identity_for(self, body=None, error=None):
        from io import BytesIO
        from unittest import mock
        from urllib.error import HTTPError

        from . import supabase_auth

        def fake_urlopen(request, timeout):
            self.assertEqual(request.full_url, 'https://example.supabase.co/auth/v1/user')
            self.assertEqual(request.get_header('Authorization'), 'Bearer token-123')
            if error:
                raise HTTPError(request.full_url, error, 'error', {}, BytesIO(b'{}'))
            return BytesIO(json.dumps(body).encode())

        with mock.patch('urllib.request.urlopen', fake_urlopen):
            return supabase_auth.google_identity('token-123')

    def test_google_user(self):
        self.assertEqual(
            self.identity_for(google_user(email='Alex.Reyes@School.edu', name='  Alex   Reyes ')),
            {'supabase_id': GOOGLE_ID, 'email': 'alex.reyes@school.edu', 'full_name': 'Alex Reyes'},
        )

    def test_rejects_invalid_token(self):
        self.assertIsNone(self.identity_for(error=401))

    def test_rejects_other_providers_and_unverified_email(self):
        self.assertIsNone(self.identity_for(google_user(provider='email')))
        self.assertIsNone(self.identity_for(google_user(verified=False)))
        self.assertIsNone(self.identity_for({**google_user(), 'email_confirmed_at': None}))

    def test_supabase_errors_raise(self):
        from . import supabase_auth

        with self.assertRaises(supabase_auth.SupabaseUnavailable):
            self.identity_for(error=500)


class GoogleSignInTests(PageTestCase):
    """The views, with api.supabase_auth.google_identity faked."""

    def setUp(self):
        from unittest import mock

        self.identity = {'supabase_id': GOOGLE_ID, 'email': 'alex.reyes@school.edu', 'full_name': 'Alex Reyes'}
        patcher = mock.patch('api.supabase_auth.google_identity', side_effect=lambda token: self.identity)
        self.google_identity = patcher.start()
        self.addCleanup(patcher.stop)
        end = mock.patch('api.supabase_auth.end_session')
        self.end_session = end.start()
        self.addCleanup(end.stop)

    def sign_in(self, **data):
        return self.client.post(reverse('google_login'), {'access_token': 'token-123', **data})

    def test_existing_account_is_linked_and_signed_in(self):
        user = self.make_student()

        response = self.sign_in(remember='on')

        self.assertRedirects(response, reverse('home'), fetch_redirect_response=False)
        self.assertEqual(str(user.pk), self.client.session[SESSION_KEY])
        user.refresh_from_db()
        self.assertEqual(str(user.supabase_id), GOOGLE_ID)
        self.assertTrue(user.check_password(PASSWORD))  # password login still works
        self.assertFalse(self.client.session.get_expire_at_browser_close())
        self.end_session.assert_called_once_with('token-123')

    def test_linked_account_is_found_by_supabase_id(self):
        self.make_student(email='old@school.edu', supabase_id=GOOGLE_ID)
        self.sign_in()
        self.assertIn(SESSION_KEY, self.client.session)

    def test_email_linked_to_another_google_account_is_refused(self):
        self.make_student(supabase_id='00000000-0000-0000-0000-000000000001')
        response = self.sign_in()
        self.assertRedirects(response, reverse('login'), fetch_redirect_response=False)
        self.assertNotIn(SESSION_KEY, self.client.session)

    def test_bad_token_goes_back_to_login_with_message(self):
        self.identity = None

        response = self.sign_in(next='/home/')

        self.assertRedirects(response, f"{reverse('login')}", fetch_redirect_response=False)
        page = self.page_data(self.client.get(reverse('login')))
        self.assertIn('Google sign in didn’t work', page['form']['errors']['form'])
        # The message shows once.
        self.assertNotIn('form', self.page_data(self.client.get(reverse('login'))))

    def test_supabase_down_shows_unavailable_message(self):
        from . import supabase_auth

        self.google_identity.side_effect = supabase_auth.SupabaseUnavailable('down')
        self.sign_in()
        page = self.page_data(self.client.get(reverse('login')))
        self.assertIn('isn’t available', page['form']['errors']['form'])

    def test_inactive_account_is_refused(self):
        self.make_student(is_active=False)
        self.sign_in()
        self.assertNotIn(SESSION_KEY, self.client.session)

    def test_new_user_finishes_signup(self):
        response = self.sign_in(next='/home/#/practice')
        self.assertRedirects(response, reverse('google_signup'), fetch_redirect_response=False)
        self.assertNotIn(SESSION_KEY, self.client.session)

        page = self.page_data(self.client.get(reverse('google_signup')))
        self.assertEqual(page['google'], {'email': 'alex.reyes@school.edu', 'fullName': 'Alex Reyes'})

        # Missing student ID: the page comes back with the error.
        response = self.client.post(reverse('google_signup'), {'full_name': 'Alex Reyes', 'role': 'student'})
        self.assertIn('student_id', self.page_data(response)['form']['errors'])

        response = self.client.post(
            reverse('google_signup'),
            # An email in the form is ignored: it comes from Google only.
            {'full_name': 'Alex Reyes', 'role': 'student', 'student_id': '2024-00123', 'email': 'x@evil.example'},
        )
        self.assertRedirects(response, '/home/#/practice', fetch_redirect_response=False)
        user = User.objects.get()
        self.assertEqual((user.email, user.student_id, str(user.supabase_id)), ('alex.reyes@school.edu', '2024-00123', GOOGLE_ID))
        self.assertFalse(user.has_usable_password())
        self.assertEqual(str(user.pk), self.client.session[SESSION_KEY])
        self.assertTrue(self.client.session.get_expire_at_browser_close())

    def test_new_teacher_needs_no_student_id(self):
        self.sign_in()
        self.client.post(reverse('google_signup'), {'full_name': 'Ms Cruz', 'role': 'teacher', 'student_id': 'x'})
        self.assertIsNone(User.objects.get().student_id)

    def test_finish_signup_without_google_goes_to_signup(self):
        response = self.client.get(reverse('google_signup'))
        self.assertRedirects(response, reverse('signup'), fetch_redirect_response=False)

    def test_google_login_rejects_get_and_needs_csrf(self):
        self.assertEqual(self.client.get(reverse('google_login')).status_code, 405)
        client = self.client_class(enforce_csrf_checks=True)
        self.assertEqual(client.post(reverse('google_login'), {'access_token': 't'}).status_code, 403)

    @override_settings(SUPABASE_URL='https://example.supabase.co', SUPABASE_PUBLISHABLE_KEY='sb_publishable_test')
    def test_pages_carry_supabase_settings(self):
        page = self.page_data(self.client.get(reverse('login')))
        self.assertEqual(page['supabase'], {'url': 'https://example.supabase.co', 'publishableKey': 'sb_publishable_test'})
        self.assertEqual(self.client.get(reverse('auth_callback')).status_code, 200)

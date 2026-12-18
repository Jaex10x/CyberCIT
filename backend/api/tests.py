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

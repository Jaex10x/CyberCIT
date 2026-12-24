import json
import re
from unittest import mock

from django.contrib.auth import SESSION_KEY
from django.core import mail
from django.core.cache import cache
from django.test import TestCase, override_settings

from . import account_api
from .models import Exercise, User
from .tests import FAST_HASHERS

PASSWORD = 'Packet-Tracer-42!'
NET = {'devices': [{'id': 'PC1', 'kind': 'pc'}, {'id': 'PC2', 'kind': 'pc'}], 'cables': []}
EXERCISE = {
    'title': 'Two rooms',
    'brief': 'Join them.',
    'net': NET,
    'goals': [{'type': 'ping', 'from': 'PC1', 'to': 'PC2'}],
    'remove': ['cables'],
}


@override_settings(PASSWORD_HASHERS=FAST_HASHERS)
class ApiTestCase(TestCase):
    def setUp(self):
        cache.clear()

    def send(self, method, path, data=None, client=None):
        response = getattr(client or self.client, method)(
            f'/api/{path}', data=json.dumps(data or {}), content_type='application/json'
        )
        response.body = response.json()
        return response

    def post(self, path, data=None, client=None):
        return self.send('post', path, data, client)

    def get(self, path):
        response = self.client.get(f'/api/{path}')
        response.body = response.json()
        return response

    def make_user(self, email='ana@example.com', name='Ana Reyes'):
        return User.objects.create_user(email, PASSWORD, full_name=name)

    def log_in(self, email='ana@example.com', password=PASSWORD, **more):
        return self.post('login/', {'email': email, 'password': password, **more})


class AccountTests(ApiTestCase):
    def test_signup_logs_in_and_keeps_earlier_progress(self):
        response = self.post(
            'signup/',
            {'name': ' Ana  Reyes ', 'email': 'Ana@Example.com', 'password': PASSWORD, 'done': ['linux-1', 'two-computers']},
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.body['user']['name'], 'Ana Reyes')
        self.assertEqual(response.body['done'], ['linux-1', 'two-computers'])
        user = User.objects.get(email='ana@example.com')
        self.assertIsNone(user.student_id)
        self.assertTrue(user.check_password(PASSWORD))
        self.assertEqual(self.get('me/').body['user']['id'], user.pk)

    def test_two_accounts_without_student_id(self):
        for email in ('a@example.com', 'b@example.com'):
            self.client.logout()
            self.assertEqual(self.post('signup/', {'name': 'A', 'email': email, 'password': PASSWORD}).status_code, 201)

    def test_signup_errors_name_their_field(self):
        self.make_user()
        cases = [
            ({'name': '', 'email': 'x@example.com', 'password': PASSWORD}, 'name'),
            ({'name': 'X', 'email': 'nope', 'password': PASSWORD}, 'email'),
            ({'name': 'X', 'email': 'ANA@example.com', 'password': PASSWORD}, 'email'),
            ({'name': 'X', 'email': 'x@example.com', 'password': '12345678'}, 'password'),
            ({'name': 'X', 'email': 'x@example.com', 'password': 7}, 'password'),
            ({'name': 'X', 'email': 'x@example.com'}, 'password'),
        ]
        for data, field in cases:
            response = self.post('signup/', data)
            self.assertEqual((response.status_code, list(response.body['errors'])), (400, [field]), data)
        self.assertEqual(User.objects.count(), 1)

    def test_login_merges_progress_and_sets_session_length(self):
        user = self.make_user()
        user.finished.create(item='linux-1')
        response = self.log_in('ANA@example.com', done=['linux-1', 'linux-2'], remember=True)
        self.assertEqual(response.body['done'], ['linux-1', 'linux-2'])
        self.assertFalse(self.client.session.get_expire_at_browser_close())
        self.post('logout/')
        self.assertNotIn(SESSION_KEY, self.client.session)
        self.log_in()
        self.assertTrue(self.client.session.get_expire_at_browser_close())

    def test_wrong_login_never_says_which_part(self):
        self.make_user()
        a, b = self.log_in(password='nope'), self.log_in('nobody@example.com')
        self.assertEqual(a.body, b.body)
        self.assertEqual(a.status_code, 400)

    def test_guessing_is_paused(self):
        self.make_user()
        for _ in range(account_api.LOGIN_TRIES):
            self.assertEqual(self.log_in(password='nope').status_code, 400)
        self.assertEqual(self.log_in().status_code, 429)

    def test_inactive_account(self):
        User.objects.filter(pk=self.make_user().pk).update(is_active=False)
        self.assertEqual(self.log_in().status_code, 400)

    def test_guest_and_csrf(self):
        self.assertEqual(self.get('me/').body, {'user': None})
        self.assertIn('csrftoken', self.client.cookies)
        strict = self.client_class(enforce_csrf_checks=True)
        self.assertEqual(strict.post('/api/login/', data='{}', content_type='application/json').status_code, 403)

    def test_bad_requests(self):
        for body in ('[]', '{', '"x"', 'null', r'{"email": "a\u0000"}'):
            r = self.client.post('/api/login/', data=body, content_type='application/json')
            self.assertEqual(r.status_code, 400, body)
        self.assertEqual(self.client.get('/api/login/').status_code, 405)


@override_settings(SITE_URL='https://cybercit.example')
class PasswordResetTests(ApiTestCase):
    def ask(self, email='ana@example.com'):
        # A faked Host header must not end up in the link.
        with override_settings(ALLOWED_HOSTS=['*']):
            return self.client.post(
                '/api/password/forgot/', data=json.dumps({'email': email}),
                content_type='application/json', headers={'host': 'evil.example'},
            )

    def test_reset_once(self):
        user = self.make_user()
        self.assertEqual(self.ask().json(), {'sent': True})
        text = mail.outbox[0].body
        self.assertIn('Hi Ana,', text)
        self.assertNotIn('evil', text)
        uid, token = re.search(r'https://cybercit\.example/#/reset/([^/\s]+)/(\S+)', text).groups()
        weak = self.post('password/reset/', {'uid': uid, 'token': token, 'password': '12345678'})
        self.assertIn('password', weak.body['errors'])
        data = {'uid': uid, 'token': token, 'password': 'Another-Cable-77'}
        self.assertEqual(self.post('password/reset/', data).status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.check_password('Another-Cable-77'))
        self.assertEqual(self.post('password/reset/', data).body['errors'], {'form': account_api.BAD_LINK})

    def test_unknown_email_gets_the_same_answer(self):
        self.assertEqual(self.ask('nobody@example.com').json(), {'sent': True})
        self.assertEqual(mail.outbox, [])

    def test_emails_are_limited(self):
        self.make_user()
        for _ in range(account_api.RESET_TRIES + 3):
            self.ask()
        self.assertEqual(len(mail.outbox), account_api.RESET_TRIES)

    def test_broken_links(self):
        for uid in ('', '!!', 'MQ', 'gA', 'OTk5OTk5OTk5OTk5OTk5OTk5OTk5OTk5OTk'):
            r = self.post('password/reset/', {'uid': uid, 'token': 'x-y', 'password': PASSWORD})
            self.assertEqual(r.status_code, 400, uid)


class ProgressTests(ApiTestCase):
    def test_needs_an_account(self):
        for path in ('progress/', 'exercises/'):
            self.assertEqual(self.get(path).status_code, 401)

    def test_add_and_remove(self):
        self.make_user()
        self.log_in()
        self.post('progress/', {'add': ['linux-1', 'linux-1', 'web-2', 'NOT OK', 5, 'x' * 61]})
        self.assertEqual(self.get('progress/').body['done'], ['linux-1', 'web-2'])
        self.assertEqual(self.post('progress/', {'add': ['soc-1'], 'remove': ['linux-1']}).body['done'], ['web-2', 'soc-1'])
        self.assertEqual(self.post('progress/', {'add': 'linux-1', 'remove': {}}).body['done'], ['web-2', 'soc-1'])

    def test_limit(self):
        self.make_user()
        self.log_in()
        with mock.patch.object(account_api, 'MAX_ITEMS', 3):
            self.assertEqual(len(self.post('progress/', {'add': [f'a-{i}' for i in range(9)]}).body['done']), 3)


class ExerciseTests(ApiTestCase):
    def setUp(self):
        super().setUp()
        self.user = self.make_user()
        self.log_in()

    def test_make_change_and_delete(self):
        made = self.post('exercises/', {**EXERCISE, 'title': '  Two   rooms '})
        self.assertEqual(made.status_code, 201)
        pk = made.body['exercise']['id']
        self.assertEqual(self.get('exercises/').body['exercises'], [{**EXERCISE, 'id': pk}])
        self.assertEqual(self.send('put', f'exercises/{pk}/', {**EXERCISE, 'title': 'New'}).body['exercise']['title'], 'New')
        self.post('progress/', {'add': [f'mine-{pk}']})
        self.assertEqual(self.send('delete', f'exercises/{pk}/').status_code, 200)
        self.assertEqual((self.get('exercises/').body['exercises'], self.get('progress/').body['done']), ([], []))

    def test_other_people_cannot_see_or_change_it(self):
        pk = self.post('exercises/', EXERCISE).body['exercise']['id']
        self.make_user('ben@example.com', 'Ben')
        self.log_in('ben@example.com')
        self.assertEqual(self.get('exercises/').body['exercises'], [])
        self.assertEqual(self.send('put', f'exercises/{pk}/', EXERCISE).status_code, 404)
        self.assertEqual(self.send('delete', f'exercises/{pk}/').status_code, 404)
        self.assertTrue(Exercise.objects.filter(pk=pk).exists())

    def test_what_cannot_be_saved(self):
        bad = [
            {'title': ' '}, {'title': 'x' * 81}, {'title': 5}, {'brief': 'x' * 601}, {'net': None}, {'net': []},
            {'net': {'devices': [], 'cables': []}}, {'net': {'devices': [1], 'cables': []}},
            {'net': {'devices': [{}] * 41, 'cables': []}}, {'goals': []}, {'goals': ['x']}, {'goals': [{}] * 13},
            {'remove': None}, {'remove': ['everything']}, {'remove': [{}]},
        ]
        for change in bad:
            self.assertEqual(self.post('exercises/', {**EXERCISE, **change}).status_code, 400, str(change)[:60])
        self.assertEqual(self.post('exercises/', {**EXERCISE, 'brief': 'x' * account_api.MAX_BODY}).status_code, 413)
        self.assertFalse(Exercise.objects.exists())

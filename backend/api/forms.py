from django import forms
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

from .models import User

INVALID_LOGIN = 'Invalid email/student ID or password.'


class LoginForm(forms.Form):
    identifier = forms.CharField(
        max_length=254,
        error_messages={'required': 'Please enter your email or student ID.'},
    )
    password = forms.CharField(
        strip=False,
        error_messages={'required': 'Please enter your password.'},
    )
    remember = forms.BooleanField(required=False)

    def __init__(self, request=None, *args, **kwargs):
        self.request = request
        self.user = None
        super().__init__(*args, **kwargs)

    def clean(self):
        cleaned = super().clean()
        identifier = cleaned.get('identifier')
        password = cleaned.get('password')
        if identifier and password:
            self.user = authenticate(self.request, username=identifier, password=password)
            if self.user is None:
                # One message for every failure, so it never says which part was wrong.
                raise ValidationError(INVALID_LOGIN, code='invalid_login')
        return cleaned


class ProfileForm(forms.ModelForm):
    """Name, role and student ID: what both ways of signing up ask for."""

    class Meta:
        model = User
        fields = ['full_name', 'role', 'student_id']
        error_messages = {
            'full_name': {'required': 'Please enter your full name.'},
            'email': {
                'required': 'Please enter your email address.',
                'invalid': 'That email doesn’t look quite right. Check that it looks like name@school.edu.',
            },
            'role': {'required': 'Please choose Student or Teacher.'},
        }

    def clean_full_name(self):
        return ' '.join(self.cleaned_data['full_name'].split())

    def clean_student_id(self):
        student_id = (self.cleaned_data.get('student_id') or '').strip()
        if self.cleaned_data.get('role') != User.Role.STUDENT:
            return None  # Teachers have no student ID.
        if not student_id:
            raise ValidationError('Please enter your student ID.')
        if User.objects.filter(student_id__iexact=student_id).exists():
            raise ValidationError('An account with this student ID already exists. Try logging in instead.')
        return student_id


class SignupForm(ProfileForm):
    password = forms.CharField(
        strip=False,
        error_messages={'required': 'Please create a password.'},
    )
    confirm = forms.CharField(
        strip=False,
        error_messages={'required': 'Please type your password again.'},
    )

    class Meta(ProfileForm.Meta):
        fields = ['full_name', 'email', 'role', 'student_id']

    def clean_email(self):
        email = self.cleaned_data['email'].strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise ValidationError('An account with this email already exists. Try logging in instead.')
        return email

    def clean(self):
        cleaned = super().clean()
        password, confirm = cleaned.get('password'), cleaned.get('confirm')
        if password and confirm and password != confirm:
            self.add_error('confirm', 'The passwords don’t match. Please try again.')
        return cleaned

    def _post_clean(self):
        super()._post_clean()
        # Run Django's password validators against the filled-in user, so the
        # similarity check can compare the password with the name and email.
        password = self.cleaned_data.get('password')
        if password and 'password' not in self.errors:
            try:
                validate_password(password, self.instance)
            except ValidationError as error:
                self.add_error('password', error)

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data['password'])
        if commit:
            user.save()
        return user


class GoogleSignupForm(ProfileForm):
    """The rest of a new account after signing in with Google.

    The email and Supabase id come from Google through Supabase Auth (see
    api/supabase_auth.py), never from the form. The account has no password:
    it signs in with Google only.
    """

    def __init__(self, *args, email, supabase_id, **kwargs):
        super().__init__(*args, **kwargs)
        self.instance.email = email
        self.instance.supabase_id = supabase_id

    def clean(self):
        cleaned = super().clean()
        email = self.instance.email
        if User.objects.filter(email__iexact=email).exists() or User.objects.filter(
            supabase_id=self.instance.supabase_id
        ).exists():
            raise ValidationError(
                'An account with this Google email already exists. Try signing in with Google again.'
            )
        return cleaned

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_unusable_password()
        if commit:
            user.save()
        return user

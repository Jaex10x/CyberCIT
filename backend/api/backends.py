from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend


class EmailOrStudentIDBackend(ModelBackend):
    """Authenticate with an email address or a student ID, plus a password.

    Anything containing "@" is looked up as an email; anything else as a
    student ID. Both lookups ignore case.
    """

    def authenticate(self, request, username=None, password=None, **kwargs):
        UserModel = get_user_model()
        identifier = (username or kwargs.get(UserModel.USERNAME_FIELD) or '').strip()
        if not identifier or password is None:
            return None

        lookup = {'email__iexact': identifier} if '@' in identifier else {'student_id__iexact': identifier}
        try:
            user = UserModel._default_manager.get(**lookup)
        except UserModel.DoesNotExist:
            # Hash anyway so a missing account takes as long as a wrong password.
            UserModel().set_password(password)
            return None

        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None

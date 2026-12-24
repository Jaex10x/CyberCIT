from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    """Users sign in with email or student ID, so there is no username."""

    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError('An email address is required.')
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', False)
        extra_fields.setdefault('is_superuser', False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        if extra_fields['is_staff'] is not True or extra_fields['is_superuser'] is not True:
            raise ValueError('A superuser must have is_staff=True and is_superuser=True.')
        return self._create_user(email, password, **extra_fields)


class User(AbstractUser):
    # Replaced by full_name and email.
    username = None
    first_name = None
    last_name = None

    full_name = models.CharField(max_length=150)
    email = models.EmailField('email address', unique=True)
    # Optional. NULL (not '') keeps the unique constraint happy.
    student_id = models.CharField('student ID', max_length=32, unique=True, null=True, blank=True)
    # The user's id in Supabase Auth, set the first time they sign in with Google.
    supabase_id = models.UUIDField('Supabase user ID', unique=True, null=True, blank=True, editable=False)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']

    objects = UserManager()

    class Meta:
        ordering = ['full_name']

    def __str__(self):
        return f'{self.full_name} <{self.email}>'

    def save(self, *args, **kwargs):
        self.email = (self.email or '').strip().lower()
        self.student_id = (self.student_id or '').strip() or None
        super().save(*args, **kwargs)

    def clean(self):
        super().clean()
        self.email = (self.email or '').strip().lower()
        self.student_id = (self.student_id or '').strip() or None

    def get_full_name(self):
        return self.full_name

    def get_short_name(self):
        return self.full_name.split()[0] if self.full_name else self.email


class FinishedItem(models.Model):
    """A lesson, lab, bench task or own exercise that someone finished. `item` is its id
    on the site, such as "linux-2"."""

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='finished')
    item = models.CharField(max_length=60)
    finished_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['user', 'item'], name='one_row_per_finished_item')]

    def __str__(self):
        return self.item


class Exercise(models.Model):
    """A network bench exercise that someone made for themselves."""

    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='exercises')
    title = models.CharField(max_length=80)
    brief = models.TextField(blank=True)
    net = models.JSONField(help_text='The finished network: {"devices": [...], "cables": [...]}')
    goals = models.JSONField()
    remove = models.JSONField(help_text='What is missing at the start: "cables", "addresses", "routes"')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at', '-pk']

    def __str__(self):
        return self.title

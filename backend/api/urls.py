from django.contrib.auth.views import LogoutView
from django.urls import path

from . import account_api, views

urlpatterns = [
    path('', views.landing, name='landing'),
    path('login/', views.login_view, name='login'),
    path('signup/', views.signup_view, name='signup'),
    # Sign in with Google through Supabase Auth (api/supabase_auth.py).
    path('auth/callback/', views.auth_callback, name='auth_callback'),
    path('auth/google/', views.google_login, name='google_login'),
    path('signup/google/', views.google_signup_view, name='google_signup'),
    # Django's LogoutView only accepts POST (with a CSRF token).
    path('logout/', LogoutView.as_view(next_page='landing'), name='logout'),
    path('home/', views.home, name='home'),
    # The JSON API that the site uses (api/account_api.py).
    path('api/me/', account_api.me, name='api_me'),
    path('api/signup/', account_api.signup, name='api_signup'),
    path('api/login/', account_api.log_in, name='api_login'),
    path('api/logout/', account_api.log_out, name='api_logout'),
    path('api/password/forgot/', account_api.forgot_password, name='api_forgot'),
    path('api/password/reset/', account_api.reset_password, name='api_reset'),
    path('api/progress/', account_api.progress, name='api_progress'),
    path('api/exercises/', account_api.exercises, name='api_exercises'),
    path('api/exercises/<int:pk>/', account_api.exercise, name='api_exercise'),
]

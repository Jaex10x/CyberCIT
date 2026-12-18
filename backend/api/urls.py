from django.contrib.auth.views import LogoutView
from django.urls import path

from . import views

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
]

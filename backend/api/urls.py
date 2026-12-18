from django.contrib.auth.views import LogoutView
from django.urls import path

from . import views

urlpatterns = [
    path('', views.landing, name='landing'),
    path('login/', views.login_view, name='login'),
    path('signup/', views.signup_view, name='signup'),
    # Django's LogoutView only accepts POST (with a CSRF token).
    path('logout/', LogoutView.as_view(next_page='landing'), name='logout'),
    path('home/', views.home, name='home'),
]

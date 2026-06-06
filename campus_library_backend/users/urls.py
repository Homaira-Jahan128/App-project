from django.urls import path
from . import views


urlpatterns = [
    # Auth
    path('login/',    views.login_view,    name='login'),
    path('register/', views.register_view, name='register'),
    path('me/',       views.me_view,       name='me'),
    path('logout/',   views.logout_view,   name='logout'),

     # Push token — auth এর সাথে রাখলাম
    path('push-token/', views.save_push_token_proxy, name='push-token'),

    # Admin
    path('admin/stats/',                      views.admin_stats_view,         name='admin-stats'),
    path('admin/users/',                      views.admin_users_view,         name='admin-users'),
    path('admin/users/<int:pk>/toggle/',      views.admin_user_toggle_view,   name='admin-toggle'),
    path('admin/make-librarian/',             views.admin_make_librarian_view, name='make-librarian'),
]
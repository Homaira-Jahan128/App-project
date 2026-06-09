from django.urls import path
from . import views

urlpatterns = [
    path('login/',    views.login_view,    name='login'),
    path('register/', views.register_view, name='register'),
    path('me/',       views.me_view,       name='me'),
    path('logout/',   views.logout_view,   name='logout'),
    path('push-token/', views.save_push_token_proxy, name='push-token'),

    # Admin
    path('admin/stats/',      views.admin_stats_view,      name='admin-stats'),
    path('admin/users/',      views.admin_users_view,      name='admin-users'),
    path('admin/users/<int:pk>/toggle/', views.admin_user_toggle_view, name='admin-toggle'),
    path('admin/make-librarian/', views.admin_make_librarian_view, name='make-librarian'),

    # Librarian approval
    path('admin/librarian-requests/',
         views.admin_librarian_requests_view,
         name='librarian-requests'),
    path('admin/librarian-requests/<int:pk>/approve/',
         views.admin_approve_librarian_view,
         name='approve-librarian'),
    path('admin/librarian-requests/<int:pk>/reject/',
         views.admin_reject_librarian_view,
         name='reject-librarian'),
]
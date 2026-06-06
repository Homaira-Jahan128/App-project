from django.urls import path
from . import views

urlpatterns = [
    path('',           views.notifications_view,   name='notifications'),
    path('read-all/',  views.mark_all_read_view,    name='notif-read-all'),
    path('push-token/', views.save_push_token_view, name='push-token'), 
    path('<int:pk>/read/', views.mark_read_view,    name='notif-read'),
]
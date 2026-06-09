from django.urls import path
from . import views

urlpatterns = [
    path('',                views.items_view,           name='items'),
    path('libraries/',      views.libraries_view,       name='libraries'),
    path('stats/',          views.library_stats_view,   name='library-stats'),
    path('suggestions/',    views.search_suggestions_view, name='suggestions'),
    path('<int:pk>/',       views.item_detail_view,     name='item-detail'),
    path('<int:pk>/update/', views.item_update_view,    name='item-update'),
]
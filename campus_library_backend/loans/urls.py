from django.urls import path
from . import views

urlpatterns = [
    # Student
    path('loans/',                            views.my_loans_view,        name='my-loans'),
    path('loans/all/',                        views.all_loans_view,       name='all-loans'),
    path('loans/<int:pk>/return/',            views.return_loan_view,     name='return-loan'),

    # Requests
    path('loan-requests/',                    views.create_request_view,  name='create-request'),
    path('loan-requests/pending/',            views.all_requests_view,    name='all-requests'),
    path('loan-requests/<int:pk>/approve/',   views.approve_request_view, name='approve'),
    path('loan-requests/<int:pk>/reject/',    views.reject_request_view,  name='reject'),
]
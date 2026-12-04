from django.urls import path
from .views import LoginView, OrderListCreateView

urlpatterns = [
    path("login/", LoginView.as_view(), name="api-login"),
    path("orders/", OrderListCreateView.as_view(), name="api-orders"),
]

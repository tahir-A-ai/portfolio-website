from django.urls import path

from . import views

app_name = "contact"

urlpatterns = [
    path("", views.ContactMessageCreateView.as_view(), name="message-create"),
]

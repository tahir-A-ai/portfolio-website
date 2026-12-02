from unittest import mock

from django.core import mail
from django.core.cache import cache
from django.test import override_settings
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import ContactMessage

VALID = {"name": "Ada Lovelace", "email": "ada@example.com", "message": "I'd like to talk about a project."}


class ContactApiTests(APITestCase):
    def setUp(self):
        cache.clear()  # reset throttling between tests
        self.url = reverse("contact:message-create")

    def test_valid_message_is_saved(self):
        response = self.client.post(self.url, VALID, format="json", HTTP_USER_AGENT="pytest")
        self.assertEqual(response.status_code, 201)
        msg = ContactMessage.objects.get()
        self.assertEqual(msg.email, "ada@example.com")
        self.assertEqual(msg.user_agent, "pytest")
        self.assertFalse(msg.is_read)

    def test_validation_errors(self):
        response = self.client.post(self.url, {"name": "A", "email": "nope", "message": "short"}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(set(response.json()), {"name", "email", "message"})
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_honeypot_pretends_success_but_stores_nothing(self):
        response = self.client.post(self.url, {**VALID, "website": "http://spam.example"}, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_rate_limited(self):
        with mock.patch("rest_framework.throttling.ScopedRateThrottle.THROTTLE_RATES", {"contact": "2/hour"}):
            codes = [self.client.post(self.url, VALID, format="json").status_code for _ in range(3)]
        self.assertEqual(codes, [201, 201, 429])

    @override_settings(
        CONTACT_EMAIL_ENABLED=True,
        CONTACT_NOTIFY_EMAIL="owner@example.com",
        EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    )
    def test_notification_email_when_enabled(self):
        self.client.post(self.url, VALID, format="json")
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ["owner@example.com"])
        self.assertEqual(mail.outbox[0].reply_to, ["ada@example.com"])

    @override_settings(CONTACT_EMAIL_ENABLED=False, EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
    def test_no_email_when_disabled(self):
        self.client.post(self.url, VALID, format="json")
        self.assertEqual(len(mail.outbox), 0)

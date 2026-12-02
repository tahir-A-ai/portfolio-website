from django.core.management import call_command
from django.urls import reverse
from rest_framework.test import APITestCase

from apps.blog.models import Post
from apps.projects.models import Project


class HealthTests(APITestCase):
    def test_health(self):
        response = self.client.get(reverse("core:health"))
        self.assertEqual(response.json(), {"status": "ok"})


class SeedContentTests(APITestCase):
    def test_seed_is_idempotent(self):
        call_command("seed_content", verbosity=0)
        call_command("seed_content", verbosity=0)
        self.assertEqual(Project.objects.count(), 8)
        self.assertEqual(Project.objects.filter(is_featured=True).count(), 4)
        self.assertEqual(Post.objects.published().count(), 3)
        parcel = Project.objects.get(slug="parcelpilot")
        self.assertEqual(parcel.highlights.count(), 3)
        self.assertEqual(parcel.metrics.count(), 2)

    def test_keep_existing_does_not_overwrite(self):
        call_command("seed_content", verbosity=0)
        Project.objects.filter(slug="parcelpilot").update(title="Edited")
        call_command("seed_content", "--keep-existing", verbosity=0)
        self.assertEqual(Project.objects.get(slug="parcelpilot").title, "Edited")

from datetime import timedelta

from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Post


def make_post(**kwargs) -> Post:
    defaults = {
        "title": "A post",
        "excerpt": "Short summary.",
        "body": "word " * 450,
        "status": Post.Status.PUBLISHED,
        "published_at": timezone.now() - timedelta(days=1),
    }
    defaults.update(kwargs)
    return Post.objects.create(**defaults)


class PostModelTests(APITestCase):
    def test_slug_is_generated_and_unique(self):
        first = make_post(title="Hello World")
        second = make_post(title="Hello World")
        self.assertEqual(first.slug, "hello-world")
        self.assertEqual(second.slug, "hello-world-2")

    def test_reading_time_rounds_up(self):
        self.assertEqual(make_post(body="word " * 450).reading_time, 3)
        self.assertEqual(make_post(body="tiny").reading_time, 1)


class PostApiTests(APITestCase):
    def setUp(self):
        self.live = make_post(title="Live post")
        self.older = make_post(title="Older post", published_at=timezone.now() - timedelta(days=5))
        self.draft = make_post(title="Draft post", status=Post.Status.DRAFT)
        self.scheduled = make_post(title="Future post", published_at=timezone.now() + timedelta(days=3))

    def test_list_shows_only_live_posts_newest_first(self):
        response = self.client.get(reverse("blog:post-list"))
        self.assertEqual(response.status_code, 200)
        slugs = [p["slug"] for p in response.json()["results"]]
        self.assertEqual(slugs, [self.live.slug, self.older.slug])
        self.assertNotIn("body", response.json()["results"][0])

    def test_list_page_size_param(self):
        response = self.client.get(reverse("blog:post-list"), {"page_size": 1})
        data = response.json()
        self.assertEqual(len(data["results"]), 1)
        self.assertEqual(data["count"], 2)
        self.assertIsNotNone(data["next"])

    def test_filter_by_kind(self):
        note = make_post(title="A note", kind=Post.Kind.NOTE)
        response = self.client.get(reverse("blog:post-list"), {"kind": "note"})
        self.assertEqual([p["slug"] for p in response.json()["results"]], [note.slug])
        unknown = self.client.get(reverse("blog:post-list"), {"kind": "nonsense"})
        self.assertEqual(unknown.json()["count"], 3)

    def test_detail_includes_body_and_neighbours(self):
        response = self.client.get(reverse("blog:post-detail", args=[self.live.slug]))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("body", data)
        self.assertEqual(data["kind_label"], "Essay")
        self.assertEqual(data["previous"]["slug"], self.older.slug)
        self.assertIsNone(data["next"])

    def test_draft_and_scheduled_posts_are_hidden(self):
        for post in (self.draft, self.scheduled):
            response = self.client.get(reverse("blog:post-detail", args=[post.slug]))
            self.assertEqual(response.status_code, 404)

    def test_api_is_read_only(self):
        response = self.client.post(reverse("blog:post-list"), {"title": "x"}, format="json")
        self.assertEqual(response.status_code, 405)

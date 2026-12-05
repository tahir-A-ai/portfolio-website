from datetime import timedelta

from django.core.cache import cache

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

    def test_research_notes_are_listed_separately(self):
        note = make_post(title="A note", is_research_note=True)
        blog = [p["slug"] for p in self.client.get(reverse("blog:post-list")).json()["results"]]
        self.assertNotIn(note.slug, blog)
        notes = self.client.get(reverse("blog:post-list"), {"research": "true"}).json()["results"]
        self.assertEqual([p["slug"] for p in notes], [note.slug])
        everything = self.client.get(reverse("blog:post-list"), {"research": "all"}).json()
        self.assertEqual(everything["count"], 3)

    def test_neighbours_stay_in_the_same_section(self):
        make_post(title="Newer note", is_research_note=True)
        data = self.client.get(reverse("blog:post-detail", args=[self.older.slug])).json()
        self.assertEqual(data["next"]["slug"], self.live.slug)

    def test_detail_includes_body_and_neighbours(self):
        response = self.client.get(reverse("blog:post-detail", args=[self.live.slug]))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("body", data)
        self.assertNotIn("kind", data)
        self.assertEqual(data["previous"]["slug"], self.older.slug)
        self.assertIsNone(data["next"])

    def test_draft_and_scheduled_posts_are_hidden(self):
        for post in (self.draft, self.scheduled):
            response = self.client.get(reverse("blog:post-detail", args=[post.slug]))
            self.assertEqual(response.status_code, 404)

    def test_api_is_read_only(self):
        response = self.client.post(reverse("blog:post-list"), {"title": "x"}, format="json")
        self.assertEqual(response.status_code, 405)


class PostUpvoteTests(APITestCase):
    def setUp(self):
        cache.clear()  # throttle counts live in the cache
        self.post = make_post(title="Votable")
        self.url = reverse("blog:post-upvote", args=[self.post.slug])

    def test_upvote_and_take_back(self):
        self.assertEqual(self.client.get(self.url).json(), {"upvotes": 0})
        self.assertEqual(self.client.post(self.url).json(), {"upvotes": 1})
        self.assertEqual(self.client.delete(self.url).json(), {"upvotes": 0})

    def test_count_never_goes_below_zero(self):
        self.assertEqual(self.client.delete(self.url).json(), {"upvotes": 0})

    def test_hidden_posts_cannot_be_upvoted(self):
        draft = make_post(title="Draft", status=Post.Status.DRAFT)
        response = self.client.post(reverse("blog:post-upvote", args=[draft.slug]))
        self.assertEqual(response.status_code, 404)

    def test_votes_are_rate_limited(self):
        from rest_framework.settings import api_settings
        from rest_framework.throttling import ScopedRateThrottle

        rates = {**api_settings.DEFAULT_THROTTLE_RATES, "upvote": "2/hour"}
        original = ScopedRateThrottle.THROTTLE_RATES
        ScopedRateThrottle.THROTTLE_RATES = rates
        try:
            self.client.post(self.url)
            self.client.post(self.url)
            self.assertEqual(self.client.post(self.url).status_code, 429)
            self.assertEqual(self.client.get(self.url).status_code, 200)
        finally:
            ScopedRateThrottle.THROTTLE_RATES = original

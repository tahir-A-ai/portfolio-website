import math
import re

from django.db import models
from django.utils import timezone

from apps.core.utils import unique_slug

WORDS_PER_MINUTE = 220


class PostQuerySet(models.QuerySet):
    def published(self) -> "PostQuerySet":
        """Posts marked published whose publish date has arrived."""
        return self.filter(status=Post.Status.PUBLISHED, published_at__lte=timezone.now())


class Post(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        PUBLISHED = "published", "Published"

    title = models.CharField(max_length=200)
    slug = models.SlugField(
        max_length=220,
        unique=True,
        blank=True,
        help_text="Used in the post's address. Leave blank to generate it from the title.",
    )
    is_research_note = models.BooleanField(
        "research note",
        default=False,
        help_text="Show on the Research page instead of the blog. Use for technical write-ups of your own experiments.",
    )
    excerpt = models.CharField(
        max_length=300,
        help_text="One or two sentences shown in post lists.",
    )
    body = models.TextField(help_text="Write in Markdown: ## headings, **bold**, lists, `code`, ``` code blocks ```.")
    cover_image = models.ImageField(upload_to="blog/covers/%Y/%m/", blank=True)
    cover_alt = models.CharField("cover image description", max_length=200, blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT, db_index=True)
    upvotes = models.PositiveIntegerField(default=0, help_text="Upvotes from readers.")
    published_at = models.DateTimeField(
        default=timezone.now,
        help_text="Published posts with a future date stay hidden until then.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = PostQuerySet.as_manager()

    class Meta:
        ordering = ["-published_at"]
        indexes = [models.Index(fields=["status", "-published_at"])]

    def __str__(self) -> str:
        return self.title

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = unique_slug(self, self.title, max_length=220)
        super().save(*args, **kwargs)

    @property
    def reading_time(self) -> int:
        """Estimated minutes to read the body."""
        words = len(re.findall(r"\w+", self.body or ""))
        return max(1, math.ceil(words / WORDS_PER_MINUTE))

    @property
    def is_live(self) -> bool:
        return self.status == self.Status.PUBLISHED and self.published_at <= timezone.now()

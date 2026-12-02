from django.db import models

from apps.core.utils import unique_slug


class ProjectQuerySet(models.QuerySet):
    def published(self) -> "ProjectQuerySet":
        return self.filter(is_published=True)


class Project(models.Model):
    class Illustration(models.TextChoices):
        GRID = "grid", "Grid of runs (evaluation)"
        GRAPH = "graph", "Agent graph"
        ROUTE = "route", "Route with checkpoints"
        RADAR = "radar", "Radar rings"
        WAVE = "wave", "Signal waves"
        FRAMES = "frames", "Video frames"
        CODE = "code", "Code and search"
        BOARD = "board", "Task board"

    title = models.CharField(max_length=120)
    slug = models.SlugField(
        max_length=140,
        unique=True,
        blank=True,
        help_text="Used in shareable links (#slug). Leave blank to generate it from the title.",
    )
    category = models.CharField(max_length=60, help_text='Short label on the card, e.g. "Evaluation".')
    context = models.CharField(
        max_length=80,
        help_text='Where it was built, e.g. "Samaritan Technologies" or "Personal project".',
    )
    card_summary = models.CharField(max_length=160, help_text="One line shown on the card.")
    summary = models.TextField(help_text="Short paragraph at the top of the project details.")
    tech_stack = models.CharField(max_length=300, blank=True, help_text="Comma-separated, e.g. FastAPI, React, Groq.")
    repo_url = models.URLField("repository URL", blank=True)
    is_internal = models.BooleanField(
        default=False,
        help_text="Shows a note that the code is not public (for company work).",
    )
    illustration = models.CharField(max_length=10, choices=Illustration.choices, default=Illustration.GRID)
    is_featured = models.BooleanField(default=False, help_text="Featured projects are shown first.")
    is_published = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0, help_text="Lower numbers come first.")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = ProjectQuerySet.as_manager()

    class Meta:
        ordering = ["-is_featured", "order", "id"]

    def __str__(self) -> str:
        return self.title

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = unique_slug(self, self.title, max_length=140)
        super().save(*args, **kwargs)

    @property
    def stack_list(self) -> list[str]:
        return [item.strip() for item in self.tech_stack.split(",") if item.strip()]


class ProjectHighlight(models.Model):
    """One bullet in the project's "What I did" list."""

    project = models.ForeignKey(Project, related_name="highlights", on_delete=models.CASCADE)
    text = models.CharField(max_length=300)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self) -> str:
        return self.text[:60]


class ProjectMetric(models.Model):
    """A headline number in the project details, e.g. "~80%" / "smaller prompts"."""

    project = models.ForeignKey(Project, related_name="metrics", on_delete=models.CASCADE)
    value = models.CharField(max_length=40)
    label = models.CharField(max_length=120)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self) -> str:
        return f"{self.value} {self.label}"

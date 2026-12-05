"""Load the starter projects and blog posts. Safe to run more than once."""

from datetime import datetime
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.blog.models import Post
from apps.core.seed.projects import PROJECTS
from apps.projects.models import Project, ProjectHighlight, ProjectMetric

POSTS_DIR = Path(__file__).resolve().parents[2] / "seed" / "posts"


def parse_markdown_post(path: Path) -> dict:
    """Split a seed post into its front matter (key: value lines) and Markdown body."""
    text = path.read_text(encoding="utf-8")
    _, front, body = text.split("---", 2)
    meta = {}
    for line in front.strip().splitlines():
        key, _, value = line.partition(":")
        meta[key.strip()] = value.strip()
    meta["body"] = body.strip() + "\n"
    return meta


class Command(BaseCommand):
    help = "Create or update the starter projects and blog posts."

    def add_arguments(self, parser):
        parser.add_argument(
            "--keep-existing",
            action="store_true",
            help="Skip items that already exist instead of overwriting them.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        keep = options["keep_existing"]
        created_projects = self._seed_projects(keep)
        created_posts = self._seed_posts(keep)
        if options["verbosity"] == 0:
            return
        self.stdout.write(
            self.style.SUCCESS(
                f"Projects: {created_projects} created · Posts: {created_posts} created "
                f"({'existing kept' if keep else 'existing updated'})."
            )
        )

    def _seed_projects(self, keep: bool) -> int:
        created_count = 0
        for data in PROJECTS:
            data = dict(data)
            highlights = data.pop("highlights")
            metrics = data.pop("metrics")
            slug = data.pop("slug")
            if keep and Project.objects.filter(slug=slug).exists():
                continue
            project, created = Project.objects.update_or_create(slug=slug, defaults=data)
            created_count += int(created)
            project.highlights.all().delete()
            project.metrics.all().delete()
            ProjectHighlight.objects.bulk_create(
                ProjectHighlight(project=project, text=text, order=i) for i, text in enumerate(highlights)
            )
            ProjectMetric.objects.bulk_create(
                ProjectMetric(project=project, value=value, label=label, order=i)
                for i, (value, label) in enumerate(metrics)
            )
        return created_count

    def _seed_posts(self, keep: bool) -> int:
        created_count = 0
        for path in sorted(POSTS_DIR.glob("*.md")):
            meta = parse_markdown_post(path)
            slug = meta.pop("slug")
            if keep and Post.objects.filter(slug=slug).exists():
                continue
            _, created = Post.objects.update_or_create(
                slug=slug,
                defaults={
                    "title": meta["title"],
                    "excerpt": meta["excerpt"],
                    "is_research_note": meta.get("research", "").lower() == "true",
                    "body": meta["body"],
                    "status": Post.Status.PUBLISHED,
                    "published_at": datetime.fromisoformat(meta["published_at"]),
                },
            )
            created_count += int(created)
        return created_count

"""Move the three project write-ups from the blog to the Research page."""

from django.db import migrations

REPORT_SLUGS = [
    "cutting-an-agents-prompt-by-80",
    "small-models-break-on-schemas-before-speed",
    "when-is-a-benchmark-task-too-easy",
]


def mark_as_research(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    Post.objects.filter(slug__in=REPORT_SLUGS).update(is_research_note=True)


def unmark(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    Post.objects.filter(slug__in=REPORT_SLUGS).update(is_research_note=False)


class Migration(migrations.Migration):
    dependencies = [("blog", "0003_add_research_note")]

    operations = [migrations.RunPython(mark_as_research, unmark)]

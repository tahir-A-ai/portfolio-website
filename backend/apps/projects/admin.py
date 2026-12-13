from django.conf import settings
from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from unfold.decorators import display

from .models import Project, ProjectHighlight, ProjectMetric


class ProjectHighlightInline(TabularInline):
    model = ProjectHighlight
    extra = 0
    fields = ["text", "order"]
    verbose_name = "What I did (bullet)"
    verbose_name_plural = "What I did"


class ProjectMetricInline(TabularInline):
    model = ProjectMetric
    extra = 0
    max_num = 4
    fields = ["value", "label", "order"]
    verbose_name = "Key number"
    verbose_name_plural = "Key numbers (up to 4)"


@admin.register(Project)
class ProjectAdmin(ModelAdmin):
    list_display = ["title", "category", "context", "featured_badge", "is_published", "order"]
    list_editable = ["order", "is_published"]
    list_filter = ["is_featured", "is_published", "is_internal"]
    search_fields = ["title", "card_summary", "summary", "tech_stack"]
    prepopulated_fields = {"slug": ("title",)}
    inlines = [ProjectHighlightInline, ProjectMetricInline]
    fieldsets = [
        ("Card", {"fields": ["title", "slug", "category", "context", "card_summary", "illustration"]}),
        ("Details panel", {"fields": ["summary", "tech_stack", "repo_url", "is_internal", "demo_video"]}),
        ("Display", {"fields": ["is_featured", "is_published", "order"]}),
    ]

    @display(description="Featured", label={"Featured": "success", "—": "info"})
    def featured_badge(self, obj: Project) -> str:
        return "Featured" if obj.is_featured else "—"

    def view_on_site(self, obj: Project) -> str:
        return f"{settings.FRONTEND_URL}/#{obj.slug}"

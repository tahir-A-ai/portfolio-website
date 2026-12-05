from django import forms
from django.contrib import admin, messages
from django.db import models
from django.utils import timezone
from unfold.admin import ModelAdmin
from unfold.decorators import action, display

from .models import Post


@admin.register(Post)
class PostAdmin(ModelAdmin):
    list_display = ["title", "status_badge", "is_research_note", "published_at", "upvotes", "reading_time_display"]
    list_filter = ["status", "is_research_note"]
    search_fields = ["title", "excerpt", "body"]
    prepopulated_fields = {"slug": ("title",)}
    date_hierarchy = "published_at"
    readonly_fields = ["upvotes", "created_at", "updated_at"]
    actions = ["publish_selected", "unpublish_selected"]
    list_per_page = 25
    fieldsets = [
        ("Post", {"fields": ["title", "slug", "is_research_note", "excerpt", "body"]}),
        ("Thumbnail (optional)", {"fields": ["cover_image", "cover_alt"]}),
        ("Publishing", {"fields": ["status", "published_at", "upvotes"]}),
        ("History", {"fields": ["created_at", "updated_at"], "classes": ["collapse"]}),
    ]
    formfield_overrides = {
        models.TextField: {
            "widget": forms.Textarea(
                attrs={"rows": 26, "style": "font-family: ui-monospace, Consolas, monospace; line-height: 1.6"}
            )
        },
    }

    @display(description="Status", label={"Published": "success", "Draft": "warning", "Scheduled": "info"})
    def status_badge(self, obj: Post) -> str:
        if obj.status == Post.Status.PUBLISHED and obj.published_at > timezone.now():
            return "Scheduled"
        return obj.get_status_display()

    @display(description="Read time")
    def reading_time_display(self, obj: Post) -> str:
        return f"{obj.reading_time} min"

    @action(description="Publish selected posts")
    def publish_selected(self, request, queryset):
        updated = queryset.update(status=Post.Status.PUBLISHED)
        self.message_user(request, f"{updated} post(s) published.", messages.SUCCESS)

    @action(description="Move selected posts to drafts")
    def unpublish_selected(self, request, queryset):
        updated = queryset.update(status=Post.Status.DRAFT)
        self.message_user(request, f"{updated} post(s) moved to drafts.", messages.SUCCESS)

    def view_on_site(self, obj: Post) -> str:
        from django.conf import settings

        return f"{settings.FRONTEND_URL}/blog/{obj.slug}"

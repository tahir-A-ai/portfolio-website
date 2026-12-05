from django.contrib import admin, messages
from unfold.admin import ModelAdmin
from unfold.decorators import action, display

from .models import ContactMessage


@admin.register(ContactMessage)
class ContactMessageAdmin(ModelAdmin):
    list_display = ["name", "email", "topic", "preview", "created_at", "read_badge"]
    list_filter = ["is_read", "topic", "created_at"]
    search_fields = ["name", "email", "message"]
    readonly_fields = ["topic", "name", "email", "message", "ip_address", "user_agent", "created_at"]
    fields = ["topic", "name", "email", "message", "is_read", "created_at", "ip_address", "user_agent"]
    actions = ["mark_read", "mark_unread"]
    date_hierarchy = "created_at"

    def has_add_permission(self, request) -> bool:
        return False  # Messages only arrive through the website form.

    def change_view(self, request, object_id, form_url="", extra_context=None):
        ContactMessage.objects.filter(pk=object_id, is_read=False).update(is_read=True)
        return super().change_view(request, object_id, form_url, extra_context)

    @display(description="Message")
    def preview(self, obj: ContactMessage) -> str:
        return obj.message if len(obj.message) <= 70 else f"{obj.message[:70]}…"

    @display(description="Status", label={"New": "warning", "Read": "success"})
    def read_badge(self, obj: ContactMessage) -> str:
        return "Read" if obj.is_read else "New"

    @action(description="Mark selected as read")
    def mark_read(self, request, queryset):
        updated = queryset.update(is_read=True)
        self.message_user(request, f"{updated} message(s) marked as read.", messages.SUCCESS)

    @action(description="Mark selected as unread")
    def mark_unread(self, request, queryset):
        updated = queryset.update(is_read=False)
        self.message_user(request, f"{updated} message(s) marked as unread.", messages.SUCCESS)

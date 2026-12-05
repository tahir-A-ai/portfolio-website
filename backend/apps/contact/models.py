from django.db import models


class ContactMessage(models.Model):
    class Topic(models.TextChoices):
        PROJECT = "project", "A project"
        RESEARCH = "research", "Research or study"
        OTHER = "other", "Something else"

    topic = models.CharField(max_length=10, choices=Topic.choices, default=Topic.OTHER, db_index=True)
    name = models.CharField(max_length=120)
    email = models.EmailField()
    message = models.TextField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=300, blank=True)
    is_read = models.BooleanField("read", default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "contact message"

    def __str__(self) -> str:
        return f"{self.name} <{self.email}>"

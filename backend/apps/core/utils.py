from django.db import models
from django.utils.text import slugify


def unique_slug(instance: models.Model, value: str, field: str = "slug", max_length: int = 200) -> str:
    """Return a slug for `value` that no other row of the same model uses."""
    base = slugify(value)[:max_length].strip("-") or "item"
    slug = base
    model = type(instance)
    counter = 2
    while model._default_manager.filter(**{field: slug}).exclude(pk=instance.pk).exists():
        suffix = f"-{counter}"
        slug = f"{base[: max_length - len(suffix)]}{suffix}"
        counter += 1
    return slug

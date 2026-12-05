"""Production settings. Every secret comes from the environment."""

from .base import *  # noqa: F403
from .base import ALLOWED_HOSTS, DATABASES, env

DEBUG = False

# Render injects RENDER_EXTERNAL_HOSTNAME; include it automatically alongside any custom domains.
_render_host = env("RENDER_EXTERNAL_HOSTNAME", default="")
if _render_host and _render_host not in ALLOWED_HOSTS:
    ALLOWED_HOSTS = [*ALLOWED_HOSTS, _render_host]

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = env.bool("DJANGO_SECURE_SSL_REDIRECT", default=True)
SECURE_REDIRECT_EXEMPT = [r"^api/health/$"]
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
CSRF_TRUSTED_ORIGINS = env.list("DJANGO_CSRF_TRUSTED_ORIGINS", default=[])
if _render_host and f"https://{_render_host}" not in CSRF_TRUSTED_ORIGINS:
    CSRF_TRUSTED_ORIGINS = [*CSRF_TRUSTED_ORIGINS, f"https://{_render_host}"]
SECURE_HSTS_SECONDS = env.int("DJANGO_SECURE_HSTS_SECONDS", default=60 * 60 * 24 * 30)
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"

# Uploaded media (blog thumbnails) goes to Cloudinary when CLOUDINARY_URL is set: Render's
# disk is wiped on every deploy, so files saved there would disappear.
_MEDIA_STORAGE = (
    "cloudinary_storage.storage.MediaCloudinaryStorage"
    if env("CLOUDINARY_URL", default="")
    else "django.core.files.storage.FileSystemStorage"
)

# Serve compressed static files via WhiteNoise and keep database connections open across requests.
STORAGES = {
    "default": {"BACKEND": _MEDIA_STORAGE},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}
DATABASES = {
    **DATABASES,
    "default": {
        **DATABASES["default"],
        "CONN_MAX_AGE": env.int("DJANGO_CONN_MAX_AGE", default=60),
    },
}

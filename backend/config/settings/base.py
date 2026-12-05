"""Settings shared by every environment. Values come from environment variables (.env)."""

from pathlib import Path

import environ
from django.urls import reverse_lazy

BASE_DIR = Path(__file__).resolve().parent.parent.parent

env = environ.Env()
environ.Env.read_env(BASE_DIR / ".env")

# --- Core -------------------------------------------------------------------

SECRET_KEY = env("DJANGO_SECRET_KEY")
DEBUG = env.bool("DJANGO_DEBUG", default=False)
ALLOWED_HOSTS = env.list("DJANGO_ALLOWED_HOSTS", default=[])

INSTALLED_APPS = [
    # Admin theme (must come before django.contrib.admin)
    "unfold",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # Third party
    "rest_framework",
    "corsheaders",
    # Local apps
    "apps.core",
    "apps.blog",
    "apps.projects",
    "apps.contact",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

# --- Database ---------------------------------------------------------------
# SQLite locally; set DATABASE_URL (e.g. postgres://user:pass@host:5432/db) to switch.

DATABASES = {
    "default": env.db("DATABASE_URL", default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}"),
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# --- Auth -------------------------------------------------------------------

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# --- I18N -------------------------------------------------------------------

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Karachi"
USE_I18N = True
USE_TZ = True

# --- Static & media ---------------------------------------------------------

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

# --- Django REST Framework --------------------------------------------------

REST_FRAMEWORK = {
    # The public API is anonymous: no sessions, so no CSRF on the contact form.
    "DEFAULT_AUTHENTICATION_CLASSES": [],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.AllowAny"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PARSER_CLASSES": ["rest_framework.parsers.JSONParser"],
    "DEFAULT_THROTTLE_RATES": {
        "contact": env("CONTACT_THROTTLE_RATE", default="5/hour"),
        "upvote": env("UPVOTE_THROTTLE_RATE", default="30/hour"),
    },
    "UNAUTHENTICATED_USER": None,
}

# --- CORS (the Next.js frontend calls the API from the browser) -------------

CORS_ALLOWED_ORIGINS = env.list("CORS_ALLOWED_ORIGINS", default=[])
CORS_URLS_REGEX = r"^/api/.*$"

# --- Email (contact form notifications) -------------------------------------
# Notifications are sent only when both CONTACT_NOTIFY_EMAIL and
# EMAIL_HOST_PASSWORD are set. Messages are always saved to the database.

EMAIL_HOST = env("EMAIL_HOST", default="smtp.gmail.com")
EMAIL_PORT = env.int("EMAIL_PORT", default=587)
EMAIL_USE_TLS = env.bool("EMAIL_USE_TLS", default=True)
EMAIL_HOST_USER = env("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = env("EMAIL_HOST_PASSWORD", default="")
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL", default=EMAIL_HOST_USER or "webmaster@localhost")
CONTACT_NOTIFY_EMAIL = env("CONTACT_NOTIFY_EMAIL", default="")
CONTACT_EMAIL_ENABLED = bool(CONTACT_NOTIFY_EMAIL and EMAIL_HOST_PASSWORD)

# --- Frontend ---------------------------------------------------------------

FRONTEND_URL = env("FRONTEND_URL", default="http://localhost:3000")

# --- Logging ----------------------------------------------------------------

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "loggers": {
        "apps": {"handlers": ["console"], "level": env("APP_LOG_LEVEL", default="INFO")},
    },
}

# --- Admin theme (Unfold) ---------------------------------------------------

UNFOLD = {
    "SITE_TITLE": "Tahir Ali · Admin",
    "SITE_HEADER": "Portfolio",
    "SITE_SUBHEADER": "Content & inbox",
    "SITE_SYMBOL": "deployed_code",
    "SITE_URL": FRONTEND_URL,
    "THEME": "dark",
    "SHOW_HISTORY": True,
    "SHOW_VIEW_ON_SITE": True,
    "COLORS": {
        "base": {
            "50": "oklch(98.4% .004 255)",
            "100": "oklch(96.2% .008 255)",
            "200": "oklch(91.8% .012 256)",
            "300": "oklch(85.5% .018 257)",
            "400": "oklch(70.5% .028 258)",
            "500": "oklch(55% .032 260)",
            "600": "oklch(44.5% .034 260)",
            "700": "oklch(36.5% .036 262)",
            "800": "oklch(26.5% .036 264)",
            "900": "oklch(19% .034 266)",
            "950": "oklch(12.5% .028 266)",
        },
        "primary": {
            "50": "oklch(97.5% .01 256)",
            "100": "oklch(94.5% .02 256)",
            "200": "oklch(89.5% .035 257)",
            "300": "oklch(82% .055 258)",
            "400": "oklch(74% .075 260)",
            "500": "oklch(66% .09 262)",
            "600": "oklch(57% .1 264)",
            "700": "oklch(49% .1 265)",
            "800": "oklch(41% .09 266)",
            "900": "oklch(34% .075 267)",
            "950": "oklch(25% .06 268)",
        },
    },
    "SIDEBAR": {
        "show_search": True,
        "show_all_applications": False,
        "navigation": [
            {
                "title": "Content",
                "separator": False,
                "items": [
                    {"title": "Blog posts", "icon": "article", "link": reverse_lazy("admin:blog_post_changelist")},
                    {"title": "Projects", "icon": "deployed_code", "link": reverse_lazy("admin:projects_project_changelist")},
                ],
            },
            {
                "title": "Inbox",
                "separator": True,
                "items": [
                    {"title": "Contact messages", "icon": "mail", "link": reverse_lazy("admin:contact_contactmessage_changelist")},
                ],
            },
            {
                "title": "Access",
                "separator": True,
                "items": [
                    {"title": "Users", "icon": "person", "link": reverse_lazy("admin:auth_user_changelist")},
                    {"title": "Groups", "icon": "group", "link": reverse_lazy("admin:auth_group_changelist")},
                ],
            },
        ],
    },
}

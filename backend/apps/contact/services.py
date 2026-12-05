import logging

from django.conf import settings
from django.core.mail import EmailMessage

from .models import ContactMessage

logger = logging.getLogger(__name__)


def notify_new_message(msg: ContactMessage) -> bool:
    """Email the site owner about a new message. Returns True if an email was sent."""
    if not settings.CONTACT_EMAIL_ENABLED:
        return False
    email = EmailMessage(
        subject=f"Portfolio ({msg.get_topic_display()}): new message from {msg.name}",
        body=f"{msg.message}\n\n— {msg.name} <{msg.email}>",
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[settings.CONTACT_NOTIFY_EMAIL],
        reply_to=[msg.email],
    )
    try:
        email.send(fail_silently=False)
    except Exception:  # Never lose a message because SMTP is down; it's already saved.
        logger.exception("Could not send contact notification for message %s", msg.pk)
        return False
    return True

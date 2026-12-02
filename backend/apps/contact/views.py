from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from .serializers import ContactMessageSerializer
from .services import notify_new_message


def _client_ip(request) -> str | None:
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


class ContactMessageCreateView(generics.CreateAPIView):
    """Accepts messages from the website's contact form."""

    serializer_class = ContactMessageSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "contact"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # A filled honeypot means a bot: pretend it worked, store nothing.
        if serializer.validated_data.get("website"):
            return Response({"detail": "Message received."}, status=status.HTTP_201_CREATED)

        message = serializer.save(
            ip_address=_client_ip(request),
            user_agent=request.META.get("HTTP_USER_AGENT", "")[:300],
        )
        notify_new_message(message)
        return Response({"detail": "Message received."}, status=status.HTTP_201_CREATED)

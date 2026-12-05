from rest_framework import serializers

from .models import ContactMessage


class ContactMessageSerializer(serializers.ModelSerializer):
    # Honeypot: hidden from people, filled in by naive bots. Never stored.
    website = serializers.CharField(required=False, allow_blank=True, write_only=True, max_length=200)

    class Meta:
        model = ContactMessage
        fields = ["topic", "name", "email", "message", "website"]
        extra_kwargs = {
            "name": {"min_length": 2, "max_length": 120},
            "message": {"min_length": 10, "max_length": 5000},
        }

    def validate_name(self, value: str) -> str:
        return value.strip()

    def validate_message(self, value: str) -> str:
        value = value.strip()
        if len(value) < 10:
            raise serializers.ValidationError("Please write at least 10 characters.")
        return value

    def create(self, validated_data: dict) -> ContactMessage:
        validated_data.pop("website", None)
        return super().create(validated_data)

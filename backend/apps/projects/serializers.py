from rest_framework import serializers

from .models import Project, ProjectMetric


class ProjectMetricSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectMetric
        fields = ["value", "label"]


class ProjectSerializer(serializers.ModelSerializer):
    highlights = serializers.SlugRelatedField(many=True, read_only=True, slug_field="text")
    metrics = ProjectMetricSerializer(many=True, read_only=True)
    tech_stack = serializers.ListField(source="stack_list", child=serializers.CharField(), read_only=True)

    class Meta:
        model = Project
        fields = [
            "slug",
            "title",
            "category",
            "context",
            "card_summary",
            "summary",
            "highlights",
            "metrics",
            "tech_stack",
            "repo_url",
            "demo_video",
            "is_internal",
            "illustration",
            "is_featured",
        ]

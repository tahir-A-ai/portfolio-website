from rest_framework import generics

from apps.core.pagination import ProjectPagination

from .models import Project
from .serializers import ProjectSerializer


def _projects():
    return Project.objects.published().prefetch_related("highlights", "metrics")


class ProjectListView(generics.ListAPIView):
    """Published projects, featured first. Four per page by default (the "More projects" button)."""

    serializer_class = ProjectSerializer
    pagination_class = ProjectPagination

    def get_queryset(self):
        return _projects()


class ProjectDetailView(generics.RetrieveAPIView):
    """A single project, used to open shareable links like /#parcelpilot."""

    serializer_class = ProjectSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return _projects()

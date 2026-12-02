from rest_framework import generics

from apps.core.pagination import StandardPagination

from .models import Post
from .serializers import PostDetailSerializer, PostListSerializer


class PostListView(generics.ListAPIView):
    """Published posts, newest first. Supports ?page=, ?page_size= and ?kind=essay|note|update."""

    serializer_class = PostListSerializer
    pagination_class = StandardPagination

    def get_queryset(self):
        queryset = Post.objects.published()
        kind = self.request.query_params.get("kind")
        if kind in Post.Kind.values:
            queryset = queryset.filter(kind=kind)
        return queryset


class PostDetailView(generics.RetrieveAPIView):
    """A single published post with its Markdown body."""

    serializer_class = PostDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Post.objects.published()

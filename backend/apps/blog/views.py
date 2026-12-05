from django.db.models import F
from django.db.models.functions import Greatest
from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.core.pagination import StandardPagination

from .models import Post
from .serializers import PostDetailSerializer, PostListSerializer


class PostListView(generics.ListAPIView):
    """
    Published posts, newest first. Supports ?page= and ?page_size=.

    Blog posts by default; ?research=true lists research notes instead and
    ?research=all lists both.
    """

    serializer_class = PostListSerializer
    pagination_class = StandardPagination

    def get_queryset(self):
        queryset = Post.objects.published()
        research = self.request.query_params.get("research", "").lower()
        if research == "all":
            return queryset
        return queryset.filter(is_research_note=research in ("true", "1"))


class PostDetailView(generics.RetrieveAPIView):
    """A single published post with its Markdown body."""

    serializer_class = PostDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Post.objects.published()


class PostUpvoteView(APIView):
    """
    GET returns a post's upvote count, POST adds an upvote and DELETE takes one back.

    Readers are anonymous, so the browser remembers who voted; POST and DELETE are
    rate-limited per visitor to keep the count honest.
    """

    throttle_scope = "upvote"

    def get_throttles(self):
        return [] if self.request.method == "GET" else [ScopedRateThrottle()]

    def _post(self, slug: str) -> Post:
        return get_object_or_404(Post.objects.published(), slug=slug)

    def _count(self, post: Post) -> Response:
        post.refresh_from_db(fields=["upvotes"])
        return Response({"upvotes": post.upvotes})

    def get(self, request, slug: str):
        return Response({"upvotes": self._post(slug).upvotes})

    def post(self, request, slug: str):
        post = self._post(slug)
        Post.objects.filter(pk=post.pk).update(upvotes=F("upvotes") + 1)
        return self._count(post)

    def delete(self, request, slug: str):
        post = self._post(slug)
        Post.objects.filter(pk=post.pk).update(upvotes=Greatest(F("upvotes") - 1, 0))
        return self._count(post)

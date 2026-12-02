from rest_framework import serializers

from .models import Post


class PostListSerializer(serializers.ModelSerializer):
    kind_label = serializers.CharField(source="get_kind_display", read_only=True)
    reading_time = serializers.IntegerField(read_only=True)

    class Meta:
        model = Post
        fields = [
            "slug",
            "title",
            "kind",
            "kind_label",
            "excerpt",
            "cover_image",
            "cover_alt",
            "published_at",
            "reading_time",
        ]


class AdjacentPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = Post
        fields = ["slug", "title"]


class PostDetailSerializer(PostListSerializer):
    previous = serializers.SerializerMethodField()
    next = serializers.SerializerMethodField()

    class Meta(PostListSerializer.Meta):
        fields = [*PostListSerializer.Meta.fields, "body", "updated_at", "previous", "next"]

    def _neighbour(self, post: Post, older: bool) -> dict | None:
        live = Post.objects.published()
        if older:
            other = live.filter(published_at__lt=post.published_at).order_by("-published_at").first()
        else:
            other = live.filter(published_at__gt=post.published_at).order_by("published_at").first()
        return AdjacentPostSerializer(other).data if other else None

    def get_previous(self, post: Post) -> dict | None:
        """The next-older published post."""
        return self._neighbour(post, older=True)

    def get_next(self, post: Post) -> dict | None:
        """The next-newer published post."""
        return self._neighbour(post, older=False)

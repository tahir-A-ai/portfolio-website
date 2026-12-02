from rest_framework.pagination import PageNumberPagination


class StandardPagination(PageNumberPagination):
    """Page-number pagination; clients may ask for a smaller page with ?page_size=."""

    page_size = 9
    page_size_query_param = "page_size"
    max_page_size = 50


class ProjectPagination(StandardPagination):
    page_size = 4

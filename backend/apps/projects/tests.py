from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Project, ProjectHighlight, ProjectMetric


def make_project(order: int, featured: bool = False, **kwargs) -> Project:
    defaults = {
        "title": f"Project {order}",
        "category": "Agents",
        "context": "Personal project",
        "card_summary": "One line.",
        "summary": "A paragraph.",
        "tech_stack": "Python, FastAPI , ,React",
        "order": order,
        "is_featured": featured,
    }
    defaults.update(kwargs)
    return Project.objects.create(**defaults)


class ProjectApiTests(APITestCase):
    def setUp(self):
        self.projects = [make_project(i, featured=i <= 4) for i in range(1, 9)]
        self.hidden = make_project(99, is_published=False)
        first = self.projects[0]
        ProjectHighlight.objects.create(project=first, text="Second bullet", order=2)
        ProjectHighlight.objects.create(project=first, text="First bullet", order=1)
        ProjectMetric.objects.create(project=first, value="~80%", label="smaller prompts")

    def test_first_page_is_featured_projects(self):
        response = self.client.get(reverse("projects:project-list"))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["count"], 8)
        self.assertEqual(len(data["results"]), 4)
        self.assertTrue(all(p["is_featured"] for p in data["results"]))
        self.assertIsNotNone(data["next"])

    def test_second_page_loads_the_rest(self):
        data = self.client.get(reverse("projects:project-list"), {"page": 2}).json()
        self.assertEqual([p["title"] for p in data["results"]], ["Project 5", "Project 6", "Project 7", "Project 8"])
        self.assertIsNone(data["next"])

    def test_serialised_fields(self):
        data = self.client.get(reverse("projects:project-detail", args=[self.projects[0].slug])).json()
        self.assertEqual(data["highlights"], ["First bullet", "Second bullet"])
        self.assertEqual(data["metrics"], [{"value": "~80%", "label": "smaller prompts"}])
        self.assertEqual(data["tech_stack"], ["Python", "FastAPI", "React"])

    def test_unpublished_project_is_hidden(self):
        response = self.client.get(reverse("projects:project-detail", args=[self.hidden.slug]))
        self.assertEqual(response.status_code, 404)

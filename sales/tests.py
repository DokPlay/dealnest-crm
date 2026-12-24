from django.test import Client, TestCase

from .models import Deal


class DealTests(TestCase):
    def setUp(self):
        self.payload = {"title": "Design", "company": "Test studio", "amount": 500}
        self.url = "/api/deals/"

    def test_seeded_board(self):
        rows = self.client.get(self.url).json()["deals"]
        self.assertEqual(len(rows), 9)
        self.assertEqual({row["stage"] for row in rows}, set(Deal.Stage.values))

    def test_create_and_move(self):
        result = self.client.post(self.url, self.payload, content_type="application/json")
        self.assertEqual(result.status_code, 201)
        self.assertEqual(result.json()["stage"], "new")
        pk = result.json()["id"]
        moved = self.client.patch(f"{self.url}{pk}/", {"stage": "won"}, content_type="application/json")
        self.assertEqual(moved.status_code, 200)
        saved = Deal.objects.get(pk=pk)
        self.assertEqual(saved.stage, "won")
        self.assertEqual(saved.amount, 500)
        self.assertEqual(self.client.get(self.url).json()["deals"][0]["id"], pk)

    def test_reject_invalid_updates(self):
        deal = Deal.objects.first()
        for change in ({"stage": "other"}, {"amount": -1}, {"amount": True}, {"amount": 1.5},
                       {"amount": 10**9}, {"title": " "}, {"company": []}, {"id": 42}, {}):
            with self.subTest(change=change):
                response = self.client.patch(f"{self.url}{deal.pk}/", change, content_type="application/json")
                self.assertEqual(response.status_code, 400)
        self.assertEqual(deal.amount, Deal.objects.get(pk=deal.pk).amount)

    def test_csrf_required(self):
        browser = Client(enforce_csrf_checks=True)
        response = browser.post(self.url, self.payload, content_type="application/json")
        self.assertEqual(response.status_code, 403)

    def test_unknown_deal(self):
        response = self.client.patch("/api/deals/999/", {"stage": "won"}, content_type="application/json")
        self.assertEqual(response.status_code, 404)

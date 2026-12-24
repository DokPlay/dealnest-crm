"""Exercise the built app on a temporary loopback port and an isolated test database."""
import json
import re
from http.cookiejar import CookieJar
from unittest import skipUnless
from urllib.request import HTTPCookieProcessor, Request, build_opener

from django.conf import settings
from django.contrib.staticfiles.testing import StaticLiveServerTestCase


@skipUnless((settings.DIST / "index.html").exists(), "Build frontend to exercise the full HTTP flow")
class HttpTests(StaticLiveServerTestCase):
    def test_assets_and_edit(self):
        cookies = CookieJar()
        client = build_opener(HTTPCookieProcessor(cookies))
        with client.open(self.live_server_url + "/", timeout=5) as response:
            html = response.read().decode()
        assets = re.findall(r'"/assets/[^"]+"', html)
        self.assertGreaterEqual(len(assets), 2)
        for asset in assets:
            with client.open(self.live_server_url + asset.strip('"'), timeout=5) as response:
                self.assertGreater(len(response.read()), 0)
        token = next(c.value for c in cookies if c.name == "csrftoken")
        url = self.live_server_url + "/api/deals/"

        def send(path, method, data):
            request = Request(path, method=method, data=json.dumps(data).encode(), headers={
                "Content-Type": "application/json", "X-CSRFToken": token,
            })
            with client.open(request, timeout=5) as response:
                return json.load(response)

        created = send(url, "POST", {"title": "Pilot", "company": "Test studio", "amount": 100})
        send(f"{url}{created['id']}/", "PATCH", {"stage": "won"})
        with client.open(url, timeout=5) as response:
            saved = json.load(response)["deals"][0]
        self.assertEqual(saved, {**created, "stage": "won"})

"""Quick checks for the Flask server. Run: python tests.py"""
import unittest

from app import app, link_flags, message_flags


class ShieldTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_risky_link(self):
        flags = link_flags("http://secure-bank-verify.top/login")
        self.assertIn("lf1", flags)
        self.assertIn("lf8", flags)
        self.assertIn("lf9", flags)

    def test_clean_link(self):
        self.assertEqual(link_flags("https://www.example.com"), [])

    def test_invalid_link(self):
        self.assertIsNone(link_flags("not a link"))

    def test_scam_message(self):
        flags = message_flags("URGENT your account is blocked. Send your OTP now to http://x.top")
        self.assertEqual(flags, ["mf1", "mf2", "mf4"])

    def test_real_message(self):
        self.assertEqual(message_flags("Running late. Will call you when I park."), [])

    def test_api_and_headers(self):
        r = self.client.post("/api/check-link", json={"url": "http://a.top"})
        self.assertTrue(r.get_json()["valid"])
        self.assertEqual(self.client.get("/api/health").get_json()["status"], "ok")
        self.assertIn("Content-Security-Policy", r.headers)
        self.assertEqual(self.client.get("/").status_code, 200)


if __name__ == "__main__":
    unittest.main()

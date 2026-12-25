import json
from unittest.mock import patch

from django.core.cache import caches
from django.test import Client, TestCase

from .services import is_greeting


class ChatGreetingTests(TestCase):
    def setUp(self):
        for alias in ("default", "security"):
            caches[alias].clear()
        self.client = Client(enforce_csrf_checks=True)
        self.token = self.client.get("/api/v1/csrf/").json()["csrfToken"]

    def post_greeting(self, path):
        return self.client.post(
            path,
            {"message": "Привет!"},
            content_type="application/json",
            HTTP_X_CSRFTOKEN=self.token,
        )

    @patch("core.abuse_middleware.acquire_chat_slot", return_value=lambda: None)
    @patch("apps.chat.views.AIChatService")
    def test_json_and_stream_use_the_nationwide_greeting(self, service, _slot):
        result = self.post_greeting("/api/v1/chat/")
        self.assertEqual(result.status_code, 200)
        reply = result.json()["reply"]
        self.assertIn("работаем по всей России", reply)
        self.assertNotIn("Астрахан", reply)
        self.assertFalse(result.json()["is_fallback"])

        result = self.post_greeting("/api/v1/chat/stream/")
        self.assertEqual(result.status_code, 200)
        events = b"".join(result.streaming_content).decode().splitlines()
        self.assertEqual(events[0], f"data: {json.dumps(reply)}")
        self.assertEqual(events[-2], "data: [DONE]")
        self.assertEqual(self.client.session["chat_history"][-1]["content"], reply)
        service.assert_not_called()

    def test_greeting_with_a_question_still_goes_to_the_assistant(self):
        self.assertTrue(is_greeting("  Добрый   день! "))
        self.assertFalse(is_greeting("Привет! Как проходит банкротство?"))

"""Read-only comparison of link metadata on the staging site or local fixtures."""
from html.parser import HTMLParser
from pathlib import Path
import hashlib
import json
import os
import subprocess

origin = "https://test.piligrim30.ru"
local = os.environ.get("LOCAL_PREVIEW")
cards = json.loads(Path("src/lib/share-cards.json").read_text())
logo = "/share/max-logo-v1.png"
agent = "Mozilla/5.0 (compatible; TelegramBot/1.0 like Linux)"
telegram = "TelegramBot (like TwitterBot)"


class Meta(HTMLParser):
    def __init__(self):
        super().__init__()
        self.fields = {}
        self.title = False

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "meta":
            key = values.get("property") or values.get("name")
            self.fields[key] = values.get("content")
        if tag == "link" and values.get("rel") == "canonical":
            self.fields["canonical"] = values["href"]
        if tag == "title":
            self.title = True

    def handle_endtag(self, tag):
        if tag == "title":
            self.title = False

    def handle_data(self, text):
        if self.title:
            self.fields["title"] = self.fields.get("title", "") + text


def get(path, ua):
    base = "http://127.0.0.1:18762" if local else origin
    opts = ["--resolve", "test.piligrim30.ru:443:127.0.0.1"] if os.getenv("ON_VPS") else []
    return subprocess.check_output(["curl", "-fsS", "--max-time", "20", "--retry", "1",
                                    *opts, "-A", ua, base + path])


def read(path, ua):
    parser = Meta()
    parser.feed(get(path, ua).decode())
    data = parser.fields
    expected = origin + (logo if ua == agent else cards[path])
    assert data.get("og:image") == data.get("twitter:image") == expected, (path, ua, data.get("og:image"))
    assert "noindex" in data["robots"] and data["og:title"] and data["og:description"]
    return data


count = 0
for path in cards:
    if local and path not in ["/", "/bankrotstvo-v-astrahani"]:
        continue
    compact = read(path, agent)
    wide = read(path, telegram)
    for field in ("title", "description", "canonical", "robots", "og:url"):
        assert compact[field] == wide[field], (field, path)
    if path == "/":
        assert compact["og:title"] == "Банкротство физических лиц"
        for ua in ("WhatsApp/2.23.20.0", "Mozilla/5.0", "vkShare", "TelegramBot/1.0", agent + " extra"):
            assert read(path, ua)["og:title"] == wide["og:title"], ua
    if not local:
        assert get(cards[path], telegram) == Path("public" + cards[path]).read_bytes(), path
    count += 1
assert get(logo, "OdklBot/1.0") == Path("public" + logo).read_bytes()
print(count, "page pairs OK, default clients OK, logo OK")

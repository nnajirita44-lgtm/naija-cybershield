"""Naija CyberShield: a small Flask server (optional).

It serves the website and offers the same LinkShield and ScamCheck rules as JSON APIs.
The site also works without it: open index.html and the same rules run in the browser.
Nothing a visitor types is stored or logged.
"""
import re
from urllib.parse import urlparse

from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__, static_folder="static", static_url_path="/static")

MAX_LEN = 2000
SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "cutt.ly"}

# Each rule returns a key that the page translates (see D in static/lang.js).
MESSAGE_RULES = [
    (r"(urgent|immediately|within \d+ ?(hours?|mins?|minutes?)|expire|suspend|deactivat|blocked|restricted|final notice|last warning)", "mf1"),
    (r"(otp|\bpin\b|password|bvn|\bnin\b|cvv|card number|verification code)", "mf2"),
    (r"(send|transfer|pay|deposit)[^.]{0,40}(₦|\$|naira|ngn|fee|\d{3,})", "mf3"),
    (r"(https?://|www\.|bit\.ly|\.com\b|\.top\b)", "mf4"),
    (r"(you have won|winner|congratulations|lottery|giveaway|free (money|data|airtime))", "mf5"),
    (r"(don'?t tell|do not tell|keep (this )?secret|confidential)", "mf6"),
    (r"(earn|make)[^.]{0,30}(daily|per day|weekly)|no experience", "mf7"),
]


def link_flags(raw):
    """Return a list of warning keys, or None if the text is not a usable web address."""
    raw = raw.strip()
    if not raw or " " in raw:
        return None
    candidate = raw if re.match(r"^[a-z]+://", raw, re.I) else "http://" + raw
    try:
        parsed = urlparse(candidate)
        host = (parsed.hostname or "").lower()
    except ValueError:
        return None
    if not host:
        return None

    flags = []
    if parsed.scheme != "https":
        flags.append("lf1")
    if re.fullmatch(r"\d+\.\d+\.\d+\.\d+", host):
        flags.append("lf2")
    if "@" in raw:
        flags.append("lf3")
    if "xn--" in host:
        flags.append("lf4")
    if host.count("-") >= 3:
        flags.append("lf5")
    if len(host.split(".")) > 4:
        flags.append("lf6")
    if host in SHORTENERS:
        flags.append("lf7")
    if re.search(r"(login|verify|secure|update|bvn|otp|wallet|account)", host):
        flags.append("lf8")
    if re.search(r"\.(top|xyz|click|work|loan|zip)$", host):
        flags.append("lf9")
    return flags


def message_flags(text):
    return [key for pattern, key in MESSAGE_RULES if re.search(pattern, text, re.I)]


@app.get("/")
def home():
    return send_from_directory(app.root_path, "index.html")


@app.post("/api/check-link")
def check_link():
    data = request.get_json(silent=True) or {}
    flags = link_flags(str(data.get("url", ""))[:MAX_LEN])
    return jsonify(valid=flags is not None, flags=flags or [])


@app.post("/api/check-message")
def check_message():
    data = request.get_json(silent=True) or {}
    return jsonify(flags=message_flags(str(data.get("text", ""))[:MAX_LEN]))


@app.get("/api/health")
def health():
    return jsonify(status="ok")


@app.after_request
def security_headers(resp):
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Referrer-Policy"] = "no-referrer"
    resp.headers["Content-Security-Policy"] = (
        "default-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src https://fonts.gstatic.com; frame-ancestors 'none'"
    )
    return resp


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)

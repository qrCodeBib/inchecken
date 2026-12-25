import hashlib
import hmac
import http.cookies
import os
import secrets
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit


ROOT = Path(__file__).resolve().parent
HOST = os.environ.get("HOST", "127.0.0.1")
PASSWORD_SALT = bytes.fromhex("b8f72956c7a911728af06e7e3a276f06")
PASSWORD_HASH = bytes.fromhex(
    "f72688d2aac3ee0ef381cb8b83fc778182d553701edc1b9525f8134610089544"
)
PASSWORD_ITERATIONS = 600_000
ADMIN_USERNAME = os.environ.get("ADMIN_USERNAME") or "admin"
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD")
if ADMIN_PASSWORD:
    PASSWORD_HASH = hashlib.pbkdf2_hmac(
        "sha256", ADMIN_PASSWORD.encode("utf-8"), PASSWORD_SALT, PASSWORD_ITERATIONS
    )
elif HOST not in ("127.0.0.1", "localhost"):
    raise RuntimeError("Set ADMIN_PASSWORD before exposing the app on a network.")

SESSION_SECRET = os.environ.get("SESSION_SECRET")
if SESSION_SECRET:
    if len(SESSION_SECRET.encode("utf-8")) < 32:
        raise RuntimeError("SESSION_SECRET must contain at least 32 bytes.")
    SESSION_KEY = SESSION_SECRET.encode("utf-8")
elif HOST in ("127.0.0.1", "localhost"):
    SESSION_KEY = secrets.token_bytes(32)
else:
    raise RuntimeError("Set SESSION_SECRET before exposing the app on a network.")

COOKIE_SECURE = os.environ.get("COOKIE_SECURE", "").lower() in ("1", "true", "yes")
SESSION_TTL = 8 * 60 * 60


class DashboardHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def _send_redirect(self, location):
        self.send_response(303)
        self.send_header("Location", location)
        self.send_header("Cache-Control", "no-store")
        self.end_headers()

    def _session_token(self, timestamp):
        return hmac.new(
            SESSION_KEY, timestamp.encode("ascii"), hashlib.sha256
        ).hexdigest()

    def _is_authenticated(self):
        cookies = http.cookies.SimpleCookie()
        try:
            cookies.load(self.headers.get("Cookie", ""))
            value = cookies["bib_session"].value
            timestamp, token = value.split(":", 1)
            issued_at = int(timestamp)
        except (KeyError, ValueError, http.cookies.CookieError):
            return False

        age = int(time.time()) - issued_at
        return (
            0 <= age < SESSION_TTL
            and hmac.compare_digest(token, self._session_token(timestamp))
        )

    def do_GET(self):
        path = urlsplit(self.path).path
        authenticated = self._is_authenticated()

        if path == "/login":
            if authenticated:
                self._send_redirect("/")
                return
            self.path = "/login.html"
            super().do_GET()
            return

        if path in ("/styles.css", "/login.js"):
            super().do_GET()
            return

        if not authenticated:
            self._send_redirect("/login")
            return

        if path == "/login.html":
            self._send_redirect("/")
            return

        super().do_GET()

    def do_POST(self):
        path = urlsplit(self.path).path
        if path == "/logout":
            self.send_response(303)
            self.send_header(
                "Set-Cookie",
                "bib_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict{}".format(
                    "; Secure" if COOKIE_SECURE else ""
                ),
            )
            self.send_header("Location", "/login")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return

        if path != "/login":
            self.send_error(404)
            return

        origin = self.headers.get("Origin")
        if origin and urlsplit(origin).netloc != self.headers.get("Host"):
            self.send_error(403)
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
            if content_length < 0 or content_length > 4096:
                self.send_error(413)
                return
            form = parse_qs(
                self.rfile.read(content_length).decode("utf-8"),
                max_num_fields=4,
            )
        except (ValueError, UnicodeError):
            self.send_error(400)
            return

        username = form.get("username", [""])[0]
        password = form.get("password", [""])[0]
        submitted_hash = hashlib.pbkdf2_hmac(
            "sha256", password.encode("utf-8"), PASSWORD_SALT, PASSWORD_ITERATIONS
        )

        if hmac.compare_digest(
            username.encode("utf-8"), ADMIN_USERNAME.encode("utf-8")
        ) and hmac.compare_digest(
            submitted_hash, PASSWORD_HASH
        ):
            timestamp = str(int(time.time()))
            token = self._session_token(timestamp)
            self.send_response(303)
            self.send_header(
                "Set-Cookie",
                "bib_session={}:{}; Path=/; Max-Age={}; HttpOnly; SameSite=Strict{}".format(
                    timestamp,
                    token,
                    SESSION_TTL,
                    "; Secure" if COOKIE_SECURE else "",
                ),
            )
            self.send_header("Location", "/")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return

        self._send_redirect("/login?error=1")


if __name__ == "__main__":
    address = (HOST, int(os.environ.get("PORT", "8765")))
    print("Library dashboard: http://localhost:{}".format(address[1]))
    ThreadingHTTPServer(address, DashboardHandler).serve_forever()

import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


ROOT = Path(__file__).resolve().parent


class SiteHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

if __name__ == "__main__":
    address = ("127.0.0.1", int(os.environ.get("PORT", "8765")))
    print("Library dashboard: http://localhost:{}".format(address[1]))
    ThreadingHTTPServer(address, SiteHandler).serve_forever()

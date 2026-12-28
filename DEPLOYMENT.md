# Public GitHub Pages site

This project is intentionally public. GitHub Pages serves static files and cannot enforce a username/password login. The seat buttons, their IDs, and their destination URLs are visible to anyone who can open the site or public repository.

## Publish

1. Push the current changes to the public GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and the repository root (`/`), then save.
4. Open the published Pages URL. The public library and seat buttons should load directly.

The local preview command `python server.py` serves the same public content at `http://localhost:8765`; it does not add authentication.

The location pages are available at `/inchecken/hoboken` and `/inchecken/bist` on the published site. Choosing a location also updates the browser history, so the browser Back button returns to the location list.

## Keep the public project safe

- Do not commit passwords, tokens, private booking data, or other secrets. Anything in this public repository or site must be treated as public.
- Use this site only for seat links intended to be public. If a booking must be private, enforce access controls on the booking service itself; GitHub Pages cannot hide its URL.
- An earlier version of this repository contained a password hash and salt for the local login. Removing those files does not remove old commits. If that password was reused anywhere else, change it there.

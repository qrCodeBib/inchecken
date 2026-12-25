# Deploying the authenticated app

GitHub Pages only serves static files; it cannot run the Python login or logout handlers. Use the Render web service defined in `render.yaml` to serve the app and enforce authentication.

1. In Render, create a Blueprint from this GitHub repository and deploy the `bib-inchecken` web service.
2. When prompted for `ADMIN_PASSWORD`, enter the admin password in Render's secret field. Do not put it in this repository. Render generates `SESSION_SECRET`; the Blueprint also configures the public bind address and secure cookies.
3. Open the deployed Render URL and test both signing in and signing out. The same Python server serves the protected dashboard and login routes.
4. After the Render deployment works, disable the GitHub Pages deployment in the repository's **Settings → Pages**. The Pages URL serves static files directly and cannot enforce the Python login. Use the Render URL, or configure a custom domain to point to Render.

For local development, run `python server.py`; it keeps the loopback-only bind and local credential fallback. Local sessions remain valid for up to eight hours unless you sign out.

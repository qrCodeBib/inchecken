# Security review

Review scope: the local QR/check-in application, its admin login, and QR destination configuration. Reviewed on 2026-12-25.

## Summary

The Python server requires a valid, time-limited session for the dashboard. It binds to `127.0.0.1` by default for local use. Network deployment is opt-in: it requires an `ADMIN_PASSWORD` and `SESSION_SECRET`; set `COOKIE_SECURE=true` when serving over HTTPS. The Render Blueprint configures these settings and prompts for the admin password as a secret.

GitHub Pages serves static files and does not execute the Python authentication handlers. A Pages deployment therefore exposes the dashboard without login and cannot process the sign-out POST (405). Disable Pages after the authenticated backend is deployed; see `DEPLOYMENT.md`.

The local admin account remains compatible with its existing hashed password. For deployment, configure the password in the hosting provider's secret settings, not in source control. Sessions last up to eight hours.

## QR IDs and destinations

Changing only an item's ID does **not** create a different destination URL. The ID and action destination are configured separately in `actions.js`; `app.js` displays the ID but uses `item.action.value` for the link. Therefore, changing the ID while leaving `action.value` unchanged leaves the destination unchanged.

To make distinct QR codes, configure a distinct intended destination URL for each item (including its ID where the destination service expects one), then generate a QR image from that complete URL. The repository does not implement QR image generation; the existing QR image is a static asset. Verify that each printed image encodes the intended URL before distributing it.

## Implementation references

- `server.py`: server-side login, signed sessions, deployment environment settings, and protected routes.
- `render.yaml`: Render web-service configuration, secure cookies, generated session secret, and admin-password prompt.
- `DEPLOYMENT.md`: required hosting steps and GitHub Pages limitations.
- `actions.js` and `app.js`: QR item IDs and action destinations are configured separately.

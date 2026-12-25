# Security review

Review scope: the local QR/check-in application, its admin login, and QR destination configuration. Reviewed on 2026-12-25.

## Summary

No confirmed critical or high-severity exploitable vulnerability was identified in the reviewed flow. The server listens on `127.0.0.1`, requires a valid session for the dashboard, and signs time-limited session tokens. The session cookie is `HttpOnly` and `SameSite=Strict`.

The admin account is fixed in the server configuration, and changing its credentials requires changing the source. The supplied password's strength could not be verified from the repository. This is a deployment limitation; do not expose this loopback-only application to a network without first adding configurable credentials and appropriate transport and cookie protections. The session cookie does not set `Secure`, which is consistent with the current loopback HTTP setup but should be revisited if HTTPS/network deployment is introduced.

## QR IDs and destinations

Changing only an item's ID does **not** create a different destination URL. The ID and action destination are configured separately in `actions.js`; `app.js` displays the ID but uses `item.action.value` for the link. Therefore, changing the ID while leaving `action.value` unchanged leaves the destination unchanged.

To make distinct QR codes, configure a distinct intended destination URL for each item (including its ID where the destination service expects one), then generate a QR image from that complete URL. The repository does not implement QR image generation; the existing QR image is a static asset. Verify that each printed image encodes the intended URL before distributing it.

## Evidence

- `server.py:13-19`: fixed account configuration and per-process session key.
- `server.py:31-77`: signed, expiring sessions and authorization checks.
- `server.py:112-140`: login verification, cookie flags, and loopback-only bind.
- `actions.js:10-17`: item ID and action destination are separate configuration values.
- `app.js:97-116`: ID display and destination link use separate fields.

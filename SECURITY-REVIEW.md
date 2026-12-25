# Security review

Review scope: the public QR/check-in site and its GitHub Pages deployment model. Reviewed on 2026-12-25.

## Summary

The site is intentionally public: GitHub Pages and a public repository expose the HTML, JavaScript, seat IDs, and destination URLs to anyone. There is no login or logout, and no password or session secret in the current source. The local Python server only serves the same public files; it is not an authentication boundary.

Only use the site for seat links intended to be public. If those links or the booking actions need access control, it must be enforced by the booking service; a public static page cannot provide it.

An earlier version of the repository contained a password hash and salt for the local login. Those files have been removed from the current source, but old Git commits can still contain them. Rotate that password anywhere it was reused.

## QR IDs and destinations

Changing only an item's ID does **not** create a different destination URL. The ID and action destination are configured separately in `actions.js`; `app.js` displays the ID but uses `item.action.value` for the link. Therefore, changing the ID while leaving `action.value` unchanged leaves the destination unchanged.

To make distinct QR codes, configure a distinct intended destination URL for each item (including its ID where the destination service expects one), then generate a QR image from that complete URL. The repository does not implement QR image generation; the existing QR image is a static asset. Verify that each printed image encodes the intended URL before distributing it.

## Implementation references

- `index.html`, `app.js`, and `actions.js`: public library selection and seat links.
- `server.py`: local static preview server.
- `DEPLOYMENT.md`: GitHub Pages setup and public-site limitations.
- `actions.js` and `app.js`: QR item IDs and action destinations are configured separately.

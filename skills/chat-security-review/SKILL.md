---
name: chat-security-review
description: Review chat code for missing membership checks, unsafe rendering, socket auth problems and abuse controls.
---

# Chat security review
Report file:line for each problem.
- Socket auth uses a short-lived token; Origin validated; no cookie-only auth for WS.
- Every subscribe, send, edit, history and read checks membership.
- Messages rendered as text/safe Markdown; link previews fetched in an isolated worker with SSRF protection.
- Rate limits on send, typing, connection attempts; message size limit.
- Attachments private, scanned, served by signed URLs.
- Blocked users cannot DM; reports and moderation exist.

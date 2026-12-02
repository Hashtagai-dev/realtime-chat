# Security

| Threat | Control |
|---|---|
| Unauthenticated sockets | Short-lived token on connect (query/auth payload, not cookie-only, to avoid CSWSH); validate `Origin` |
| Reading other conversations | Membership checked on every subscribe, send and history request |
| Spam / flooding | Per-user and per-conversation rate limits in Redis (token bucket); max message size |
| XSS in messages | Store raw text; render as text or a safe Markdown subset; sanitize link previews |
| Malicious attachments | Presigned upload to a private bucket, type/size limits, antivirus scan before availability, download via signed URL |
| Link preview SSRF | Preview fetcher in an isolated worker, blocks private IP ranges, timeouts and size limits |
| Harassment | Block users, report messages, moderator tools, retention policies |
| Metadata leaks in push | Push payload carries ids or a generic text when the user enabled privacy mode |
| E2E expectations | This Blueprint is server-side encrypted (TLS + at rest). For end-to-end encryption use the Signal protocol or MLS, which changes search, moderation and multi-device design |

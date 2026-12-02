# presence module
Redis only:
- `presence:{userId}` = set of socket ids, each refreshed by heartbeat; key TTL 60 s.
- Online when the set is not empty (multi-device). On the last disconnect, wait ~10 s before
  publishing `offline` (avoid flicker on reconnect), then write `last_seen` to PostgreSQL.
- Publish presence only to users who share a conversation or have the user in contacts (not to everyone).

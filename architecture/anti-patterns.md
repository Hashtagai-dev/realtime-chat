# Anti-patterns

| Common mistake | Do this instead |
|---|---|
| Ordering by `created_at` | Per-conversation `seq` assigned by the database |
| Trusting the WebSocket to deliver everything | Ack + sync by `seq` after reconnect; DB is the truth |
| In-memory map of sockets on one server | Redis pub/sub (or NATS) for fan-out; gateways stateless |
| Broadcasting to every socket and filtering on the client | Server-side rooms per conversation/user |
| Unread count with `COUNT(*)` of unread rows per request | `last_seq` on conversation − `last_read_seq` on membership |
| A row per message per recipient for read state | One read pointer per member per conversation |
| Typing indicators stored in the database | Ephemeral Redis/pub-sub events with short TTL |
| Presence written to PostgreSQL on every heartbeat | Redis keys with TTL; persist only `last_seen` occasionally |
| Retrying send without an id | Client-generated `clientId`; unique `(conversation_id, client_id)` |
| Loading the whole history on open | Cursor pagination by `seq` (latest 50, then older) |
| Uploading files through the WebSocket | Presigned HTTP upload; the message references the attachment |

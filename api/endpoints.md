# HTTP endpoints

| Method | Path | Notes |
|---|---|---|
| POST | `/auth/ws-token` | Short-lived (60 s) token to open the socket |
| GET | `/conversations?cursor=` | Ordered by `last_message_at`, with unread counts |
| POST | `/conversations` | Group/channel; DMs via `/conversations/dm/{userId}` (get or create) |
| POST/DELETE | `/conversations/{id}/members[/{userId}]` | Role-checked |
| GET | `/conversations/{id}/messages?before=seq&limit=50` | History, newest first |
| GET | `/conversations/{id}/messages?after=seq` | Sync fallback |
| POST | `/conversations/{id}/messages` | Same as WS send (fallback), requires `clientId` |
| PATCH/DELETE | `/messages/{id}` | Sender only (or moderator for delete) |
| POST | `/conversations/{id}/read` | `{ seq }`, only moves forward |
| POST | `/attachments` | Returns presigned upload URL + attachment id |
| POST | `/devices` | Register push token |

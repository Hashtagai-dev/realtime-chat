# WebSocket events

Envelope: `{ "type": "...", "data": {...}, "ack"?: "<id>" }`.

## Client → server
| Type | Data | Ack |
|---|---|---|
| `sync` | `{ conversations: { [id]: lastSeq }, userEventsAfter }` | missed messages and events |
| `conversation.open` / `close` | `{ id }` | subscribe/unsubscribe live events |
| `message.send` | `{ conversationId, clientId, body, replyTo?, attachments? }` | `{ clientId, id, seq, createdAt }` or error |
| `typing` | `{ conversationId }` | none; throttled to 1 per 3 s |
| `read` | `{ conversationId, seq }` | none |
| `ping` | `{}` | `pong` |

## Server → client
`message.created`, `message.updated`, `message.deleted`, `reaction.changed`,
`receipt.read { conversationId, userId, seq }`, `typing { conversationId, userId }` (expires in 5 s),
`presence { userId, status }`, `conversation.updated { id, lastSeq }`, `conversation.added/removed`,
`error { code, message, ref }`.

Error codes: `RATE_LIMITED`, `NOT_A_MEMBER`, `MESSAGE_TOO_LONG`, `BLOCKED`, `UNAUTHORIZED`.

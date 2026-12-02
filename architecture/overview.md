# Overview

```
 clients ──WSS──► load balancer ──► gateway nodes (stateless, many) ──► Redis pub/sub (fan-out)
    │                                     │                          └► Redis (presence, rate limits)
    └──HTTPS──► API (history, uploads,    ▼
                conversations)  ──► messages service ──► PostgreSQL (messages, members, read state)
                                          │
                                          └► outbox ──► workers: push notifications, search index,
                                                         link previews, moderation
```

## Modules
| Module | Owns |
|---|---|
| gateway | WebSocket connections, auth on connect, room subscriptions, rate limits, heartbeats |
| conversations | DMs, groups, channels, members, roles, mute, archive |
| messages | Send, edit, delete, reactions, threads, sequence numbers, history |
| receipts | Delivered/read pointers per member, unread counts |
| presence | Online/away/offline, last seen, typing (ephemeral, Redis only) |
| attachments | Presigned uploads, scanning, thumbnails |
| notifications | Push (APNs/FCM/Web Push) for offline or muted-aware delivery, email digests |

## Send flow
1. Client sends `message.send { conversationId, clientId, body }` over WS (or POST as fallback).
2. Gateway checks auth, membership (cached), rate limit.
3. Messages service inserts with the next `seq` for the conversation, unique `(conversation, client_id)`.
4. Ack to the sender: `{ clientId, id, seq, createdAt }`.
5. Publish `message.created` to Redis channel `conv:{id}`; every gateway with members subscribed
   pushes it to their sockets.
6. Outbox → push notification worker for members without an active connection.

## Reconnect flow
Client reconnects with `{ conversationId: lastSeq }` for open conversations (or a global
`lastEventId`). Server returns missed messages from the database, then live events continue.
Gaps detected on the client (seq jumps) trigger the same fetch.

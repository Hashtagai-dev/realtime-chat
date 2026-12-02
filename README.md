# Blueprint: realtime-chat

Real-time messaging like Slack, WhatsApp Web or Discord: direct messages and groups/channels,
message history, delivery and read receipts, unread counts, presence, typing indicators,
attachments, push notifications and reconnection without losing messages. Designed to run on
several servers from day one.

## Read only what the request needs
Always start with `architecture/overview.md` and `architecture/anti-patterns.md`.

| Request | Then read |
|---|---|
| Full chat app | `architecture/` → `data/` → `api/` → `backend/` → `frontend/` → `infra/` |
| Message ordering, sync, offline | `architecture/decisions/001-sequence-per-conversation.md` → `architecture/decisions/002-sync-protocol.md` |
| Scaling WebSockets | `architecture/decisions/003-fan-out.md` → `backend/modules/gateway/` |
| Presence / typing | `backend/modules/presence/` |
| Read receipts / unread | `data/model.md` → `backend/modules/messages/` |

## Map
```
realtime-chat/
├── architecture/   overview, security, anti-patterns, references, decisions
├── data/           model and PostgreSQL schema
├── api/            REST + WebSocket events
├── backend/        structure, modules with contracts/ and examples/
├── frontend/       client state, sync and UI
├── infra/          processes, Redis, load balancing, push
├── skills/         tasks the agent can run
└── workflows/      processes that cross layers
```

## Rules
- Reference, not a template: write your own code in the stack requested.
- The server assigns message order (a sequence per conversation). Clients never decide it.
- Every message carries a client-generated id, so a resend after a network failure never duplicates.
- WebSocket = fast path; the database = truth. A client that missed events re-syncs from the API.
- No stack requested: TypeScript + NestJS (Socket.IO or ws) + PostgreSQL + Redis.
# realtime-chat

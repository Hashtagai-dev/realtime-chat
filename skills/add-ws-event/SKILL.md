---
name: add-ws-event
description: Add a new real-time event (e.g. poll vote, pinned message) with persistence, fan-out across nodes, sync after reconnect and tests.
---

# Add a real-time event
1. Decide if it is durable (stored, synced after reconnect) or ephemeral (typing-like, Redis only).
2. Durable: store it, bump `updated_seq` or write a `user_events` row so `sync` returns it.
3. Document the event in `api/events.md` (payload, who receives it).
4. Publish through Redis to the right room (`conv:` or `user:`); never emit only to local sockets.
5. Membership/permission check on the server for the client→server message.
6. Rate limit it.
7. Tests: two gateway instances receive it; a client offline during the event gets it via sync.

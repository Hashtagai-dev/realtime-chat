# 003: Fan-out through Redis pub/sub

## Decision
- Every gateway subscribes to `user:{id}` for its connected users and to `conv:{id}` for
  conversations those users have open.
- Messages service publishes once per conversation. Gateways deliver to local sockets.
- Large channels (> 1 000 members): publish to `conv:{id}`; gateways only push to sockets that have
  the conversation open, others get a lightweight `conversation.updated { lastSeq }`.
- Load balancer needs sticky sessions only if using Socket.IO HTTP long-polling; with WebSocket-only
  transport, no stickiness is needed.

## Alternatives
NATS or Redis Streams when you need persistence or very high throughput; Kafka for analytics,
not for the live path.

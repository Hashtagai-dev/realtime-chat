# gateway module
- Auth: token from `/auth/ws-token` in the handshake `auth` payload; validate `Origin`.
- On connect: join room `user:{id}`; presence online.
- `conversation.open`: membership check → join room `conv:{id}`.
- Uses the Socket.IO Redis adapter (or a custom Redis subscriber with `ws`) so `to(room).emit`
  reaches sockets on every node.
- Heartbeat every 25 s; disconnect idle sockets; limit message size and events per second.
See `examples/chat.gateway.ts`.

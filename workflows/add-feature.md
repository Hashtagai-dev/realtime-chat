# Add a chat feature
1. Data change in `data/` (migration).
2. HTTP and/or WS contract in `api/`.
3. Backend; for live behaviour use skill `add-ws-event`.
4. Client: optimistic UI + sync handling.
5. Skill `chat-security-review`; load test if it touches the send path.

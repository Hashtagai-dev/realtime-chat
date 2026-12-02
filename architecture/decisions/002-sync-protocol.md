# 002: Sync protocol

- On connect the client sends `sync { conversations: { [id]: lastSeq } }` for conversations it has
  cached (or nothing on first load).
- Server answers per conversation: messages with `seq > lastSeq` (max 200; if more, `hasMore` and
  the client paginates over HTTP), plus edits/deletes since then (they bump an `updated_seq`).
- Conversation list changes (new conversation, membership removed) come from a per-user event
  stream with its own cursor (`user_events.id`).
- Live events after sync carry `seq`. A gap (`seq > lastSeq + 1`) triggers a fetch of the range.

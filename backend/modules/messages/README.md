# messages module
- `send()` implements ADR 001 (seq + client id dedupe) and writes an outbox event for push.
- `history(conversationId, before, limit)` and `since(conversationId, afterSeq)` for sync.
- Edit/delete: soft delete (`deleted_at`, body cleared), `updated_seq = conversation.last_seq` so
  syncing clients learn about it.
- Read: `UPDATE members SET last_read_seq = GREATEST(last_read_seq, $seq)`; publish `receipt.read`.

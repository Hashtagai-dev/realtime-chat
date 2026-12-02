# 001: Sequence number per conversation

## Decision
`conversations.last_seq` is incremented atomically when a message is inserted:
```sql
WITH next AS (
  UPDATE conversations SET last_seq = last_seq + 1, last_message_at = now()
  WHERE id = $1 RETURNING last_seq)
INSERT INTO messages (id, conversation_id, seq, sender_id, client_id, body)
SELECT $2, $1, next.last_seq, $3, $4, $5 FROM next
ON CONFLICT (conversation_id, client_id) DO NOTHING
RETURNING id, seq, created_at;
```
On conflict (a resend), read the existing row and ack it.

## Consequences
Total order inside a conversation, gap detection on clients, cheap unread counts. The row lock on
the conversation serializes writes per conversation (fine up to hundreds of messages per second per
conversation; very large channels can shard or use a sequence service).

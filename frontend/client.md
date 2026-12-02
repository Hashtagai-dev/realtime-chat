# Client

## Local state
- Store per conversation: messages keyed by `seq`, `lastSeq`, pending messages keyed by `clientId`.
- Persist to IndexedDB (web) / SQLite (mobile) for instant open and offline reading.

## Sending (optimistic)
1. Generate `clientId` (UUID); show the message as "sending" at the bottom.
2. Emit `message.send` with ack timeout 10 s. On ack, replace by `seq` and mark "sent".
3. On timeout or disconnect, keep it pending and resend the same `clientId` after reconnect.
4. Failed permanently (error code) → "not sent, tap to retry".

## Receiving
- Insert by `seq`; ignore duplicates; if `seq > lastSeq + 1`, fetch the gap.
- Scroll: stick to bottom only if the user is at the bottom; otherwise show "N new messages".
- Mark read when the message is visible and the window is focused; send `read` debounced.

## Reconnect
Exponential backoff with jitter (1 s → 30 s). After reconnect: `sync` with `lastSeq` per cached
conversation, re-open the active conversation, flush pending sends.

## UI
Conversation list sorted by `last_message_at` with unread badges; message list virtualized;
typing indicator ("Ana is typing…") expires after 5 s without events; day separators; reactions;
replies with a quote; attachments upload with progress before the message is sent.

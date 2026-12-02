# Data model

| Entity | Key fields | Notes |
|---|---|---|
| users | id, username, display_name, avatar | |
| conversations | id, type (`dm`/`group`/`channel`), title, last_seq, last_message_at | DM has exactly 2 members, unique pair |
| members | conversation_id, user_id, role, last_read_seq, last_delivered_seq, muted_until, joined_seq | `joined_seq`: history visible from this point (optional) |
| messages | id, conversation_id, seq, sender_id, client_id, body, kind, reply_to, thread_root, edited_at, deleted_at, updated_seq | Unique (conversation_id, seq) and (conversation_id, client_id) |
| reactions | message_id, user_id, emoji | Unique triple |
| attachments | id, uploader_id, key, mime, size, status (`pending`/`ready`/`blocked`), width, height | |
| blocks | blocker_id, blocked_id | DMs between them refused |
| devices | user_id, platform, push_token, last_seen | For push |
| user_events | id (bigserial), user_id, type, payload | Per-user stream for conversation list sync |

Unread count = `conversations.last_seq − members.last_read_seq` (minus own messages if you count
them; simplest is to advance `last_read_seq` when the user sends).

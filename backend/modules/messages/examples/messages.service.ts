import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';

export interface MessageView {
  id: string;
  conversationId: string;
  seq: string; // bigint as string
  senderId: string;
  clientId: string;
  body: string;
  createdAt: string;
}

export class MessagesService {
  constructor(private readonly pool: Pool) {}

  async send(senderId: string, input: { conversationId: string; clientId: string; body: string }): Promise<MessageView> {
    const body = input.body.trim();
    if (!body || body.length > 8000) throw new Error('MESSAGE_TOO_LONG');

    const db = await this.pool.connect();
    try {
      await db.query('BEGIN');
      const member = await db.query('SELECT 1 FROM members WHERE conversation_id = $1 AND user_id = $2', [input.conversationId, senderId]);
      if (!member.rowCount) throw new Error('NOT_A_MEMBER');

      // Resend of a message we already stored: return it, do not take a new seq.
      const existing = await db.query(
        'SELECT * FROM messages WHERE conversation_id = $1 AND client_id = $2',
        [input.conversationId, input.clientId],
      );
      if (existing.rowCount) {
        await db.query('COMMIT');
        return view(existing.rows[0]);
      }

      const inserted = await db.query(
        `WITH next AS (
           UPDATE conversations SET last_seq = last_seq + 1, last_message_at = now()
           WHERE id = $1 RETURNING last_seq)
         INSERT INTO messages (id, conversation_id, seq, sender_id, client_id, body)
         SELECT $2, $1, next.last_seq, $3, $4, $5 FROM next
         RETURNING *`,
        [input.conversationId, randomUUID(), senderId, input.clientId, body],
      );
      const message = inserted.rows[0];

      // The sender has read their own message.
      await db.query('UPDATE members SET last_read_seq = $3 WHERE conversation_id = $1 AND user_id = $2', [input.conversationId, senderId, message.seq]);
      await db.query(
        `INSERT INTO outbox_events (id, type, payload) VALUES (gen_random_uuid(), 'message.created', $1)`,
        [{ conversationId: input.conversationId, messageId: message.id, senderId }],
      );
      await db.query('COMMIT');
      return view(message);
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  }

  async since(userId: string, conversationId: string, afterSeq: bigint, limit = 200) {
    const rows = await this.pool.query(
      `SELECT m.* FROM messages m JOIN members mb ON mb.conversation_id = m.conversation_id AND mb.user_id = $1
       WHERE m.conversation_id = $2 AND (m.seq > $3 OR m.updated_seq > $3)
       ORDER BY m.seq LIMIT $4`,
      [userId, conversationId, afterSeq.toString(), limit + 1],
    );
    return { messages: rows.rows.slice(0, limit).map(view), hasMore: rows.rows.length > limit };
  }
}

function view(row: any): MessageView {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    seq: String(row.seq),
    senderId: row.sender_id,
    clientId: row.client_id,
    body: row.deleted_at ? '' : row.body,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

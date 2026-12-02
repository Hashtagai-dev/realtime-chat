CREATE TABLE conversations (
  id               uuid PRIMARY KEY,
  type             text NOT NULL CHECK (type IN ('dm', 'group', 'channel')),
  title            text,
  dm_key           text UNIQUE,           -- "smallerUserId:largerUserId" for DMs
  last_seq         bigint NOT NULL DEFAULT 0,
  last_message_at  timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE members (
  conversation_id     uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id             uuid NOT NULL,
  role                text NOT NULL DEFAULT 'member',
  last_read_seq       bigint NOT NULL DEFAULT 0,
  last_delivered_seq  bigint NOT NULL DEFAULT 0,
  muted_until         timestamptz,
  joined_at           timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id)
);
CREATE INDEX members_user_idx ON members (user_id);

CREATE TABLE messages (
  id               uuid PRIMARY KEY,
  conversation_id  uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  seq              bigint NOT NULL,
  sender_id        uuid NOT NULL,
  client_id        text NOT NULL,
  kind             text NOT NULL DEFAULT 'text',
  body             text NOT NULL CHECK (length(body) <= 8000),
  reply_to         uuid,
  thread_root      uuid,
  attachments      uuid[] NOT NULL DEFAULT '{}',
  edited_at        timestamptz,
  deleted_at       timestamptz,
  updated_seq      bigint,
  created_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (conversation_id, seq),
  UNIQUE (conversation_id, client_id)
);

CREATE TABLE reactions (
  message_id  uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL,
  emoji       text NOT NULL,
  PRIMARY KEY (message_id, user_id, emoji)
);

CREATE TABLE user_events (
  id       bigserial PRIMARY KEY,
  user_id  uuid NOT NULL,
  type     text NOT NULL,
  payload  jsonb NOT NULL,
  at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX user_events_idx ON user_events (user_id, id);

CREATE TABLE outbox_events (
  id            uuid PRIMARY KEY,
  type          text NOT NULL,
  payload       jsonb NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  published_at  timestamptz
);
CREATE INDEX outbox_pending_idx ON outbox_events (created_at) WHERE published_at IS NULL;

-- Large deployments: partition messages by conversation hash or by month.

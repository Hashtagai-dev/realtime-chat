# References
Patterns only; no code copied. Check each licence before reusing anything.

| Project | What to learn from it |
|---|---|
| [RocketChat/Rocket.Chat](https://github.com/RocketChat/Rocket.Chat) | Full team chat: rooms, threads, read receipts, federation, apps |
| [mattermost/mattermost](https://github.com/mattermost/mattermost) | Go server + React web; channels, WebSocket events, clustering, plugins |
| [zulip/zulip](https://github.com/zulip/zulip) | Topics/threads, unread tracking, event queue with resync semantics |
| [matrix-org/synapse](https://github.com/matrix-org/synapse) | Matrix protocol server; sync API with tokens, federation, E2E (Olm/Megolm) |
| [socketio/socket.io](https://github.com/socketio/socket.io) | Rooms, acknowledgements, reconnection; Redis adapter for multiple nodes |

Further reading: Discord engineering blog posts on storing and fanning out messages at scale,
and the Matrix client-server spec (`/sync` with `since` tokens).

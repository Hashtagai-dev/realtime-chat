# infra/
| Process | Role |
|---|---|
| gateway | WebSocket nodes; scale on connections (~10–50k per node depending on memory) |
| api | HTTP: history, conversations, uploads |
| workers | Push notifications, link previews (isolated network), attachment scanning, search indexing |
| PostgreSQL | Messages and membership; partition `messages` when it grows |
| Redis | Pub/sub fan-out, presence, rate limits (use Redis Cluster or separate instances for pub/sub vs data at scale) |
| Object storage | Attachments (private, signed URLs) |

Load balancer: WebSocket support, idle timeout > heartbeat interval, graceful drain on deploys
(send `reconnect` hint, stop accepting, wait).
Metrics: connected sockets, messages/s, ack latency p95, fan-out latency, reconnect rate, push failures.

# Structure (NestJS reference)
```
src/
├── shared/        redis.ts, db.ts, rate-limit.ts, outbox.ts
├── modules/
│   ├── gateway/        WebSocket gateway, auth on connect, room management
│   ├── conversations/
│   ├── messages/       send, edit, delete, history, sync
│   ├── receipts/
│   ├── presence/
│   ├── attachments/
│   └── notifications/  push workers
└── main.ts            gateway and API can run as separate processes from the same code
```

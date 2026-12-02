---
name: chat-load-test
description: Write a load test for the chat gateway that measures connections, send-to-receive latency and message loss under reconnects.
---

# Chat load test
1. Use k6 (WebSocket module) or Artillery with Socket.IO engine.
2. Scenario: N users in M conversations; each sends at a set rate; some disconnect and reconnect randomly.
3. Every message carries its send timestamp and `clientId`; receivers record latency and seen ids.
4. Assert: no lost messages (every `clientId` seen by every member after sync), no duplicates, p95 latency target.
5. Run against at least two gateway nodes behind the load balancer.

import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';

import type { MessagesService } from '../../messages/examples/messages.service.js';
import type { PresenceService } from '../../presence/examples/presence.service.js';

interface Deps {
  verifyWsToken(token: string): Promise<{ userId: string } | undefined>;
  isMember(conversationId: string, userId: string): Promise<boolean>;
  allow(key: string, perSecond: number): Promise<boolean>; // token bucket in Redis
}

// Run with the Redis adapter: io.adapter(createAdapter(pubClient, subClient)).
@WebSocketGateway({ cors: { origin: process.env.WEB_ORIGIN }, transports: ['websocket'], maxHttpBufferSize: 64_000 })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;

  constructor(
    private readonly deps: Deps,
    private readonly messages: MessagesService,
    private readonly presence: PresenceService,
  ) {}

  async handleConnection(socket: Socket) {
    const session = await this.deps.verifyWsToken(String(socket.handshake.auth?.token ?? ''));
    if (!session) return socket.disconnect(true);
    socket.data.userId = session.userId;
    await socket.join(`user:${session.userId}`);
    await this.presence.connected(session.userId, socket.id);
  }

  async handleDisconnect(socket: Socket) {
    if (socket.data.userId) await this.presence.disconnected(socket.data.userId, socket.id);
  }

  @SubscribeMessage('conversation.open')
  async open(@ConnectedSocket() socket: Socket, @MessageBody() data: { id: string }) {
    if (!(await this.deps.isMember(data.id, socket.data.userId))) return { error: 'NOT_A_MEMBER' };
    await socket.join(`conv:${data.id}`);
    return { ok: true };
  }

  @SubscribeMessage('message.send')
  async send(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { conversationId: string; clientId: string; body: string },
  ) {
    const userId: string = socket.data.userId;
    if (!(await this.deps.allow(`send:${userId}`, 5))) return { error: 'RATE_LIMITED' };

    const message = await this.messages.send(userId, data); // membership checked inside
    // Everyone with the conversation open, on any node, through the Redis adapter.
    this.server.to(`conv:${data.conversationId}`).emit('message.created', message);
    return { clientId: data.clientId, id: message.id, seq: message.seq, createdAt: message.createdAt };
  }

  @SubscribeMessage('typing')
  async typing(@ConnectedSocket() socket: Socket, @MessageBody() data: { conversationId: string }) {
    if (!(await this.deps.allow(`typing:${socket.data.userId}`, 1))) return;
    socket.to(`conv:${data.conversationId}`).emit('typing', { conversationId: data.conversationId, userId: socket.data.userId });
  }
}

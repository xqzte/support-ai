import { Server as SocketServer } from 'socket.io';
import { processMessage } from '../services/chat.service';
import { Conversation } from '../models/Conversation';

export function setupSocket(io: SocketServer): void {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on('join', ({ botId, sessionId }: { botId: string; sessionId: string }) => {
      const room = `${botId}:${sessionId}`;
      socket.join(room);
      console.log(`Socket ${socket.id} joined room ${room}`);
    });

    socket.on(
      'chat:message',
      async ({ botId, sessionId, message }: { botId: string; sessionId: string; message: string }) => {
        const room = `${botId}:${sessionId}`;

        socket.to(room).emit('chat:typing', { typing: true });
        socket.emit('chat:typing', { typing: false });

        try {
          await processMessage(botId, sessionId, message, (chunk) => {
            socket.emit('chat:chunk', { chunk });
          });

          socket.emit('chat:done', { success: true });
        } catch (err) {
          console.error('Chat error:', err);
          socket.emit('chat:error', { message: 'Failed to process message' });
        }
      }
    );

    socket.on(
      'chat:resolve',
      async ({ botId, sessionId }: { botId: string; sessionId: string }) => {
        try {
          await Conversation.findOneAndUpdate({ botId, sessionId }, { resolved: true });
          socket.emit('chat:resolved', { success: true });
        } catch (err) {
          console.error('Resolve error:', err);
        }
      }
    );

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
}

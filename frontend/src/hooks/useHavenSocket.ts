'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface HavenMessagePayload {
  id: string;
  pairId: string;
  senderId: string;
  content: string;
  mediaUrls: string[];
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export function useHavenSocket(
  token: string | null,
  onMessage?: (msg: HavenMessagePayload) => void,
  onRead?: (messageId: string) => void
) {
  const socketRef = useRef<Socket | null>(null);
  const onMessageRef = useRef(onMessage);
  const onReadRef = useRef(onRead);
  onMessageRef.current = onMessage;
  onReadRef.current = onRead;

  const connect = useCallback(() => {
    if (!token || socketRef.current?.connected) return;
    const s = io(SOCKET_URL, {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = s;
    s.on('connect', () => {
      s.emit('ping');
    });
    s.on('haven:message', (data: { message: HavenMessagePayload }) => {
      onMessageRef.current?.(data.message);
    });
    s.on('haven:read', (data: { messageId: string }) => {
      onReadRef.current?.(data.messageId);
    });
  }, [token]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (token) connect();
    return () => disconnect();
  }, [token, connect, disconnect]);

  return { connect, disconnect, socket: socketRef.current };
}

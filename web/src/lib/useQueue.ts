import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { API_URL } from './api';
import type { CallPayload, Snapshot } from './types';

/** Terhubung ke server via WebSocket; state diperbarui otomatis tanpa refresh. */
export function useQueue(onCall?: (c: CallPayload) => void) {
  const [state, setState] = useState<Snapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const cb = useRef(onCall);
  cb.current = onCall;

  useEffect(() => {
    const socket = io(API_URL, { transports: ['websocket'] });
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('state', (s: Snapshot) => setState(s));
    socket.on('call', (c: CallPayload) => cb.current?.(c));
    return () => { socket.disconnect(); };
  }, []);

  return { state, connected };
}

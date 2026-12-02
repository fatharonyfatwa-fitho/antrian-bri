import type { CallPayload, CreatedTicket } from './types';

export const API_URL: string =
  import.meta.env.VITE_API_URL || `${location.protocol}//${location.hostname}:3000`;

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Terjadi kesalahan');
  return data as T;
}

export type CounterAction = 'call-next' | 'recall' | 'start' | 'finish' | 'skip';

export const api = {
  market: () => req<Record<string, unknown>>('/api/market/bbri'),
  config: () => req<{ unitName: string }>('/api/config'),
  createTicket: (serviceId: number) =>
    req<CreatedTicket>('/api/tickets', { method: 'POST', body: JSON.stringify({ serviceId }) }),
  counterAction: (counterId: number, action: CounterAction) =>
    req<{ called?: CallPayload | null }>(`/api/counters/${counterId}/${action}`, { method: 'POST' }),
};

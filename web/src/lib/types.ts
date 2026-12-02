export type TicketStatus = 'WAITING' | 'CALLING' | 'SERVING' | 'DONE' | 'SKIPPED';

export interface TicketView { id: number; code: string; status: TicketStatus }
export interface ServiceState { id: number; code: string; name: string; waiting: number; next: string[] }
export interface CounterState {
  id: number; name: string; serviceId: number; serviceName: string;
  current: TicketView | null; last: TicketView | null;
}
export interface Snapshot { date: string; services: ServiceState[]; counters: CounterState[] }
export interface CallPayload { code: string; counterId: number; counterName: string; serviceName: string }
export interface CreatedTicket {
  ticket: { id: number; code: string; serviceName: string; createdAt: string };
  waiting: number;
}

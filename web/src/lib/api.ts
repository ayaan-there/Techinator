import type { EntryType, NetworkMode } from '@techinator/shared';

const baseUrl = (import.meta.env.VITE_API_URL ?? 'http://localhost:10000').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    signal: init?.signal ?? AbortSignal.timeout(8_000),
  });
  const body = await response.json().catch(() => ({})) as { error?: string };
  if (!response.ok) throw new ApiError(body.error ?? 'The network is unavailable. Please try again.', response.status);
  return body as T;
}

export const getPlayCount = () => request<{ plays: number }>('/api/stats');
export const recordPlay = () => request<{ plays: number }>('/api/plays', { method: 'POST' });
export const getEntryStats = (entryId: string) => request<{ picks: number; stumps: number }>(`/api/entries/${encodeURIComponent(entryId)}/stats`);

export function recordResult(input: { entryId: string; entryName: string; outcome: 'win' | 'stumped'; questions: number }) {
  return request<{ ok: true }>('/api/results', { method: 'POST', body: JSON.stringify(input) });
}

export function getStumps() {
  return request<{ entries: Array<{ entryId: string; entryName: string; stumps: number }> }>('/api/leaderboard/stumps');
}

export function submitEntry(input: { name: string; type: EntryType; note: string }) {
  return request<{ ok: true; id: string }>('/api/submissions', { method: 'POST', body: JSON.stringify({ ...input, website: '' }) });
}

export interface NetworkProfile {
  id: string;
  entryId: string;
  entryName: string;
  handle: string;
  role: string;
  mode: NetworkMode;
  createdAt: string;
}

export function joinNetwork(input: {
  entryId: string;
  entryName: string;
  handle: string;
  role: string;
  mode: NetworkMode;
  consent: true;
}) {
  return request<{ id: string; deleteToken: string; message: string }>('/api/network', {
    method: 'POST',
    body: JSON.stringify({ ...input, website: '' }),
  });
}

export function listNetwork(filter: { entryId?: string; mode?: NetworkMode } = {}) {
  const query = new URLSearchParams();
  if (filter.entryId) query.set('entryId', filter.entryId);
  if (filter.mode) query.set('mode', filter.mode);
  const suffix = query.size ? `?${query.toString()}` : '';
  return request<{ profiles: NetworkProfile[] }>(`/api/network${suffix}`);
}

export function deleteNetworkProfile(deleteToken: string) {
  return request<{ ok: true }>('/api/network', { method: 'DELETE', body: JSON.stringify({ deleteToken }) });
}

import { createHash, randomUUID } from 'node:crypto';
import type { NetworkMode } from '@techinator/shared';

export interface EntryResult {
  entryId: string;
  entryName: string;
  outcome: 'win' | 'stumped';
  questions: number;
}

export interface NetworkProfileInput {
  entryId: string;
  entryName: string;
  handle: string;
  role: string;
  mode: NetworkMode;
}

export interface NetworkProfile extends NetworkProfileInput {
  id: string;
  createdAt: string;
}

export interface SubmissionInput {
  name: string;
  type: string;
  note: string;
}

export interface TechinatorStore {
  incrementPlays(): Promise<number>;
  getPlays(): Promise<number>;
  recordResult(result: EntryResult): Promise<void>;
  getEntryStats(entryId: string): Promise<{ picks: number; stumps: number }>;
  getStumps(limit: number): Promise<Array<{ entryId: string; entryName: string; stumps: number }>>;
  addSubmission(submission: SubmissionInput): Promise<{ id: string }>;
  addNetworkProfile(profile: NetworkProfileInput): Promise<{ id: string; deleteToken: string }>;
  listNetworkProfiles(filter: { entryId?: string | undefined; mode?: NetworkMode | undefined }, limit: number): Promise<NetworkProfile[]>;
  deleteNetworkProfile(deleteToken: string): Promise<boolean>;
}

export const hashDeleteToken = (token: string) => createHash('sha256').update(token).digest('hex');

export class MemoryStore implements TechinatorStore {
  private plays = 0;
  private readonly stats = new Map<string, { entryName: string; picks: number; stumps: number }>();
  private readonly profiles = new Map<string, NetworkProfile & { deletionHash: string }>();

  async incrementPlays() {
    this.plays += 1;
    return this.plays;
  }

  async getPlays() {
    return this.plays;
  }

  async recordResult(result: EntryResult) {
    const current = this.stats.get(result.entryId) ?? { entryName: result.entryName, picks: 0, stumps: 0 };
    current.entryName = result.entryName;
    current.picks += 1;
    if (result.outcome === 'stumped') current.stumps += 1;
    this.stats.set(result.entryId, current);
  }

  async getEntryStats(entryId: string) {
    const current = this.stats.get(entryId);
    return { picks: current?.picks ?? 0, stumps: current?.stumps ?? 0 };
  }

  async getStumps(limit: number) {
    return [...this.stats.entries()]
      .filter(([, value]) => value.stumps > 0)
      .sort((a, b) => b[1].stumps - a[1].stumps || a[1].entryName.localeCompare(b[1].entryName))
      .slice(0, limit)
      .map(([entryId, value]) => ({ entryId, entryName: value.entryName, stumps: value.stumps }));
  }

  async addSubmission(_submission: SubmissionInput) {
    return { id: randomUUID() };
  }

  async addNetworkProfile(profile: NetworkProfileInput) {
    const id = randomUUID();
    const deleteToken = randomUUID();
    this.profiles.set(id, {
      ...profile,
      id,
      createdAt: new Date().toISOString(),
      deletionHash: hashDeleteToken(deleteToken),
    });
    return { id, deleteToken };
  }

  async listNetworkProfiles(filter: { entryId?: string | undefined; mode?: NetworkMode | undefined }, limit: number) {
    return [...this.profiles.values()]
      .filter((profile) => !filter.entryId || profile.entryId === filter.entryId)
      .filter((profile) => !filter.mode || profile.mode === filter.mode)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit)
      .map(({ deletionHash: _deletionHash, ...profile }) => profile);
  }

  async deleteNetworkProfile(deleteToken: string) {
    const deletionHash = hashDeleteToken(deleteToken);
    const match = [...this.profiles.entries()].find(([, profile]) => profile.deletionHash === deletionHash);
    if (!match) return false;
    this.profiles.delete(match[0]);
    return true;
  }
}

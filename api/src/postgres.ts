import { randomBytes, randomUUID } from 'node:crypto';
import pg from 'pg';
import type { NetworkMode } from '@techinator/shared';
import {
  hashDeleteToken,
  type EntryResult,
  type NetworkProfile,
  type NetworkProfileInput,
  type SubmissionInput,
  type TechinatorStore,
} from './store.js';

const { Pool } = pg;
const number = (value: unknown) => Number(value ?? 0);

export class PostgresStore implements TechinatorStore {
  constructor(private readonly pool: pg.Pool) {}

  async incrementPlays() {
    const result = await this.pool.query(
      `INSERT INTO play_counts (id, total) VALUES (1, 1)
       ON CONFLICT (id) DO UPDATE SET total = play_counts.total + 1
       RETURNING total`,
    );
    return number(result.rows[0]?.total);
  }

  async getPlays() {
    const result = await this.pool.query('SELECT total FROM play_counts WHERE id = 1');
    return number(result.rows[0]?.total);
  }

  async recordResult(result: EntryResult) {
    await this.pool.query(
      `INSERT INTO entry_stats (entry_id, entry_name, picks, stumps, updated_at)
       VALUES ($1, $2, 1, $3, NOW())
       ON CONFLICT (entry_id) DO UPDATE SET
         entry_name = EXCLUDED.entry_name,
         picks = entry_stats.picks + 1,
         stumps = entry_stats.stumps + EXCLUDED.stumps,
         updated_at = NOW()`,
      [result.entryId, result.entryName, result.outcome === 'stumped' ? 1 : 0],
    );
  }

  async getEntryStats(entryId: string) {
    const result = await this.pool.query('SELECT picks, stumps FROM entry_stats WHERE entry_id = $1', [entryId]);
    return { picks: number(result.rows[0]?.picks), stumps: number(result.rows[0]?.stumps) };
  }

  async getStumps(limit: number) {
    const result = await this.pool.query(
      `SELECT entry_id AS "entryId", entry_name AS "entryName", stumps
       FROM entry_stats WHERE stumps > 0 ORDER BY stumps DESC, entry_name ASC LIMIT $1`,
      [limit],
    );
    return result.rows.map((row) => ({ ...row, stumps: number(row.stumps) }));
  }

  async addSubmission(submission: SubmissionInput) {
    const id = randomUUID();
    await this.pool.query(
      'INSERT INTO submissions (id, name, type, note) VALUES ($1, $2, $3, $4)',
      [id, submission.name, submission.type, submission.note],
    );
    return { id };
  }

  async addNetworkProfile(profile: NetworkProfileInput) {
    const id = randomUUID();
    const deleteToken = randomBytes(32).toString('base64url');
    await this.pool.query(
      `INSERT INTO network_profiles
       (id, entry_id, entry_name, handle, role, mode, deletion_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id, profile.entryId, profile.entryName, profile.handle, profile.role, profile.mode, hashDeleteToken(deleteToken)],
    );
    return { id, deleteToken };
  }

  async listNetworkProfiles(filter: { entryId?: string | undefined; mode?: NetworkMode | undefined }, limit: number): Promise<NetworkProfile[]> {
    const conditions: string[] = [];
    const values: Array<string | number> = [];
    if (filter.entryId) {
      values.push(filter.entryId);
      conditions.push(`entry_id = $${values.length}`);
    }
    if (filter.mode) {
      values.push(filter.mode);
      conditions.push(`mode = $${values.length}`);
    }
    values.push(limit);
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await this.pool.query(
      `SELECT id, entry_id AS "entryId", entry_name AS "entryName", handle, role, mode,
       created_at AS "createdAt" FROM network_profiles ${where}
       ORDER BY created_at DESC LIMIT $${values.length}`,
      values,
    );
    return result.rows;
  }

  async deleteNetworkProfile(deleteToken: string) {
    const result = await this.pool.query('DELETE FROM network_profiles WHERE deletion_hash = $1', [hashDeleteToken(deleteToken)]);
    return (result.rowCount ?? 0) > 0;
  }
}

export function createDefaultStore(): TechinatorStore {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for PostgreSQL storage');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
  });
  return new PostgresStore(pool);
}

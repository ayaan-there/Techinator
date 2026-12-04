import pg from 'pg';

const { Pool } = pg;

export const migrations = [
  {
    version: '001_initial',
    sql: `
      CREATE TABLE IF NOT EXISTS play_counts (
        id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
        total BIGINT NOT NULL DEFAULT 0 CHECK (total >= 0)
      );
      INSERT INTO play_counts (id, total) VALUES (1, 0) ON CONFLICT DO NOTHING;

      CREATE TABLE IF NOT EXISTS entry_stats (
        entry_id VARCHAR(80) PRIMARY KEY,
        entry_name VARCHAR(100) NOT NULL,
        picks BIGINT NOT NULL DEFAULT 0 CHECK (picks >= 0),
        stumps BIGINT NOT NULL DEFAULT 0 CHECK (stumps >= 0),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS entry_stats_stumps_idx ON entry_stats (stumps DESC, entry_name ASC);

      CREATE TABLE IF NOT EXISTS submissions (
        id UUID PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        type VARCHAR(20) NOT NULL,
        note VARCHAR(500) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS network_profiles (
        id UUID PRIMARY KEY,
        entry_id VARCHAR(80) NOT NULL,
        entry_name VARCHAR(100) NOT NULL,
        handle VARCHAR(120) NOT NULL,
        role VARCHAR(80) NOT NULL,
        mode VARCHAR(20) NOT NULL CHECK (mode IN ('open-to-work', 'hiring', 'networking')),
        consent BOOLEAN NOT NULL DEFAULT TRUE CHECK (consent = TRUE),
        deletion_hash CHAR(64) NOT NULL UNIQUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS network_profiles_entry_mode_idx ON network_profiles (entry_id, mode, created_at DESC);
    `,
  },
] as const;

export async function migrate(databaseUrl = process.env.DATABASE_URL) {
  if (!databaseUrl) throw new Error('DATABASE_URL is required to run migrations');
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
  });
  try {
    await pool.query('CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())');
    for (const migration of migrations) {
      const applied = await pool.query('SELECT 1 FROM schema_migrations WHERE version = $1', [migration.version]);
      if (applied.rowCount) continue;
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(migration.sql);
        await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [migration.version]);
        await client.query('COMMIT');
        console.log(`Applied migration ${migration.version}`);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    }
  } finally {
    await pool.end();
  }
}

if (process.argv[1]?.endsWith('migrate.js') || process.argv[1]?.endsWith('migrate.ts')) {
  migrate().catch((error: unknown) => {
    console.error('Migration failed:', error instanceof Error ? error.message : 'Unknown error');
    process.exitCode = 1;
  });
}

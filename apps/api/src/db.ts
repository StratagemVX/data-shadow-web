import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowCount: number;
}

export interface DatabaseClient {
  driver: 'pg' | 'pglite';
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<QueryResult<T>>;
  exec(sql: string): Promise<void>;
  close(): Promise<void>;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');

export async function createDatabaseClient(databaseUrl: string): Promise<DatabaseClient> {
  if (databaseUrl.startsWith('postgres://') || databaseUrl.startsWith('postgresql://')) {
    const pool = new pg.Pool({
      connectionString: databaseUrl,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
    return {
      driver: 'pg',
      async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
        const res = await pool.query(sql, params);
        return { rows: res.rows as T[], rowCount: res.rowCount ?? res.rows.length };
      },
      async exec(sql: string) {
        await pool.query(sql);
      },
      async close() {
        await pool.end();
      },
    };
  }

  let pgliteTarget: string | undefined;
  if (databaseUrl === 'memory://') {
    pgliteTarget = undefined;
  } else if (databaseUrl.startsWith('pglite://')) {
    const rawPath = databaseUrl.slice('pglite://'.length);
    const resolved = path.isAbsolute(rawPath)
      ? rawPath
      : path.resolve(REPO_ROOT, rawPath);
    await fs.mkdir(resolved, { recursive: true });
    pgliteTarget = resolved;
  } else {
    throw new Error(`Unsupported DATABASE_URL scheme: ${databaseUrl}`);
  }

  const pglite = new PGlite(pgliteTarget);
  await pglite.waitReady;

  return {
    driver: 'pglite',
    async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
      const res = await pglite.query<T>(sql, params);
      return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
    },
    async exec(sql: string) {
      await pglite.exec(sql);
    },
    async close() {
      await pglite.close();
    },
  };
}

export async function runMigrations(db: DatabaseClient): Promise<void> {
  const migrationPath = path.resolve(REPO_ROOT, 'database', 'migrations', '001_init.sql');
  const sql = await fs.readFile(migrationPath, 'utf8');
  await db.exec(sql);
}

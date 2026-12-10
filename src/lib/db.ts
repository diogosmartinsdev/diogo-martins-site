import { Pool } from "pg";

/**
 * Postgres via DATABASE_URL (Neon ou Supabase, ambos com plano gratuito).
 * Se a variável não estiver configurada, o pool fica nulo e o site
 * funciona com dados vazios — nada quebra no build nem na primeira visita.
 */
let pool: Pool | null = null;

function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: url,
      // Neon/Supabase exigem SSL; em Postgres local sem SSL isso é ignorado.
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pool;
}

let schemaPromise: Promise<void> | null = null;

export async function ensureSchema(): Promise<void> {
  const p = getPool();
  if (!p) return;
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await p.query(`
        CREATE TABLE IF NOT EXISTS projects (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          stack TEXT NOT NULL DEFAULT '',
          url TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS posts (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          content TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT 'Diário',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS messages (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          message TEXT NOT NULL,
          read BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS counters (
          id INT PRIMARY KEY,
          views BIGINT NOT NULL DEFAULT 0
        );
        INSERT INTO counters (id, views) VALUES (1, 0)
        ON CONFLICT (id) DO NOTHING;
      `);
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  await schemaPromise;
}

export function dbReady(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export async function query<T>(text: string, params?: unknown[]): Promise<T[]> {
  const p = getPool();
  if (!p) return [];
  await ensureSchema();
  const res = await p.query(text, params as never[]);
  return res.rows as T[];
}

export async function queryOne<T>(text: string, params?: unknown[]): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

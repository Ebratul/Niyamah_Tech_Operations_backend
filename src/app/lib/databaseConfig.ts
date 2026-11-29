import type { PoolConfig } from 'pg';

// How long the pool keeps an unused connection. lib/prisma.ts keeps a Vercel function awake this long after a query.
export const POOL_IDLE_MS = 5_000;

// Driver settings for a postgres:// address. Hosted PostgreSQL such as Prisma Postgres asks for TLS with
// ?sslmode=require in the address, and its certificate is signed by a public authority, so the server is verified.
// The local Docker database has no TLS.
export const postgresConfig = (address: string, connectionLimit = 1): PoolConfig => ({
  connectionString: address,
  // Vercel runs many copies of the API at once and a copy that has answered is frozen, so its own timers stop. Each
  // copy opens connections only when needed and keeps at most a couple, and the pool closes idle ones after a few
  // seconds, with lib/prisma.ts keeping the copy awake that long.
  max: connectionLimit,
  idleTimeoutMillis: POOL_IDLE_MS,
  connectionTimeoutMillis: 10_000,
});

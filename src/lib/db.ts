import { Pool } from 'pg';

let pool: Pool;

if (process.env.NODE_ENV === 'production') {
  // On Vercel (Production), create a pool with a strict connection limit
  pool = new Pool({ 
    connectionString: process.env.DATABASE_URL,
    max: 1, // Crucial for Vercel Serverless functions
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000, // 10 second timeout instead of hanging forever
  });
} else {
  // In local development, use a global variable to prevent hot-reload connection leaks
  const globalForPg = globalThis as unknown as { pgPool: Pool | undefined };
  if (!globalForPg.pgPool) {
    globalForPg.pgPool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  pool = globalForPg.pgPool;
}

export default pool;
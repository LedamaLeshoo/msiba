import { Pool } from 'pg';

let pool: Pool;

if (process.env.NODE_ENV === 'production') {
  // On Vercel, we need strict limits to prevent timeouts
  pool = new Pool({ 
    connectionString: process.env.DATABASE_URL,
    max: 1, // Crucial for Vercel Serverless functions
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 15000, // Stops waiting after 15 seconds
  });
} else {
  // In local development, use a global variable to prevent hot-reload leaks
  const globalForPg = globalThis as unknown as { pgPool: Pool | undefined };
  if (!globalForPg.pgPool) {
    globalForPg.pgPool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  pool = globalForPg.pgPool;
}

export default pool;
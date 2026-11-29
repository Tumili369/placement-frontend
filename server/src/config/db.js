import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Detect if connecting to cloud-hosted databases (Neon, Supabase, Render Postgres)
const isCloudDatabase = 
  process.env.DATABASE_URL && 
  (process.env.DATABASE_URL.includes('neon.tech') || 
   process.env.DATABASE_URL.includes('supabase.co') ||
   process.env.DATABASE_URL.includes('render.com') ||
   process.env.DATABASE_URL.includes('sslmode=require') ||
   process.env.NODE_ENV === 'production');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isCloudDatabase ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('connect', () => {
  console.log('📦 [Database]: PostgreSQL connected successfully');
});

pool.on('error', (err) => {
  console.error('❌ [Database Error]: Unexpected error on idle client', err);
});

// Helper query function for parameterized SQL queries
export const query = (text, params) => pool.query(text, params);

export default pool;

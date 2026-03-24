import { Pool } from 'pg';

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'hotel_db',
    user: 'postgres',
    password: 'admin',
});

export async function query(text: string, params?: any[]) {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    return result;
  } catch (error) {
    console.error('Error executing query', { text, error });
    throw error;
  }
}

export default pool;
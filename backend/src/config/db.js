import 'dotenv/config';
import mysql from 'mysql2/promise';

const requiredDatabaseConfig = ['DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missingDatabaseConfig = requiredDatabaseConfig.filter((key) => !process.env[key]);

if (missingDatabaseConfig.length > 0) {
  throw new Error(`Faltan variables de base de datos: ${missingDatabaseConfig.join(', ')}`);
}

export const pool = mysql.createPool({
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true'
    ? {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true,
      }
    : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  namedPlaceholders: true,
});

export async function checkConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.query('SELECT 1');
  } finally {
    connection.release();
  }
}

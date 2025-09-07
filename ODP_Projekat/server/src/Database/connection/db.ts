import mysql from 'mysql2/promise'

let pool: mysql.Pool | null = null

export function createPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'default_db',
      connectionLimit: 10,
      namedPlaceholders: true
    })
  }
  return pool
}

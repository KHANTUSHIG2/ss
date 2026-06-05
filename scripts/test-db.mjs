import pg from 'pg'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const envPath = resolve(__dirname, '../.env.local')
const envContent = readFileSync(envPath, 'utf-8')
const match = envContent.match(/DATABASE_URL=(.+)/)
const connectionString = match?.[1]?.trim()

if (!connectionString) {
  console.error('DATABASE_URL not found in .env.local')
  process.exit(1)
}

const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

try {
  const result = await pool.query('SELECT NOW() as now, version() as version')
  console.log('Connection successful!')
  console.log('Server time:', result.rows[0].now)
  console.log('PostgreSQL:', result.rows[0].version.split(',')[0])
} catch (err) {
  console.error('Connection failed:', err.message)
  process.exit(1)
} finally {
  await pool.end()
}

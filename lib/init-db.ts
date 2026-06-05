import { pool } from '@/lib/db'
import { defaultQuestions } from '@/lib/questions'

let initialized = false

export async function ensureSchema() {
  if (initialized) return

  await pool.query(`
    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      choices JSONB NOT NULL,
      correct_index INTEGER NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('middle', 'high')),
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)

  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM questions')
  if (rows[0].count === 0) {
    for (const q of defaultQuestions) {
      await pool.query(
        `INSERT INTO questions (id, question, choices, correct_index, level)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [q.id, q.question, JSON.stringify(q.choices), q.correctIndex, q.level]
      )
    }
  }

  initialized = true
}

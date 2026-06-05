import { NextRequest, NextResponse } from 'next/server'
import { pool } from '@/lib/db'
import { ensureSchema } from '@/lib/init-db'
import type { Question } from '@/lib/questions'

function rowToQuestion(row: {
  id: string
  question: string
  choices: string[]
  correct_index: number
  level: 'middle' | 'high'
}): Question {
  return {
    id: row.id,
    question: row.question,
    choices: row.choices,
    correctIndex: row.correct_index,
    level: row.level,
  }
}

export async function GET(request: NextRequest) {
  try {
    await ensureSchema()

    const level = request.nextUrl.searchParams.get('level')
    let result

    if (level === 'middle' || level === 'high') {
      result = await pool.query(
        'SELECT * FROM questions WHERE level = $1 ORDER BY created_at ASC',
        [level]
      )
    } else {
      result = await pool.query('SELECT * FROM questions ORDER BY created_at ASC')
    }

    return NextResponse.json(result.rows.map(rowToQuestion))
  } catch (error) {
    console.error('GET /api/questions error:', error)
    return NextResponse.json({ error: 'Failed to fetch questions' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureSchema()

    const body = await request.json()
    const { question, choices, correctIndex, level } = body

    if (!question?.trim() || !Array.isArray(choices) || choices.length !== 4) {
      return NextResponse.json({ error: 'Invalid question data' }, { status: 400 })
    }

    const id = Date.now().toString()
    const result = await pool.query(
      `INSERT INTO questions (id, question, choices, correct_index, level)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id, question, JSON.stringify(choices), correctIndex, level]
    )

    return NextResponse.json(rowToQuestion(result.rows[0]), { status: 201 })
  } catch (error) {
    console.error('POST /api/questions error:', error)
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 })
  }
}

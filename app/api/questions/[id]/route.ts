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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSchema()

    const { id } = await params
    const body = await request.json()
    const { question, choices, correctIndex, level } = body

    const result = await pool.query(
      `UPDATE questions
       SET question = $1, choices = $2, correct_index = $3, level = $4
       WHERE id = $5
       RETURNING *`,
      [question, JSON.stringify(choices), correctIndex, level, id]
    )

    if (result.rowCount === 0) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 })
    }

    return NextResponse.json(rowToQuestion(result.rows[0]))
  } catch (error) {
    console.error('PUT /api/questions/[id] error:', error)
    return NextResponse.json({ error: 'Failed to update question' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSchema()

    const { id } = await params
    const result = await pool.query('DELETE FROM questions WHERE id = $1', [id])

    if (result.rowCount === 0) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/questions/[id] error:', error)
    return NextResponse.json({ error: 'Failed to delete question' }, { status: 500 })
  }
}

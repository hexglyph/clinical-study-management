import { NextResponse } from "next/server"
import { ensureTables, query } from "@/lib/server/db"

export async function GET(_: Request, { params }: { params: { participantId: string } }) {
  try {
    await ensureTables()
    const notes = await query(
      `SELECT id, category, content, created_at, updated_at
       FROM clinical_notes
       WHERE participant_id=$1
       ORDER BY created_at DESC`,
      [params.participantId],
    )
    return NextResponse.json({ ok: true, items: notes.rows })
  } catch (error) {
    console.error("clinical notes get", error)
    return NextResponse.json({ ok: false, error: "Erro ao buscar notas clínicas" }, { status: 500 })
  }
}

export async function POST(req: Request, { params }: { params: { participantId: string } }) {
  try {
    await ensureTables()
    const body = (await req.json()) as { category?: string; content?: Record<string, unknown> }
    const id = crypto.randomUUID()
    await query(
      `INSERT INTO clinical_notes (id, participant_id, category, content)
       VALUES ($1,$2,$3,$4::jsonb)`,
      [id, params.participantId, body.category ?? null, JSON.stringify(body.content ?? {})],
    )
    return NextResponse.json({ ok: true, id })
  } catch (error) {
    console.error("clinical notes post", error)
    return NextResponse.json({ ok: false, error: "Erro ao salvar nota clínica" }, { status: 500 })
  }
}

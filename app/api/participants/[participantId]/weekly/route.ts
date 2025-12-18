import { NextResponse } from "next/server"
import { ensureTables, query } from "@/lib/server/db"
import { defaultFormTemplates } from "@/lib/form-templates"

function computeWeekNumber(startDate?: string, today: Date = new Date()) {
  if (!startDate) return 1
  const start = new Date(startDate)
  const diffMs = today.getTime() - start.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  return Math.min(12, Math.max(1, Math.floor(diffDays / 7) + 1))
}

export async function POST(
  req: Request,
  { params }: { params: { participantId: string } },
) {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ ok: false, error: "DATABASE_URL não configurada" }, { status: 500 })
    }
    await ensureTables()

    const participantId = params.participantId
    const body = (await req.json()) as { data?: Record<string, unknown>; status?: string }
    const template = defaultFormTemplates.find((t) => t.id === "TPL-WEEKLY-UNICA")
    if (!template) return NextResponse.json({ ok: false, error: "Template semanal não encontrado" }, { status: 400 })

    const participantRes = await query<{
      id: string
      protocol_id: string
      enrollment_date: string | null
    }>("SELECT id, protocol_id, enrollment_date FROM participants WHERE id=$1", [participantId])
    const participant = participantRes.rows[0]
    if (!participant) return NextResponse.json({ ok: false, error: "Participante não encontrado" }, { status: 404 })

    const todayIso = new Date().toISOString().slice(0, 10)
    const weekNumber = computeWeekNumber(participant.enrollment_date || undefined)

    // Impede duplicidade por semana
    const dupCheck = await query(
      "SELECT id FROM weekly_submissions WHERE participant_id=$1 AND week_number=$2",
      [participantId, weekNumber],
    )
    if (dupCheck.rows.length > 0) {
      return NextResponse.json({ ok: false, error: "Já existe submissão para esta semana" }, { status: 409 })
    }

    const formId = `WEEK-${participantId}-${weekNumber}`
    const status = body.status || "pendente"
    const history = [{ at: new Date().toISOString(), by: "Sistema", action: "Ficha semanal criada automaticamente" }]

    await query(
      `INSERT INTO form_entries (id, code, template_id, name, protocol_id, participant_id, visit_type, due_date, status, data, history)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb)`,
      [
        formId,
        `SEMANA-${weekNumber}`,
        template.id,
        template.name,
        participant.protocol_id,
        participant.id,
        `Semana ${weekNumber}`,
        todayIso,
        status,
        JSON.stringify(body.data || {}),
        JSON.stringify(history),
      ],
    )

    await query(
      `INSERT INTO weekly_submissions (id, participant_id, week_number, form_entry_id)
       VALUES ($1,$2,$3,$4)`,
      [`WS-${formId}`, participantId, weekNumber, formId],
    )

    return NextResponse.json({ ok: true, weekNumber, formId })
  } catch (error) {
    console.error("weekly submit error", error)
    return NextResponse.json({ ok: false, error: "Erro ao registrar ficha semanal" }, { status: 500 })
  }
}

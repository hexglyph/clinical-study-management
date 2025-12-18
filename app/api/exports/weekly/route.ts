import { NextResponse } from "next/server"
import { ensureTables, query } from "@/lib/server/db"

function toCsv(rows: any[]) {
  if (rows.length === 0) return "participant_id,week_number,data_preenchimento,data_json\n"
  const header = ["participant_id", "week_number", "data_preenchimento", "data_json"]
  const lines = rows.map((r) =>
    [
      r.participant_id,
      r.week_number,
      r.data_preenchimento ? new Date(r.data_preenchimento).toISOString().slice(0, 10) : "",
      JSON.stringify(r.data ?? {}),
    ]
      .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
      .join(","),
  )
  return [header.join(","), ...lines].join("\n")
}

export async function GET(req: Request) {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ ok: false, error: "DATABASE_URL não configurada" }, { status: 500 })
    }
    await ensureTables()
    const url = new URL(req.url)
    const format = url.searchParams.get("format") ?? "json"
    const rows = await query(`
      SELECT ws.participant_id,
             ws.week_number,
             fe.due_date AS data_preenchimento,
             fe.data
      FROM weekly_submissions ws
      JOIN form_entries fe ON fe.id = ws.form_entry_id
      ORDER BY ws.participant_id, ws.week_number
    `)
    if (format === "csv") {
      const csv = toCsv(rows.rows)
      return new NextResponse(csv, {
        status: 200,
        headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=weekly.csv" },
      })
    }
    return NextResponse.json({ ok: true, items: rows.rows })
  } catch (error) {
    console.error("export weekly error", error)
    return NextResponse.json({ ok: false, error: "Erro ao exportar dados semanais" }, { status: 500 })
  }
}

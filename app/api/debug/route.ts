import { NextResponse } from "next/server"
import { ensureTables, query } from "@/lib/server/db"

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const kind = url.searchParams.get("kind")
    const id = url.searchParams.get("id")

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ ok: false, error: "DATABASE_URL não configurada" }, { status: 500 })
    }

    await ensureTables()

    const counts = {
      protocols: Number((await query<{ count: string }>("SELECT COUNT(*)::text AS count FROM protocols")).rows[0]?.count || 0),
      participants: Number((await query<{ count: string }>("SELECT COUNT(*)::text AS count FROM participants")).rows[0]?.count || 0),
      formEntries: Number((await query<{ count: string }>("SELECT COUNT(*)::text AS count FROM form_entries")).rows[0]?.count || 0),
      visits: Number((await query<{ count: string }>("SELECT COUNT(*)::text AS count FROM visits")).rows[0]?.count || 0),
    }

    let record: unknown = null
    if (kind && id) {
      if (kind === "protocol") {
        record = (await query("SELECT * FROM protocols WHERE id=$1", [id])).rows[0] || null
      } else if (kind === "participant") {
        record = (await query("SELECT * FROM participants WHERE id=$1 OR label=$1", [id])).rows[0] || null
      } else if (kind === "form") {
        record = (await query("SELECT * FROM form_entries WHERE id=$1 OR code=$1", [id])).rows[0] || null
      } else if (kind === "visit") {
        record = (await query("SELECT * FROM visits WHERE id=$1", [id])).rows[0] || null
      }
    }

    return NextResponse.json({ ok: true, counts, record })
  } catch (error) {
    console.error("debug error", error)
    return NextResponse.json({ ok: false, error: "Falha ao consultar banco" }, { status: 500 })
  }
}

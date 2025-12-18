import { NextResponse } from "next/server"
import { ensureTables, query } from "@/lib/server/db"
import type { Protocol, Participant, FormEntry, Visit } from "@/lib/mock-db"

type Payload =
  | { kind: "protocol"; record: Protocol }
  | { kind: "participant"; record: Participant }
  | { kind: "form"; record: FormEntry }
  | { kind: "visit"; record: Visit }

export async function POST(req: Request) {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ error: "DATABASE_URL nǜo configurada" }, { status: 500 })
    }
    await ensureTables()
    const body = (await req.json()) as Payload
    if (!body || !("kind" in body) || !("record" in body)) {
      return NextResponse.json({ error: "Payload invǭlido" }, { status: 400 })
    }

    if (body.kind === "protocol") {
      const p = body.record
      await query(
        `INSERT INTO protocols (id,title,sponsor,status,start_date,end_date,pi,phase,therapeutic,target_enrollment,number_of_sites,objectives,inclusion,exclusion,updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,now())
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title,
           sponsor=EXCLUDED.sponsor,
           status=EXCLUDED.status,
           start_date=EXCLUDED.start_date,
           end_date=EXCLUDED.end_date,
           pi=EXCLUDED.pi,
           phase=EXCLUDED.phase,
           therapeutic=EXCLUDED.therapeutic,
           target_enrollment=EXCLUDED.target_enrollment,
           number_of_sites=EXCLUDED.number_of_sites,
           objectives=EXCLUDED.objectives,
           inclusion=EXCLUDED.inclusion,
           exclusion=EXCLUDED.exclusion,
           updated_at=now()`,
        [
          p.id,
          p.title,
          p.sponsor,
          p.status,
          p.startDate,
          p.endDate,
          p.pi,
          p.phase,
          p.therapeutic,
          p.targetEnrollment,
          p.numberOfSites,
          p.objectives,
          p.inclusion,
          p.exclusion,
        ],
      )
      return NextResponse.json({ ok: true })
    }

    if (body.kind === "participant") {
      const pt = body.record
      await query(
        `INSERT INTO participants (id, label, protocol_id, initials, gender, date_of_birth, ethnicity, site, enrollment_date, last_visit, status, screening, consent, notes, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14,now())
         ON CONFLICT (id) DO UPDATE SET
           label=EXCLUDED.label,
           protocol_id=EXCLUDED.protocol_id,
           initials=EXCLUDED.initials,
           gender=EXCLUDED.gender,
           date_of_birth=EXCLUDED.date_of_birth,
           ethnicity=EXCLUDED.ethnicity,
           site=EXCLUDED.site,
           enrollment_date=EXCLUDED.enrollment_date,
           last_visit=EXCLUDED.last_visit,
           status=EXCLUDED.status,
           screening=EXCLUDED.screening,
           consent=EXCLUDED.consent,
           notes=EXCLUDED.notes,
           updated_at=now()`,
        [
          pt.id,
          pt.label ?? null,
          pt.protocolId,
          pt.initials,
          pt.gender,
          pt.dateOfBirth,
          pt.ethnicity,
          pt.site,
          pt.enrollmentDate,
          pt.lastVisit,
          pt.status,
          pt.screening ? JSON.stringify(pt.screening) : "{}",
          pt.consent ? JSON.stringify(pt.consent) : "{}",
          pt.notes ?? null,
        ],
      )
      return NextResponse.json({ ok: true })
    }

    if (body.kind === "form") {
      const f = body.record
      await query(
        `INSERT INTO form_entries (id, code, template_id, name, protocol_id, participant_id, visit_type, due_date, status, completed_by, completed_date, data, history, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,now())
         ON CONFLICT (id) DO UPDATE SET
           code=EXCLUDED.code,
           template_id=EXCLUDED.template_id,
           name=EXCLUDED.name,
           protocol_id=EXCLUDED.protocol_id,
           participant_id=EXCLUDED.participant_id,
           visit_type=EXCLUDED.visit_type,
           due_date=EXCLUDED.due_date,
           status=EXCLUDED.status,
           completed_by=EXCLUDED.completed_by,
           completed_date=EXCLUDED.completed_date,
           data=EXCLUDED.data,
           history=EXCLUDED.history,
           updated_at=now()`,
        [
          f.id,
          f.code,
          f.templateId,
          f.name,
          f.protocolId,
          f.participantId,
          f.visitType,
          f.dueDate,
          f.status,
          f.completedBy,
          f.completedDate,
          JSON.stringify(f.data || {}),
          JSON.stringify(f.history || []),
        ],
      )
      return NextResponse.json({ ok: true })
    }

    if (body.kind === "visit") {
      const v = body.record
      await query(
        `INSERT INTO visits (id, participant_id, protocol_id, visit_type, scheduled_date, status, notes, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,now())
         ON CONFLICT (id) DO UPDATE SET
           participant_id=EXCLUDED.participant_id,
           protocol_id=EXCLUDED.protocol_id,
           visit_type=EXCLUDED.visit_type,
           scheduled_date=EXCLUDED.scheduled_date,
           status=EXCLUDED.status,
           notes=EXCLUDED.notes,
           updated_at=now()`,
        [
          v.id,
          v.participantId,
          v.protocolId,
          v.visitType,
          v.scheduledDate,
          v.status,
          v.notes ?? null,
        ],
      )
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: "Tipo nǜo suportado" }, { status: 400 })
  } catch (err) {
    console.error("save error", err)
    return NextResponse.json({ error: "Erro ao salvar" }, { status: 500 })
  }
}

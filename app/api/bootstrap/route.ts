import { NextResponse } from "next/server"
import { ensureTables, query, seedIfEmpty } from "@/lib/server/db"
import type { MockDb, Protocol, Participant, FormEntry, Visit, FormTemplate } from "@/lib/mock-db"
import { defaultFormTemplates } from "@/lib/form-templates"

function dateToIso(value: unknown) {
  if (!value) return undefined
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  const str = String(value)
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/)
  return match ? match[1] : str
}

function timestampToIso(value: unknown) {
  if (!value) return ""
  if (value instanceof Date) return value.toISOString()
  return String(value)
}

export async function GET() {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ error: "DATABASE_URL nǜo configurada" }, { status: 500 })
    }
    await ensureTables()
    await seedIfEmpty()

    const protocolsRaw = (await query("SELECT * FROM protocols ORDER BY created_at DESC")).rows as any[]
    const participantsRaw = (await query("SELECT * FROM participants ORDER BY created_at DESC")).rows as any[]
    const formEntriesRaw = (await query("SELECT * FROM form_entries ORDER BY created_at DESC")).rows as any[]
    const visitsRaw = (await query("SELECT * FROM visits ORDER BY created_at DESC")).rows as any[]

    const protocols: Protocol[] = protocolsRaw.map((p) => ({
      id: p.id,
      title: p.title ?? "",
      sponsor: p.sponsor ?? "",
      status: p.status ?? "",
      startDate: dateToIso(p.start_date) ?? "",
      endDate: dateToIso(p.end_date),
      pi: p.pi ?? "",
      phase: p.phase ?? "",
      therapeutic: p.therapeutic ?? "",
      targetEnrollment: p.target_enrollment ?? undefined,
      numberOfSites: p.number_of_sites ?? undefined,
      objectives: p.objectives ?? undefined,
      inclusion: p.inclusion ?? undefined,
      exclusion: p.exclusion ?? undefined,
      createdAt: timestampToIso(p.created_at),
      updatedAt: timestampToIso(p.updated_at),
    }))

    const participants: Participant[] = participantsRaw.map((p) => ({
      id: p.id,
      label: p.label ?? undefined,
      protocolId: p.protocol_id ?? "",
      initials: p.initials ?? "",
      gender: p.gender ?? "",
      dateOfBirth: dateToIso(p.date_of_birth),
      ethnicity: p.ethnicity ?? undefined,
      site: p.site ?? "",
      enrollmentDate: dateToIso(p.enrollment_date),
      lastVisit: dateToIso(p.last_visit),
      status: p.status ?? "",
      screening: p.screening ?? {},
      consent: p.consent ?? {},
      notes: p.notes ?? undefined,
      createdAt: timestampToIso(p.created_at),
      updatedAt: timestampToIso(p.updated_at),
    }))

    const formEntries: FormEntry[] = formEntriesRaw.map((f) => ({
      id: f.id,
      code: f.code ?? "",
      templateId: f.template_id ?? "",
      name: f.name ?? "",
      protocolId: f.protocol_id ?? "",
      participantId: f.participant_id ?? "",
      visitType: f.visit_type ?? "",
      dueDate: dateToIso(f.due_date) ?? "",
      status: f.status ?? "pendente",
      completedBy: f.completed_by ?? undefined,
      completedDate: dateToIso(f.completed_date),
      data: f.data ?? {},
      history: f.history ?? [],
      createdAt: timestampToIso(f.created_at),
      updatedAt: timestampToIso(f.updated_at),
    }))

    const formTemplates: FormTemplate[] = defaultFormTemplates

    const visits: Visit[] = visitsRaw.map((v) => ({
      id: v.id,
      participantId: v.participant_id ?? "",
      protocolId: v.protocol_id ?? "",
      visitType: v.visit_type ?? "",
      scheduledDate: dateToIso(v.scheduled_date) ?? "",
      status: v.status ?? "",
      notes: v.notes ?? undefined,
      createdAt: timestampToIso(v.created_at),
      updatedAt: timestampToIso(v.updated_at),
    }))

    const payload: MockDb = {
      protocols,
      participants,
      visits,
      formTemplates,
      formEntries,
    }

    return NextResponse.json(payload)
  } catch (err) {
    console.error("bootstrap error", err)
    return NextResponse.json({ error: "Erro ao carregar dados" }, { status: 500 })
  }
}

import { Pool } from "pg"
import { randomUUID } from "crypto"

const connectionString = process.env.DATABASE_URL

export const pool =
  globalThis.__serpleno_pool__ ||
  new Pool({
    connectionString,
    max: 10,
    ssl: { rejectUnauthorized: false },
  })

if (!(globalThis as any).__serpleno_pool__) {
  ;(globalThis as any).__serpleno_pool__ = pool
}

export async function query<T = unknown>(text: string, params: any[] = []) {
  const res = await pool.query<T>(text, params)
  return res
}

export async function ensureTables() {
  // Cria tabelas mínimas para a UI se ainda não existirem
  await query(`
    CREATE TABLE IF NOT EXISTS protocols (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      sponsor TEXT,
      status TEXT,
      start_date DATE,
      end_date DATE,
      pi TEXT,
      phase TEXT,
      therapeutic TEXT,
      target_enrollment INT,
      number_of_sites INT,
      objectives TEXT,
      inclusion TEXT,
      exclusion TEXT,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now()
    );
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS participants (
      id TEXT PRIMARY KEY,
      label TEXT,
      protocol_id TEXT REFERENCES protocols(id) ON DELETE CASCADE,
      initials TEXT,
      gender TEXT,
      date_of_birth DATE,
      ethnicity TEXT,
      site TEXT,
      enrollment_date DATE,
      last_visit DATE,
      status TEXT,
      screening JSONB DEFAULT '{}'::jsonb,
      consent JSONB DEFAULT '{}'::jsonb,
      notes TEXT,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now()
    );
  `)

  await query(`ALTER TABLE participants ADD COLUMN IF NOT EXISTS label TEXT;`)

  await query(`
    CREATE TABLE IF NOT EXISTS visits (
      id TEXT PRIMARY KEY,
      participant_id TEXT REFERENCES participants(id) ON DELETE CASCADE,
      protocol_id TEXT REFERENCES protocols(id) ON DELETE CASCADE,
      visit_type TEXT,
      scheduled_date DATE,
      status TEXT,
      notes TEXT,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now()
    );
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS form_entries (
      id TEXT PRIMARY KEY,
      code TEXT,
      template_id TEXT,
      name TEXT,
      protocol_id TEXT,
      participant_id TEXT,
      visit_type TEXT,
      due_date DATE,
      status TEXT,
      completed_by TEXT,
      completed_date DATE,
      data JSONB DEFAULT '{}'::jsonb,
      history JSONB DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now()
    );
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS weekly_submissions (
      id TEXT PRIMARY KEY,
      participant_id TEXT REFERENCES participants(id) ON DELETE CASCADE,
      week_number INT,
      form_entry_id TEXT REFERENCES form_entries(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT now(),
      UNIQUE(participant_id, week_number)
    );
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS clinical_notes (
      id TEXT PRIMARY KEY,
      participant_id TEXT REFERENCES participants(id) ON DELETE CASCADE,
      category TEXT,
      content JSONB DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now()
    );
  `)
}

export async function resetAndSeedIfLegacy() {
  const existing = await query<{ id: string }>("SELECT id FROM participants LIMIT 1")
  const hasData = existing.rows.length > 0
  const id = existing.rows[0]?.id
  const looksUuid = id ? /^[0-9a-fA-F-]{8}-[0-9a-fA-F-]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(id) : false
  if (hasData && looksUuid) return

  await query("TRUNCATE form_entries, visits, participants, protocols RESTART IDENTITY CASCADE")

  const participantId = randomUUID()

  await query(
    `INSERT INTO protocols (id, title, sponsor, status, start_date, end_date, pi, phase, therapeutic, target_enrollment, number_of_sites, objectives, inclusion, exclusion)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
    [
      "ONCO-2024-001",
      "Estudo Oncológico Fase III",
      "Global Pharma Inc.",
      "ativo",
      "2024-01-15",
      "2026-12-31",
      "Dr. Johnson",
      "Fase III",
      "Oncologia",
      300,
      12,
      "Avaliar eficácia e segurança do tratamento.",
      "Critérios de inclusão.",
      "Critérios de exclusão.",
    ],
  )

  await query(
    `INSERT INTO participants (id, label, protocol_id, initials, gender, date_of_birth, site, enrollment_date, last_visit, status, screening, consent)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb)`,
    [
      participantId,
      "P-001",
      "ONCO-2024-001",
      "JD",
      "Masculino",
      "1970-05-20",
      "Hospital Memorial",
      "2024-01-20",
      "2024-11-15",
      "ativo",
      JSON.stringify({ date: "2024-01-18", status: "aprovado" }),
      JSON.stringify({ date: "2024-01-19", version: "v3.0" }),
    ],
  )

  await query(
    `INSERT INTO form_entries (id, code, template_id, name, protocol_id, participant_id, visit_type, due_date, status, completed_by, completed_date, data, history)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb)`,
    [
      "FE-001",
      "V1-BASELINE",
      "TPL-001",
      "Formulário de Demografia",
      "ONCO-2024-001",
      participantId,
      "Basal",
      "2024-01-20",
      "concluido",
      "CRA Johnson",
      "2024-01-20",
      JSON.stringify({ education: "superior" }),
      JSON.stringify([{ at: "2024-01-20", by: "Sistema", action: "Seed" }]),
    ],
  )
}

export async function seedIfEmpty() {
  const { rows } = await query<{ count: string }>("SELECT COUNT(*)::text AS count FROM protocols")
  const count = rows[0]?.count ? Number(rows[0].count) : 0
  if (count > 0) return

  await query(
    `INSERT INTO protocols (id, title, sponsor, status, start_date, end_date, pi, phase, therapeutic, target_enrollment, number_of_sites, objectives, inclusion, exclusion)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
     ON CONFLICT (id) DO NOTHING`,
    [
      "ONCO-2024-001",
      "Estudo Oncológico Fase III",
      "Global Pharma Inc.",
      "ativo",
      "2024-01-15",
      "2026-12-31",
      "Dr. Johnson",
      "Fase III",
      "Oncologia",
      300,
      12,
      "Avaliar eficácia e segurança do tratamento.",
      "Critérios de inclusão.",
      "Critérios de exclusão.",
    ],
  )

  await query(
    `INSERT INTO participants (id, protocol_id, initials, gender, date_of_birth, site, enrollment_date, last_visit, status, screening, consent)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb)
     ON CONFLICT (id) DO NOTHING`,
    [
      "P-001",
      "ONCO-2024-001",
      "JD",
      "Masculino",
      "1970-05-20",
      "Hospital Memorial",
      "2024-01-20",
      "2024-11-15",
      "ativo",
      JSON.stringify({ date: "2024-01-18", status: "aprovado" }),
      JSON.stringify({ date: "2024-01-19", version: "v3.0" }),
    ],
  )

  await query(
    `INSERT INTO form_entries (id, code, template_id, name, protocol_id, participant_id, visit_type, due_date, status, completed_by, completed_date, data, history)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb)
     ON CONFLICT (id) DO NOTHING`,
    [
      "FE-001",
      "V1-BASELINE",
      "TPL-001",
      "Formulário de Demografia",
      "ONCO-2024-001",
      "P-001",
      "Basal",
      "2024-01-20",
      "concluido",
      "CRA Johnson",
      "2024-01-20",
      JSON.stringify({ education: "superior" }),
      JSON.stringify([{ at: "2024-01-20", by: "Sistema", action: "Seed" }]),
    ],
  )
}

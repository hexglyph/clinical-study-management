-- Seed mínimo para a aplicação HEX
-- Pressupondo que as tabelas já existem (protocols, participants, form_entries)

BEGIN;

-- Protocolos
INSERT INTO protocols (
  id, title, sponsor, status, start_date, end_date, pi, phase, therapeutic,
  target_enrollment, number_of_sites, objectives, inclusion, exclusion, created_at, updated_at
) VALUES
  ('ONCO-2024-001', 'Estudo Oncológico Fase III', 'Global Pharma Inc.', 'ativo',
   '2024-01-15', '2026-12-31', 'Dr. Johnson', 'Fase III', 'Oncologia',
   300, 12, 'Avaliar eficácia e segurança do tratamento.', 'Critérios de inclusão .',
   'Critérios de exclusão .', now(), now())
ON CONFLICT (id) DO NOTHING;

-- Participantes
INSERT INTO participants (
  id, protocol_id, initials, gender, date_of_birth, ethnicity, site,
  enrollment_date, last_visit, status, screening, consent, notes, created_at, updated_at
) VALUES
  ('P-001', 'ONCO-2024-001', 'JD', 'Masculino', '1970-05-20', NULL, 'Hospital Memorial',
   '2024-01-20', '2024-11-15', 'ativo',
   '{"date":"2024-01-18","status":"aprovado"}',
   '{"date":"2024-01-19","version":"v3.0"}',
   NULL, now(), now())
ON CONFLICT (id) DO NOTHING;

-- Formulário de Demografia (exemplo)
INSERT INTO form_entries (
  id, code, template_id, name, protocol_id, participant_id, visit_type, due_date,
  status, completed_by, completed_date, data, history, created_at, updated_at
) VALUES
  ('FE-001', 'V1-BASELINE', 'TPL-001', 'Formulário de Demografia',
   'ONCO-2024-001', 'P-001', 'Basal', '2024-01-20',
   'concluido', 'CRA Johnson', '2024-01-20',
   '{"education":"superior"}',
   '[{"at":"2024-01-20","by":"Sistema","action":"Seed"}]',
   now(), now())
ON CONFLICT (id) DO NOTHING;

COMMIT;

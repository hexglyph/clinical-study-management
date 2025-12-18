export type ProtocolStatus = "ativo" | "recrutando" | "pausado" | "encerrado"

export type Protocol = {
  id: string
  title: string
  sponsor: string
  status: ProtocolStatus
  startDate: string // ISO (YYYY-MM-DD)
  endDate?: string // ISO (YYYY-MM-DD)
  pi: string
  phase?: string
  therapeutic?: string
  targetEnrollment?: number
  numberOfSites?: number
  objectives?: string
  inclusion?: string
  exclusion?: string
  createdAt: string
  updatedAt: string
}

export type ParticipantStatus = "triagem" | "ativo" | "completo" | "inativo"
export type ScreeningStatus = "pendente" | "aprovado" | "rejeitado"

export type Participant = {
  id: string
  label?: string
  protocolId: string
  initials: string
  gender: "Masculino" | "Feminino" | "Outro" | ""
  dateOfBirth?: string // ISO
  ethnicity?: string
  site: string
  enrollmentDate?: string // ISO
  lastVisit?: string // ISO
  status: ParticipantStatus
  screening?: {
    date?: string // ISO
    status?: ScreeningStatus
  }
  consent?: {
    date?: string // ISO
    version?: string
  }
  notes?: string
  createdAt: string
  updatedAt: string
}

export type VisitStatus = "agendada" | "concluida" | "cancelada"

export type Visit = {
  id: string
  participantId: string
  protocolId: string
  visitType: string
  scheduledDate: string // ISO
  status: VisitStatus
  notes?: string
  createdAt: string
  updatedAt: string
}

export type FormStatus = "pendente" | "em-andamento" | "concluido"

export type FormFieldKind = "text" | "number" | "textarea" | "select" | "checkbox" | "date"

export type FormTemplateField = {
  id: string
  label: string
  kind: FormFieldKind
  required?: boolean
  options?: Array<{ value: string; label: string }>
  section?: string
}

export type FormTemplate = {
  id: string
  name: string
  description: string
  fields: FormTemplateField[]
  createdAt: string
  updatedAt: string
}

export type FormHistoryEntry = {
  at: string
  by: string
  action: string
}

export type FormEntry = {
  id: string
  code: string
  templateId: string
  name: string
  protocolId: string
  participantId: string
  visitType: string
  dueDate: string // ISO
  status: FormStatus
  completedBy?: string
  completedDate?: string
  data: Record<string, unknown>
  history: FormHistoryEntry[]
  createdAt: string
  updatedAt: string
}

export type MockDb = {
  protocols: Protocol[]
  participants: Participant[]
  visits: Visit[]
  formTemplates: FormTemplate[]
  formEntries: FormEntry[]
}

const STORAGE_KEY = "serpleno_db_v1"

export function computeWeekNumber(enrollmentDateIso?: string, today: Date = new Date()) {
  if (!enrollmentDateIso) return 1
  const start = new Date(enrollmentDateIso)
  const diffMs = today.getTime() - start.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const week = Math.min(12, Math.max(1, Math.floor(diffDays / 7) + 1))
  return week
}

export function formatDateBR(value?: string) {
  if (!value) return "-"
  const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`
  return value
}

export function computeAge(dateOfBirthIso?: string) {
  if (!dateOfBirthIso) return null
  const m = dateOfBirthIso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  const year = Number(m[1])
  const month = Number(m[2]) - 1
  const day = Number(m[3])
  const today = new Date()
  let age = today.getFullYear() - year
  const thisYearBirthday = new Date(today.getFullYear(), month, day)
  if (today < thisYearBirthday) age -= 1
  return age
}

function nowIso() {
  return new Date().toISOString()
}

function seedDb(): MockDb {
  const createdAt = nowIso()
  const protocols: Protocol[] = [
    {
      id: "ONCO-2024-001",
      title: "Estudo Oncológico Fase III",
      sponsor: "Global Pharma Inc.",
      status: "ativo",
      startDate: "2024-01-15",
      endDate: "2026-12-31",
      pi: "Dr. Johnson",
      phase: "Fase III",
      therapeutic: "Oncologia",
      targetEnrollment: 300,
      numberOfSites: 12,
      objectives: "Avaliar eficácia e segurança do tratamento.",
      inclusion: "Critérios de inclusão .",
      exclusion: "Critérios de exclusão .",
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "CARDIO-2024-03",
      title: "Ensaio de Dispositivo Cardiovascular",
      sponsor: "MedTech Solutions",
      status: "recrutando",
      startDate: "2024-03-20",
      pi: "Dr. Martinez",
      phase: "Fase II",
      therapeutic: "Cardiologia",
      targetEnrollment: 120,
      numberOfSites: 8,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "NEURO-2024-05",
      title: "Estudo de Doença Neurodegenerativa",
      sponsor: "NeuroResearch Labs",
      status: "ativo",
      startDate: "2024-02-10",
      pi: "Dra. Chen",
      phase: "Fase III",
      therapeutic: "Neurologia",
      targetEnrollment: 200,
      numberOfSites: 15,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "RESP-2024-02",
      title: "Avaliação de Terapia Respiratória",
      sponsor: "BioPharma Corp",
      status: "pausado",
      startDate: "2024-01-28",
      pi: "Dra. Williams",
      phase: "Fase II",
      therapeutic: "Pneumologia",
      targetEnrollment: 90,
      numberOfSites: 5,
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const participants: Participant[] = [
    {
      id: "P-001",
      protocolId: "ONCO-2024-001",
      initials: "JD",
      dateOfBirth: "1970-05-20",
      gender: "Masculino",
      site: "Hospital Memorial",
      enrollmentDate: "2024-01-20",
      lastVisit: "2024-11-15",
      status: "ativo",
      screening: { date: "2024-01-18", status: "aprovado" },
      consent: { date: "2024-01-19", version: "v3.0" },
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "P-002",
      protocolId: "ONCO-2024-001",
      initials: "SM",
      dateOfBirth: "1962-03-10",
      gender: "Feminino",
      site: "Centro Médico da Cidade",
      enrollmentDate: "2024-01-25",
      lastVisit: "2024-11-18",
      status: "ativo",
      screening: { date: "2024-01-23", status: "aprovado" },
      consent: { date: "2024-01-24", version: "v3.0" },
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "P-003",
      protocolId: "CARDIO-2024-03",
      initials: "RM",
      dateOfBirth: "1976-09-02",
      gender: "Masculino",
      site: "Hospital Universitário",
      enrollmentDate: "2024-03-22",
      lastVisit: "2024-11-10",
      status: "triagem",
      screening: { date: "2024-11-10", status: "pendente" },
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "P-004",
      protocolId: "NEURO-2024-05",
      initials: "AL",
      dateOfBirth: "1953-06-15",
      gender: "Feminino",
      site: "Instituto de Pesquisa",
      enrollmentDate: "2024-02-15",
      lastVisit: "2024-10-30",
      status: "completo",
      screening: { date: "2024-02-10", status: "aprovado" },
      consent: { date: "2024-02-12", version: "v2.1" },
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "SC-001",
      protocolId: "ONCO-2024-001",
      initials: "KW",
      dateOfBirth: "1965-01-01",
      gender: "Feminino",
      site: "Hospital Memorial",
      status: "triagem",
      screening: { date: "2024-11-20", status: "pendente" },
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "SC-002",
      protocolId: "CARDIO-2024-03",
      initials: "TH",
      dateOfBirth: "1979-01-01",
      gender: "Masculino",
      site: "Centro Médico da Cidade",
      status: "triagem",
      screening: { date: "2024-11-22", status: "aprovado" },
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const formTemplates: FormTemplate[] = [
    {
      id: "TPL-001",
      name: "Formulário de Demografia",
      description: "Coleta de informações demográficas básicas",
      fields: [
        { id: "education", label: "Escolaridade", kind: "select", options: [
          { value: "fundamental", label: "Fundamental" },
          { value: "medio", label: "Médio" },
          { value: "superior", label: "Superior" },
          { value: "pos", label: "Pós-graduação" },
        ]},
        { id: "maritalStatus", label: "Estado civil", kind: "select", options: [
          { value: "solteiro", label: "Solteiro(a)" },
          { value: "casado", label: "Casado(a)" },
          { value: "divorciado", label: "Divorciado(a)" },
          { value: "viuvo", label: "Viúvo(a)" },
        ]},
        { id: "occupation", label: "Profissão (opcional)", kind: "text" },
      ],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "TPL-002",
      name: "Sinais Vitais",
      description: "Pressão arterial, frequência cardíaca, temperatura, etc.",
      fields: [
        { id: "systolic", label: "PA Sistólica (mmHg)", kind: "number", required: true },
        { id: "diastolic", label: "PA Diastólica (mmHg)", kind: "number", required: true },
        { id: "heartRate", label: "Frequência cardíaca (bpm)", kind: "number" },
        { id: "temperature", label: "Temperatura (°C)", kind: "number" },
      ],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "TPL-003",
      name: "Eventos Adversos",
      description: "Registrar e rastrear eventos adversos",
      fields: [
        { id: "description", label: "Descrição do evento", kind: "textarea", required: true },
        { id: "severity", label: "Gravidade", kind: "select", required: true, options: [
          { value: "leve", label: "Leve" },
          { value: "moderado", label: "Moderado" },
          { value: "grave", label: "Grave" },
        ]},
        { id: "onsetDate", label: "Data de início", kind: "date" },
      ],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "TPL-004",
      name: "Medicações Concomitantes",
      description: "Rastrear todas as medicações concomitantes",
      fields: [
        { id: "medication", label: "Medicação", kind: "text", required: true },
        { id: "dose", label: "Dose", kind: "text" },
        { id: "startDate", label: "Data de início", kind: "date" },
        { id: "ongoing", label: "Em uso atualmente", kind: "checkbox" },
      ],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "TPL-005",
      name: "Ficha de Anamnese (Inicial)",
      description: "História clínica e hábitos ",
      fields: [
        { id: "chiefComplaint", label: "Queixa principal", kind: "textarea", section: "Geral" },
        { id: "medicalHistory", label: "Histórico médico", kind: "textarea", section: "Geral" },
        { id: "allergies", label: "Alergias", kind: "textarea", section: "Geral" },
        { id: "medications", label: "Medicações em uso", kind: "textarea", section: "Geral" },
        { id: "smoker", label: "Tabagista", kind: "select", section: "Hábitos", options: [
          { value: "nao", label: "Não" },
          { value: "sim", label: "Sim" },
          { value: "ex", label: "Ex-tabagista" },
        ]},
        { id: "alcohol", label: "Consumo de álcool", kind: "select", section: "Hábitos", options: [
          { value: "nao", label: "Não" },
          { value: "social", label: "Social" },
          { value: "frequente", label: "Frequente" },
        ]},
        { id: "dentalHistory", label: "Histórico odontológico", kind: "textarea", section: "Saúde Bucal" },
      ],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "TPL-006",
      name: "Ficha de Anamnese (Retorno)",
      description: "Atualização de histórico e sintomas ",
      fields: [
        { id: "changes", label: "Mudanças desde a última consulta", kind: "textarea" },
        { id: "newMedications", label: "Novas medicações", kind: "textarea" },
        { id: "newAllergies", label: "Novas alergias", kind: "textarea" },
        { id: "symptoms", label: "Sintomas atuais", kind: "textarea" },
      ],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "TPL-A1",
      name: "Ficha A1 - Anamnese Completa",
      description: "Baseline + Semana 12 (reaplicação) com módulo bucal",
      fields: [
        { id: "data_preenchimento", label: "Data de preenchimento", kind: "date", required: true, section: "Identificação" },
        { id: "idade", label: "Idade (anos)", kind: "number", required: true, section: "Identificação" },
        { id: "sexo", label: "Sexo", kind: "select", required: true, section: "Identificação", options: [
          { value: "feminino", label: "Feminino" },
          { value: "masculino", label: "Masculino" },
        ]},
        { id: "cidade_estado", label: "Cidade / Estado", kind: "text", section: "Identificação" },
        { id: "diagnosticos", label: "Diagnósticos (checkbox)", kind: "textarea", section: "Diagnósticos médicos" },
        { id: "fome_ao_acordar", label: "Acorda com muita fome? (sim/não)", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Metabólico" },
        { id: "sonolencia_pos_refeicao", label: "Sonolência após refeição? (sim/não)", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Metabólico" },
        { id: "dificuldade_emagrecer", label: "Dificuldade para emagrecer (0-10)", kind: "number", section: "Metabólico" },
        { id: "gordura_abdominal", label: "Acúmulo de gordura abdominal (sim/não)", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Metabólico" },
        { id: "circunferencia_abdominal", label: "Circunferência abdominal (cm)", kind: "number", section: "Metabólico" },
        { id: "tentativas_emagrecimento", label: "Tentativas prévias de emagrecimento", kind: "select", options: [
          { value: "nenhuma", label: "Nenhuma" },
          { value: "1-2", label: "1-2" },
          { value: "3-5", label: "3-5" },
          { value: "5+", label: ">5" },
        ], section: "Metabólico" },
        { id: "pressao_sistolica", label: "Pressão sistólica (mmHg)", kind: "number", section: "Pressão arterial" },
        { id: "pressao_diastolica", label: "Pressão diastólica (mmHg)", kind: "number", section: "Pressão arterial" },
        { id: "usa_medicacao_pressao", label: "Usa medicação para pressão? (sim/não)", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Pressão arterial" },
        { id: "medicamentos_em_uso", label: "Medicamentos em uso (lista)", kind: "textarea", section: "Medicamentos" },
        { id: "dor_lombar", label: "Dor lombar (0-10)", kind: "number", section: "Dor" },
        { id: "dor_joelho", label: "Dor no joelho (0-10)", kind: "number", section: "Dor" },
        { id: "dias_com_dor", label: "Dias com dor na semana", kind: "select", options: [
          { value: "1", label: "1" },
          { value: "2-3", label: "2-3" },
          { value: "4-5", label: "4-5" },
          { value: "6-7", label: "6-7" },
        ], section: "Dor" },
        { id: "evacuacoes_semana", label: "Evacuações/semana (0-7)", kind: "number", section: "Intestino" },
        { id: "gases_inchaco", label: "Gases/inchaço (0-10)", kind: "number", section: "Intestino" },
        { id: "qualidade_sono", label: "Qualidade do sono (0-10)", kind: "number", section: "Sono" },
        { id: "acorda_noite", label: "Acorda durante a noite? (quantas vezes)", kind: "number", section: "Sono" },
        { id: "usa_para_dormir", label: "Usa algo para dormir? (descrever)", kind: "textarea", section: "Sono" },
        { id: "ansiedade_escala", label: "Ansiedade (0-10)", kind: "number", section: "Emoções" },
        { id: "compulsao_doces", label: "Compulsão por doces (0-10)", kind: "number", section: "Emoções" },
        { id: "tristeza_desanimo", label: "Tristeza/desânimo (0-10)", kind: "number", section: "Emoções" },
        { id: "menstrua", label: "Menstrua?", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Hormonal" },
        { id: "ciclo_regular", label: "Ciclo regular?", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Hormonal" },
        { id: "sintomas_hormonais", label: "Sintomas hormonais (texto/checkbox)", kind: "textarea", section: "Hormonal" },
        { id: "queda_cabelo", label: "Queda de cabelo (0-10)", kind: "number", section: "Pele/Cabelo" },
        { id: "unhas_fracas", label: "Unhas fracas? (sim/não)", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Pele/Cabelo" },
        { id: "pele_ressecada", label: "Pele ressecada? (sim/não)", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Pele/Cabelo" },
        { id: "carie_ativa", label: "Cárie ativa (sim/não)", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Saúde Bucal" },
        { id: "gengivite", label: "Gengivite (sim/não)", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Saúde Bucal" },
        { id: "periodontite", label: "Periodontite (sim/não)", kind: "select", options: [
          { value: "sim", label: "Sim" },
          { value: "nao", label: "Não" },
        ], section: "Saúde Bucal" },
        { id: "habitos_higiene", label: "Hábitos de higiene (texto)", kind: "textarea", section: "Saúde Bucal" },
      ],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "TPL-WEEKLY",
      name: "Ficha Semanal Única",
      description: "Semana 1 a 12 (coorte contínua) + bloco de adesão",
      fields: [
        { id: "data_preenchimento", label: "Data de preenchimento", kind: "date", required: true },
        { id: "semana", label: "Semana (auto)", kind: "number", required: true },
        { id: "peso", label: "Peso (kg, opcional)", kind: "number" },
        { id: "ansiedade_escala", label: "Ansiedade (0-10)", kind: "number" },
        { id: "compulsao_doces", label: "Compulsão por doces (0-10)", kind: "number" },
        { id: "tristeza_desanimo", label: "Tristeza/desânimo (0-10)", kind: "number" },
        { id: "evacuacoes_semana", label: "Evacuações/semana (0-7)", kind: "number" },
        { id: "gases_inchaco", label: "Gases/inchaço abdominal (0-10)", kind: "number" },
        { id: "dor_lombar", label: "Dor lombar (0-10)", kind: "number" },
        { id: "dor_joelho", label: "Dor no joelho (0-10)", kind: "number" },
        { id: "queda_cabelo", label: "Queda de cabelo (0-10)", kind: "number" },
        { id: "aderencia_geral", label: "Aderência geral às orientações", kind: "select", options: [
          { value: "maior_parte", label: "Segui na maior parte do tempo" },
          { value: "parcial", label: "Segui parcialmente" },
          { value: "nao", label: "Não consegui seguir" },
        ]},
        { id: "aderencia_alimentacao", label: "Aderência à alimentação", kind: "select", options: [
          { value: "completo", label: "Segui conforme orientado" },
          { value: "parcial", label: "Segui parcialmente" },
          { value: "nao", label: "Não consegui seguir" },
        ]},
        { id: "aderencia_suplementacao", label: "Suplementação conforme indicado", kind: "select", options: [
          { value: "completo", label: "Tomei conforme orientado" },
          { value: "parcial", label: "Tomei parcialmente" },
          { value: "nao", label: "Não tomei" },
        ]},
        { id: "aderencia_autocuidado", label: "Rotina de autocuidado", kind: "select", options: [
          { value: "completo", label: "Segui conforme orientado" },
          { value: "parcial", label: "Segui parcialmente" },
          { value: "nao", label: "Não consegui seguir" },
        ]},
        { id: "dificuldades", label: "O que dificultou nesta semana? (texto)", kind: "textarea" },
      ],
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const formEntries: FormEntry[] = [
    {
      id: "A1-P-001-BASELINE",
      code: "A1-BASELINE",
      templateId: "TPL-A1",
      name: "Ficha A1 - Anamnese Completa",
      protocolId: "ONCO-2024-001",
      participantId: "P-001",
      visitType: "Baseline",
      dueDate: "2024-01-20",
      status: "concluido",
      completedBy: "Hexglyph",
      completedDate: "2024-01-20",
      data: {
        idade: 54,
        sexo: "masculino",
        circunferencia_abdominal: 102,
        dificuldade_emagrecer: 7,
        ansiedade_escala: 5,
        compulsao_doces: 6,
        tristeza_desanimo: 3,
        evacuacoes_semana: 5,
        gases_inchaco: 4,
        qualidade_sono: 6,
        carie_ativa: "nao",
        gengivite: "nao",
      },
      history: [{ at: createdAt, by: "Sistema", action: "Formulário criado (seed)" }],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "WEEK-P-001-01",
      code: "SEMANA-1",
      templateId: "TPL-WEEKLY",
      name: "Ficha Semanal Única",
      protocolId: "ONCO-2024-001",
      participantId: "P-001",
      visitType: "Semana 1",
      dueDate: "2024-01-27",
      status: "concluido",
      completedBy: "Hexglyph",
      completedDate: "2024-01-27",
      data: {
        semana: 1,
        ansiedade_escala: 5,
        compulsao_doces: 4,
        tristeza_desanimo: 3,
        evacuacoes_semana: 5,
        gases_inchaco: 3,
        dor_lombar: 2,
        aderencia_geral: "maior_parte",
      },
      history: [{ at: createdAt, by: "Sistema", action: "Formulário criado (seed)" }],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "FE-001",
      code: "V1-BASELINE",
      templateId: "TPL-005",
      name: "Ficha de Anamnese (Inicial)",
      protocolId: "ONCO-2024-001",
      participantId: "P-001",
      visitType: "Basal",
      dueDate: "2024-01-20",
      status: "concluido",
      completedBy: "CRA Johnson",
      completedDate: "2024-01-20",
      data: {
        chiefComplaint: "Dor ao mastigar há 2 semanas.",
        smoker: "nao",
      },
      history: [{ at: createdAt, by: "Sistema", action: "Formulário criado (seed)" }],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "FE-002",
      code: "V1-BASELINE",
      templateId: "TPL-002",
      name: "Sinais Vitais",
      protocolId: "ONCO-2024-001",
      participantId: "P-001",
      visitType: "Basal",
      dueDate: "2024-01-20",
      status: "concluido",
      completedBy: "CRA Johnson",
      completedDate: "2024-01-20",
      data: { systolic: 120, diastolic: 80, heartRate: 72, temperature: 36.6 },
      history: [{ at: createdAt, by: "Sistema", action: "Formulário criado (seed)" }],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "FE-003",
      code: "V2-SEMANA4",
      templateId: "TPL-002",
      name: "Sinais Vitais",
      protocolId: "ONCO-2024-001",
      participantId: "P-001",
      visitType: "Acompanhamento (Semana 4)",
      dueDate: "2024-02-17",
      status: "concluido",
      completedBy: "CRA Johnson",
      completedDate: "2024-02-17",
      data: { systolic: 118, diastolic: 79, heartRate: 70, temperature: 36.5 },
      history: [{ at: createdAt, by: "Sistema", action: "Formulário criado (seed)" }],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "FE-004",
      code: "V3-SEMANA8",
      templateId: "TPL-003",
      name: "Eventos Adversos",
      protocolId: "ONCO-2024-001",
      participantId: "P-001",
      visitType: "Acompanhamento (Semana 8)",
      dueDate: "2024-03-16",
      status: "pendente",
      data: {},
      history: [{ at: createdAt, by: "Sistema", action: "Formulário criado (seed)" }],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "FE-005",
      code: "V1-BASELINE",
      templateId: "TPL-001",
      name: "Formulário de Demografia",
      protocolId: "CARDIO-2024-03",
      participantId: "P-003",
      visitType: "Basal",
      dueDate: "2024-03-22",
      status: "em-andamento",
      completedBy: "CRA Smith",
      data: { education: "superior", maritalStatus: "casado" },
      history: [{ at: createdAt, by: "Sistema", action: "Formulário criado (seed)" }],
      createdAt,
      updatedAt: createdAt,
    },
  ]

  return {
    protocols,
    participants,
    visits: [],
    formTemplates,
    formEntries,
  }
}

function safeParseDb(raw: string | null): MockDb | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as MockDb
    if (!parsed || typeof parsed !== "object") return null
    if (!Array.isArray(parsed.protocols)) return null
    if (!Array.isArray(parsed.participants)) return null
    if (!Array.isArray(parsed.formTemplates)) return null
    if (!Array.isArray(parsed.formEntries)) return null
    if (!Array.isArray(parsed.visits)) return null
    return parsed
  } catch {
    return null
  }
}

export function loadMockDb(): MockDb {
  if (typeof window === "undefined") return seedDb()
  const parsed = safeParseDb(window.localStorage.getItem(STORAGE_KEY))
  if (parsed) return parsed
  const seeded = seedDb()
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
  return seeded
}

export function persistMockDb(db: MockDb) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

export function resetMockDb() {
  if (typeof window === "undefined") return seedDb()
  const seeded = seedDb()
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
  return seeded
}

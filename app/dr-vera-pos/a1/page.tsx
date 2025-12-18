"use client"

import type React from "react"

import Link from "next/link"
import { Suspense, useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Activity, ArrowLeft, Save } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useMockDb } from "@/components/mock-db-provider"
import { computeWeekNumber, formatDateBR } from "@/lib/mock-db"

type Timepoint = "BASELINE" | "WEEK12"

function A1FormPageInner() {
  const searchParams = useSearchParams()
  const participantIdParam = (searchParams.get("participantId") || "P-001").toUpperCase()
  const timepoint = ((searchParams.get("timepoint") || "baseline").toUpperCase() === "WEEK12"
    ? "WEEK12"
    : "BASELINE") as Timepoint

  const { ready, db, addParticipant, addFormEntry, updateFormEntry } = useMockDb()
  const [participantId, setParticipantId] = useState(participantIdParam)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const participant = useMemo(() => db?.participants.find((p) => p.id === participantId) ?? null, [db, participantId])

  const existingForm = useMemo(() => {
    if (!db) return null
    const id = `A1-${participantId}-${timepoint}`
    return db.formEntries.find((f) => f.id === id) ?? null
  }, [db, participantId, timepoint])

  const [formData, setFormData] = useState({
    idade: "",
    sexo: "",
    cidadeEstado: "",
    diagnosticos: "",
    fomeAoAcordar: "",
    sonolencia: "",
    dificuldadeEmagrecer: "",
    gorduraAbdominal: "",
    circunferenciaAbdominal: "",
    tentativasEmagrecimento: "",
    pressaoSistolica: "",
    pressaoDiastolica: "",
    usaMedicacaoPressao: "",
    medicamentos: "",
    dorLombar: "",
    dorJoelho: "",
    diasComDor: "",
    evacuacoesSemana: "",
    gasesInchaco: "",
    qualidadeSono: "",
    acordaNoite: "",
    usaParaDormir: "",
    ansiedade: "",
    compulsao: "",
    tristeza: "",
    menstrua: "",
    cicloRegular: "",
    sintomasHormonais: "",
    quedaCabelo: "",
    unhasFracas: "",
    peleRessecada: "",
    carieAtiva: "",
    gengivite: "",
    periodontite: "",
    habitosHigiene: "",
  })

  useEffect(() => {
    if (!ready || !db) return
    if (participant) return
    const today = new Date().toISOString().slice(0, 10)
    addParticipant({
      id: participantId,
      protocolId: db.protocols[0]?.id ?? "PROTOCOLO-DR-VERA",
      initials: participantId.slice(0, 2),
      gender: "Outro",
      site: "Centro",
      status: "ativo",
      enrollmentDate: today,
      lastVisit: today,
    })
  }, [addParticipant, db, participant, participantId, ready])

  useEffect(() => {
    if (!existingForm) return
    const d = existingForm.data
    setFormData((prev) => ({
      ...prev,
      idade: String(d.idade ?? ""),
      sexo: String(d.sexo ?? ""),
      cidadeEstado: String(d.cidade_estado ?? prev.cidadeEstado),
      diagnosticos: String(d.diagnosticos ?? ""),
      fomeAoAcordar: String(d.fome_ao_acordar ?? ""),
      sonolencia: String(d.sonolencia_pos_refeicao ?? ""),
      dificuldadeEmagrecer: String(d.dificuldade_emagrecer ?? ""),
      gorduraAbdominal: String(d.gordura_abdominal ?? ""),
      circunferenciaAbdominal: String(d.circunferencia_abdominal ?? ""),
      tentativasEmagrecimento: String(d.tentativas_emagrecimento ?? ""),
      pressaoSistolica: String(d.pressao_sistolica ?? ""),
      pressaoDiastolica: String(d.pressao_diastolica ?? ""),
      usaMedicacaoPressao: String(d.usa_medicacao_pressao ?? ""),
      medicamentos: String(d.medicamentos_em_uso ?? ""),
      dorLombar: String(d.dor_lombar ?? ""),
      dorJoelho: String(d.dor_joelho ?? ""),
      diasComDor: String(d.dias_com_dor ?? ""),
      evacuacoesSemana: String(d.evacuacoes_semana ?? ""),
      gasesInchaco: String(d.gases_inchaco ?? ""),
      qualidadeSono: String(d.qualidade_sono ?? ""),
      acordaNoite: String(d.acorda_noite ?? ""),
      usaParaDormir: String(d.usa_para_dormir ?? ""),
      ansiedade: String(d.ansiedade_escala ?? ""),
      compulsao: String(d.compulsao_doces ?? ""),
      tristeza: String(d.tristeza_desanimo ?? ""),
      menstrua: String(d.menstrua ?? ""),
      cicloRegular: String(d.ciclo_regular ?? ""),
      sintomasHormonais: String(d.sintomas_hormonais ?? ""),
      quedaCabelo: String(d.queda_cabelo ?? ""),
      unhasFracas: String(d.unhas_fracas ?? ""),
      peleRessecada: String(d.pele_ressecada ?? ""),
      carieAtiva: String(d.carie_ativa ?? ""),
      gengivite: String(d.gengivite ?? ""),
      periodontite: String(d.periodontite ?? ""),
      habitosHigiene: String(d.habitos_higiene ?? ""),
    }))
  }, [existingForm])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    const todayIso = new Date().toISOString().slice(0, 10)
    const id = `A1-${participantId}-${timepoint}`
    const payload = {
      idade: formData.idade ? Number(formData.idade) : undefined,
      sexo: formData.sexo || undefined,
      cidade_estado: formData.cidadeEstado || undefined,
      diagnosticos: formData.diagnosticos || undefined,
      fome_ao_acordar: formData.fomeAoAcordar || undefined,
      sonolencia_pos_refeicao: formData.sonolencia || undefined,
      dificuldade_emagrecer: formData.dificuldadeEmagrecer ? Number(formData.dificuldadeEmagrecer) : undefined,
      gordura_abdominal: formData.gorduraAbdominal || undefined,
      circunferencia_abdominal: formData.circunferenciaAbdominal
        ? Number(formData.circunferenciaAbdominal)
        : undefined,
      tentativas_emagrecimento: formData.tentativasEmagrecimento || undefined,
      pressao_sistolica: formData.pressaoSistolica ? Number(formData.pressaoSistolica) : undefined,
      pressao_diastolica: formData.pressaoDiastolica ? Number(formData.pressaoDiastolica) : undefined,
      usa_medicacao_pressao: formData.usaMedicacaoPressao || undefined,
      medicamentos_em_uso: formData.medicamentos || undefined,
      dor_lombar: formData.dorLombar ? Number(formData.dorLombar) : undefined,
      dor_joelho: formData.dorJoelho ? Number(formData.dorJoelho) : undefined,
      dias_com_dor: formData.diasComDor || undefined,
      evacuacoes_semana: formData.evacuacoesSemana ? Number(formData.evacuacoesSemana) : undefined,
      gases_inchaco: formData.gasesInchaco ? Number(formData.gasesInchaco) : undefined,
      qualidade_sono: formData.qualidadeSono ? Number(formData.qualidadeSono) : undefined,
      acorda_noite: formData.acordaNoite ? Number(formData.acordaNoite) : undefined,
      usa_para_dormir: formData.usaParaDormir || undefined,
      ansiedade_escala: formData.ansiedade ? Number(formData.ansiedade) : undefined,
      compulsao_doces: formData.compulsao ? Number(formData.compulsao) : undefined,
      tristeza_desanimo: formData.tristeza ? Number(formData.tristeza) : undefined,
      menstrua: formData.menstrua || undefined,
      ciclo_regular: formData.cicloRegular || undefined,
      sintomas_hormonais: formData.sintomasHormonais || undefined,
      queda_cabelo: formData.quedaCabelo ? Number(formData.quedaCabelo) : undefined,
      unhas_fracas: formData.unhasFracas || undefined,
      pele_ressecada: formData.peleRessecada || undefined,
      carie_ativa: formData.carieAtiva || undefined,
      gengivite: formData.gengivite || undefined,
      periodontite: formData.periodontite || undefined,
      habitos_higiene: formData.habitosHigiene || undefined,
      data_preenchimento: todayIso,
    }

    if (existingForm) {
      updateFormEntry(existingForm.id, { data: payload, status: "concluido", completedBy: "Hexglyph" })
      setMessage("Ficha A1 atualizada .")
      setSaving(false)
      return
    }

    const res = addFormEntry({
      id,
      code: timepoint === "BASELINE" ? "A1-BASELINE" : "A1-WEEK12",
      templateId: "TPL-A1",
      name: "Ficha A1 - Anamnese Completa",
      protocolId: participant?.protocolId ?? db?.protocols[0]?.id ?? "PROTOCOLO-DR-VERA",
      participantId,
      visitType: timepoint === "BASELINE" ? "Baseline" : "Semana 12",
      dueDate: todayIso,
      status: "concluido",
      completedBy: "Hexglyph",
      completedDate: todayIso,
      data: payload,
      createdBy: "Hexglyph",
    })
    if (!res.ok) {
      setMessage(res.error)
    } else {
      setMessage("Ficha A1 salva .")
    }
    setSaving(false)
  }

  const week = computeWeekNumber(participant?.enrollmentDate)
  const headerLabel = timepoint === "BASELINE" ? "Baseline (Semana 0)" : "Reaplicação Semana 12"

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-card">
        <div className="flex h-16 items-center gap-4 px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="h-5 w-5" />
            </div>
            <span className="font-semibold text-lg">HEX</span>
          </Link>
          <div className="ml-auto flex items-center gap-4">
            <Button variant="ghost" size="sm">
              Hexglyph
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-background p-6">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex items-center gap-4">
            <Link href={`/dr-vera-pos?participantId=${encodeURIComponent(participantId)}`}>
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Ficha A1 </h1>
              <p className="mt-2 text-muted-foreground">
                Anamnese completa com módulo hormonal e saúde bucal. {headerLabel}. Semana atual: {week}.
              </p>
            </div>
            <Badge variant="outline" className="ml-auto">
              {participantId}
            </Badge>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {message ? (
              <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-sm text-primary">{message}</div>
            ) : null}

            <Card>
              <CardHeader>
                <CardTitle>Identificação</CardTitle>
                <CardDescription>Dados básicos e diagnósticos médicos</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>ID participante</Label>
                  <Input value={participantId} onChange={(e) => setParticipantId(e.target.value.toUpperCase())} />
                </div>
                <div className="space-y-2">
                  <Label>Idade</Label>
                  <Input
                    type="number"
                    value={formData.idade}
                    onChange={(e) => setFormData({ ...formData, idade: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Sexo</Label>
                  <Select value={formData.sexo} onValueChange={(v) => setFormData({ ...formData, sexo: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="feminino">Feminino</SelectItem>
                      <SelectItem value="masculino">Masculino</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Cidade / Estado</Label>
                  <Input
                    value={formData.cidadeEstado}
                    onChange={(e) => setFormData({ ...formData, cidadeEstado: e.target.value })}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Diagnósticos médicos (texto/checkbox)</Label>
                  <Textarea
                    value={formData.diagnosticos}
                    onChange={(e) => setFormData({ ...formData, diagnosticos: e.target.value })}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Metabólico e Pressão</CardTitle>
                <CardDescription>Campos principais do bloco metabólico</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Acorda com muita fome?</Label>
                  <Select value={formData.fomeAoAcordar} onValueChange={(v) => setFormData({ ...formData, fomeAoAcordar: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Sonolência após comer?</Label>
                  <Select value={formData.sonolencia} onValueChange={(v) => setFormData({ ...formData, sonolencia: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Dificuldade para emagrecer (0-10)</Label>
                  <Input
                    type="number"
                    value={formData.dificuldadeEmagrecer}
                    onChange={(e) => setFormData({ ...formData, dificuldadeEmagrecer: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Gordura abdominal?</Label>
                  <Select
                    value={formData.gorduraAbdominal}
                    onValueChange={(v) => setFormData({ ...formData, gorduraAbdominal: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Circunferência abdominal (cm)</Label>
                  <Input
                    type="number"
                    value={formData.circunferenciaAbdominal}
                    onChange={(e) => setFormData({ ...formData, circunferenciaAbdominal: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tentativas prévias de emagrecimento</Label>
                  <Select
                    value={formData.tentativasEmagrecimento}
                    onValueChange={(v) => setFormData({ ...formData, tentativasEmagrecimento: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nenhuma">Nenhuma</SelectItem>
                      <SelectItem value="1-2">1-2</SelectItem>
                      <SelectItem value="3-5">3-5</SelectItem>
                      <SelectItem value="5+">Mais de 5</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Pressão sistólica (mmHg)</Label>
                  <Input
                    type="number"
                    value={formData.pressaoSistolica}
                    onChange={(e) => setFormData({ ...formData, pressaoSistolica: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Pressão diastólica (mmHg)</Label>
                  <Input
                    type="number"
                    value={formData.pressaoDiastolica}
                    onChange={(e) => setFormData({ ...formData, pressaoDiastolica: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Usa medicação para pressão?</Label>
                  <Select
                    value={formData.usaMedicacaoPressao}
                    onValueChange={(v) => setFormData({ ...formData, usaMedicacaoPressao: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Medicamentos em uso</Label>
                  <Textarea
                    value={formData.medicamentos}
                    onChange={(e) => setFormData({ ...formData, medicamentos: e.target.value })}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Dor e Intestino</CardTitle>
                <CardDescription>Escalas resumidas para dor e microbiota</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Dor lombar (0-10)</Label>
                  <Input
                    type="number"
                    value={formData.dorLombar}
                    onChange={(e) => setFormData({ ...formData, dorLombar: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Dor no joelho (0-10)</Label>
                  <Input
                    type="number"
                    value={formData.dorJoelho}
                    onChange={(e) => setFormData({ ...formData, dorJoelho: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Dias com dor na semana</Label>
                  <Select value={formData.diasComDor} onValueChange={(v) => setFormData({ ...formData, diasComDor: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1</SelectItem>
                      <SelectItem value="2-3">2-3</SelectItem>
                      <SelectItem value="4-5">4-5</SelectItem>
                      <SelectItem value="6-7">6-7</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Evacuações/semana (0-7)</Label>
                  <Input
                    type="number"
                    value={formData.evacuacoesSemana}
                    onChange={(e) => setFormData({ ...formData, evacuacoesSemana: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Gases / inchaço (0-10)</Label>
                  <Input
                    type="number"
                    value={formData.gasesInchaco}
                    onChange={(e) => setFormData({ ...formData, gasesInchaco: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sono e Emoções</CardTitle>
                <CardDescription>Escalas semanais</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Qualidade do sono (0-10)</Label>
                  <Input
                    type="number"
                    value={formData.qualidadeSono}
                    onChange={(e) => setFormData({ ...formData, qualidadeSono: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Acorda durante a noite? (vezes)</Label>
                  <Input
                    type="number"
                    value={formData.acordaNoite}
                    onChange={(e) => setFormData({ ...formData, acordaNoite: e.target.value })}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Usa algo para dormir?</Label>
                  <Input
                    value={formData.usaParaDormir}
                    onChange={(e) => setFormData({ ...formData, usaParaDormir: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Ansiedade (0-10)</Label>
                  <Input
                    type="number"
                    value={formData.ansiedade}
                    onChange={(e) => setFormData({ ...formData, ansiedade: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Compulsão por doces (0-10)</Label>
                  <Input
                    type="number"
                    value={formData.compulsao}
                    onChange={(e) => setFormData({ ...formData, compulsao: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tristeza / desânimo (0-10)</Label>
                  <Input
                    type="number"
                    value={formData.tristeza}
                    onChange={(e) => setFormData({ ...formData, tristeza: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Módulo Hormonal</CardTitle>
                <CardDescription>Checklist de sintomas e uso hormonal</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Menstrua?</Label>
                  <Select value={formData.menstrua} onValueChange={(v) => setFormData({ ...formData, menstrua: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Ciclo regular?</Label>
                  <Select
                    value={formData.cicloRegular}
                    onValueChange={(v) => setFormData({ ...formData, cicloRegular: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Sintomas hormonais / uso (texto)</Label>
                  <Textarea
                    rows={3}
                    value={formData.sintomasHormonais}
                    onChange={(e) => setFormData({ ...formData, sintomasHormonais: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Queda de cabelo (0-10)</Label>
                  <Input
                    type="number"
                    value={formData.quedaCabelo}
                    onChange={(e) => setFormData({ ...formData, quedaCabelo: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Unhas fracas?</Label>
                  <Select value={formData.unhasFracas} onValueChange={(v) => setFormData({ ...formData, unhasFracas: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Pele ressecada?</Label>
                  <Select
                    value={formData.peleRessecada}
                    onValueChange={(v) => setFormData({ ...formData, peleRessecada: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Saúde Bucal / Microbiota Oral</CardTitle>
                <CardDescription>Bloco obrigatório do módulo bucal</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Cárie ativa?</Label>
                  <Select value={formData.carieAtiva} onValueChange={(v) => setFormData({ ...formData, carieAtiva: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Gengivite?</Label>
                  <Select value={formData.gengivite} onValueChange={(v) => setFormData({ ...formData, gengivite: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Periodontite?</Label>
                  <Select
                    value={formData.periodontite}
                    onValueChange={(v) => setFormData({ ...formData, periodontite: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Hábitos de higiene</Label>
                  <Textarea
                    value={formData.habitosHigiene}
                    onChange={(e) => setFormData({ ...formData, habitosHigiene: e.target.value })}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Link href={`/dr-vera-pos?participantId=${encodeURIComponent(participantId)}`}>
                <Button type="button" variant="outline" className="bg-transparent">
                  Cancelar
                </Button>
              </Link>
              <Button type="submit" disabled={saving} className="gap-2">
                <Save className="h-4 w-4" />
                {saving ? "Salvando..." : "Salvar ficha A1 "}
              </Button>
            </div>
          </form>

          <p className="text-xs text-muted-foreground">
            Salva em memória local (localStorage) e aparece na listagem de Coleta de Dados. Data: {formatDateBR(new Date().toISOString().slice(0, 10))}
          </p>
        </div>
      </main>
    </div>
  )
}

export default function A1FormPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Carregando ficha A1...</div>}>
      <A1FormPageInner />
    </Suspense>
  )
}

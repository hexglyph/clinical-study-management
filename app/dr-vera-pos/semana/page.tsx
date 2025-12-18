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

function WeeklyFormPageInner() {
  const searchParams = useSearchParams()
  const participantIdParam = (searchParams.get("participantId") || "P-001").toUpperCase()

  const { ready, db, addParticipant, addFormEntry, updateFormEntry } = useMockDb()
  const [participantId, setParticipantId] = useState(participantIdParam)
  const [message, setMessage] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const participant = useMemo(() => db?.participants.find((p) => p.id === participantId) ?? null, [db, participantId])
  const week = computeWeekNumber(participant?.enrollmentDate)
  const formId = `WEEK-${participantId}-${String(week).padStart(2, "0")}`
  const existingForm = useMemo(() => db?.formEntries.find((f) => f.id === formId) ?? null, [db, formId])

  const [formData, setFormData] = useState({
    peso: "",
    ansiedade: "",
    compulsao: "",
    tristeza: "",
    evacuacoesSemana: "",
    gasesInchaco: "",
    dorLombar: "",
    dorJoelho: "",
    quedaCabelo: "",
    aderenciaGeral: "",
    aderenciaAlimentacao: "",
    aderenciaSuplementacao: "",
    aderenciaAutocuidado: "",
    dificuldades: "",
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
    setFormData({
      peso: String(d.peso ?? ""),
      ansiedade: String(d.ansiedade_escala ?? ""),
      compulsao: String(d.compulsao_doces ?? ""),
      tristeza: String(d.tristeza_desanimo ?? ""),
      evacuacoesSemana: String(d.evacuacoes_semana ?? ""),
      gasesInchaco: String(d.gases_inchaco ?? ""),
      dorLombar: String(d.dor_lombar ?? ""),
      dorJoelho: String(d.dor_joelho ?? ""),
      quedaCabelo: String(d.queda_cabelo ?? ""),
      aderenciaGeral: String(d.aderencia_geral ?? ""),
      aderenciaAlimentacao: String(d.aderencia_alimentacao ?? ""),
      aderenciaSuplementacao: String(d.aderencia_suplementacao ?? ""),
      aderenciaAutocuidado: String(d.aderencia_autocuidado ?? ""),
      dificuldades: String(d.dificuldades ?? ""),
    })
  }, [existingForm])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    const todayIso = new Date().toISOString().slice(0, 10)
    const payload = {
      semana: week,
      data_preenchimento: todayIso,
      peso: formData.peso ? Number(formData.peso) : undefined,
      ansiedade_escala: formData.ansiedade ? Number(formData.ansiedade) : undefined,
      compulsao_doces: formData.compulsao ? Number(formData.compulsao) : undefined,
      tristeza_desanimo: formData.tristeza ? Number(formData.tristeza) : undefined,
      evacuacoes_semana: formData.evacuacoesSemana ? Number(formData.evacuacoesSemana) : undefined,
      gases_inchaco: formData.gasesInchaco ? Number(formData.gasesInchaco) : undefined,
      dor_lombar: formData.dorLombar ? Number(formData.dorLombar) : undefined,
      dor_joelho: formData.dorJoelho ? Number(formData.dorJoelho) : undefined,
      queda_cabelo: formData.quedaCabelo ? Number(formData.quedaCabelo) : undefined,
      aderencia_geral: formData.aderenciaGeral || undefined,
      aderencia_alimentacao: formData.aderenciaAlimentacao || undefined,
      aderencia_suplementacao: formData.aderenciaSuplementacao || undefined,
      aderencia_autocuidado: formData.aderenciaAutocuidado || undefined,
      dificuldades: formData.dificuldades || undefined,
    }

    if (existingForm) {
      updateFormEntry(existingForm.id, { data: payload, status: "concluido", completedBy: "Hexglyph" })
      setMessage("Ficha semanal atualizada .")
      setSaving(false)
      return
    }

    const res = addFormEntry({
      id: formId,
      code: `SEMANA-${week}`,
      templateId: "TPL-WEEKLY",
      name: "Ficha Semanal Única",
      protocolId: participant?.protocolId ?? db?.protocols[0]?.id ?? "PROTOCOLO-DR-VERA",
      participantId,
      visitType: `Semana ${week}`,
      dueDate: todayIso,
      status: "concluido",
      completedBy: "Hexglyph",
      completedDate: todayIso,
      data: payload,
      createdBy: "Hexglyph",
    })
    setMessage(res.ok ? "Ficha semanal salva ." : res.error)
    setSaving(false)
  }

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
              <h1 className="text-3xl font-bold tracking-tight">Ficha Semanal Única </h1>
              <p className="mt-2 text-muted-foreground">
                Semana calculada automaticamente pela data de início do participante. Preencha e salve no 
              </p>
            </div>
            <Badge variant="outline" className="ml-auto">
              Semana {week}
            </Badge>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {message ? (
              <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-sm text-primary">{message}</div>
            ) : null}

            <Card>
              <CardHeader>
                <CardTitle>Identificação</CardTitle>
                <CardDescription>Semana {week} — {formatDateBR(new Date().toISOString().slice(0, 10))}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2 md:col-span-2">
                  <Label>ID do participante</Label>
                  <Input value={participantId} onChange={(e) => setParticipantId(e.target.value.toUpperCase())} />
                </div>
                <div className="space-y-2">
                  <Label>Peso (kg)</Label>
                  <Input
                    type="number"
                    value={formData.peso}
                    onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Escalas Clínicas</CardTitle>
                <CardDescription>Campos do dicionário de variáveis (ansiedade, intestino, dor, pele/cabelo)</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-3">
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
                  <Label>Queda de cabelo (0-10)</Label>
                  <Input
                    type="number"
                    value={formData.quedaCabelo}
                    onChange={(e) => setFormData({ ...formData, quedaCabelo: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Bloco de Aderência (documento POS)</CardTitle>
                <CardDescription>Registrar adesão às orientações</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Aderência geral</Label>
                  <Select
                    value={formData.aderenciaGeral}
                    onValueChange={(v) => setFormData({ ...formData, aderenciaGeral: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="maior_parte">Segui na maior parte do tempo</SelectItem>
                      <SelectItem value="parcial">Segui parcialmente</SelectItem>
                      <SelectItem value="nao">Não consegui seguir</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Aderência à alimentação</Label>
                  <Select
                    value={formData.aderenciaAlimentacao}
                    onValueChange={(v) => setFormData({ ...formData, aderenciaAlimentacao: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="completo">Segui conforme orientado</SelectItem>
                      <SelectItem value="parcial">Segui parcialmente</SelectItem>
                      <SelectItem value="nao">Não consegui seguir</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Suplementação indicada</Label>
                  <Select
                    value={formData.aderenciaSuplementacao}
                    onValueChange={(v) => setFormData({ ...formData, aderenciaSuplementacao: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="completo">Tomei conforme orientado</SelectItem>
                      <SelectItem value="parcial">Tomei parcialmente</SelectItem>
                      <SelectItem value="nao">Não tomei</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Rotina de autocuidado</Label>
                  <Select
                    value={formData.aderenciaAutocuidado}
                    onValueChange={(v) => setFormData({ ...formData, aderenciaAutocuidado: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="completo">Segui conforme orientado</SelectItem>
                      <SelectItem value="parcial">Segui parcialmente</SelectItem>
                      <SelectItem value="nao">Não consegui seguir</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>O que dificultou nesta semana?</Label>
                  <Textarea
                    value={formData.dificuldades}
                    onChange={(e) => setFormData({ ...formData, dificuldades: e.target.value })}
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
                {saving ? "Salvando..." : "Salvar ficha semanal "}
              </Button>
            </div>
          </form>

          <p className="text-xs text-muted-foreground">
            Registro salvo em memória local e listado em Coleta de Dados com o ID {formId}.
          </p>
        </div>
      </main>
    </div>
  )
}

export default function WeeklyFormPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Carregando ficha semanal...</div>}>
      <WeeklyFormPageInner />
    </Suspense>
  )
}

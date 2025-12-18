"use client"

import type React from "react"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Activity, ArrowLeft, ClipboardCheck } from "lucide-react"
import { computeWeekNumber } from "@/lib/mock-db"

export default function NewFormEntryPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { ready, db, addFormEntry } = useMockDb()
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    participantId: searchParams.get("participant") ?? "",
    protocolId: "",
    templateId: searchParams.get("template") ?? "",
    visitType: "",
    dueDate: "",
    status: "pendente",
    code: "",
    notes: "",
  })

  const selectedParticipant = useMemo(
    () => db?.participants.find((p) => p.id === formData.participantId) ?? null,
    [db, formData.participantId],
  )

  const currentWeek = useMemo(() => {
    if (!selectedParticipant) return null
    return computeWeekNumber(selectedParticipant.enrollmentDate)
  }, [selectedParticipant?.enrollmentDate])

  // Atualiza protocolo automaticamente ao selecionar participante
  useEffect(() => {
    if (selectedParticipant) {
      setFormData((prev) => ({ ...prev, protocolId: selectedParticipant.protocolId }))
    }
  }, [selectedParticipant?.id])

  const selectedTemplate = useMemo(
    () => db?.formTemplates.find((t) => t.id === formData.templateId) ?? null,
    [db, formData.templateId],
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      if (!ready || !db) {
        setError("Base de dados ainda não carregou. Tente novamente.")
        return
      }
      if (!formData.participantId) {
        setError("Selecione um participante.")
        return
      }
      if (!formData.templateId) {
        setError("Selecione um modelo de formulário.")
        return
      }
      const participant = db.participants.find((p) => p.id === formData.participantId)
      if (!participant) {
        setError("Participante não encontrado.")
        return
      }
      const protocolId = formData.protocolId || participant.protocolId
      const template = db.formTemplates.find((t) => t.id === formData.templateId)
      if (!template) {
        setError("Modelo não encontrado.")
        return
      }

      // Caso ficha semanal única: usar endpoint dedicado que calcula semana e bloqueia duplicata
      if (template.id === "TPL-WEEKLY-UNICA") {
        const res = await fetch(`/api/participants/${encodeURIComponent(participant.id)}/weekly`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: formData.status }),
        })
        const json = (await res.json()) as { ok: boolean; error?: string; formId?: string }
        if (!json.ok || !json.formId) {
          setError(json.error || "Erro ao criar ficha semanal.")
          return
        }
        router.push(`/data-collection/forms/${encodeURIComponent(json.formId)}/edit`)
        return
      }

      if (!formData.visitType) {
        setError("Informe o tipo de visita.")
        return
      }
      if (!formData.dueDate) {
        setError("Informe a data/prazo.")
        return
      }

      const code = formData.code || formData.visitType.toUpperCase().replace(/\s+/g, "-")
      const res = addFormEntry({
        code,
        templateId: template.id,
        name: template.name,
        protocolId,
        participantId: participant.id,
        visitType: formData.visitType,
        dueDate: formData.dueDate,
        status: formData.status as any,
        completedBy: undefined,
        data: {},
        createdBy: "Hexglyph",
      })
      if (!res.ok) {
        setError(res.error)
        return
      }
      router.push(`/data-collection/forms/${encodeURIComponent(res.formEntry.id)}/edit`)
    } finally {
      setSaving(false)
    }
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

      <main className="flex-1 p-6 bg-background">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/data-collection">
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Nova Entrada de Formulário</h1>
              <p className="mt-2 text-muted-foreground">Criar formulário  para coleta de dados.</p>
            </div>
          </div>

          {!ready || !db ? (
            <Card>
              <CardHeader>
                <CardTitle>Carregando...</CardTitle>
                <CardDescription>Preparando dados do banco.</CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error ? (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Vínculo</CardTitle>
                  <CardDescription>Selecione participante, protocolo e modelo</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="participantId">Participante *</Label>
                      <Select
                        value={formData.participantId}
                        onValueChange={(value) => setFormData({ ...formData, participantId: value })}
                      >
                        <SelectTrigger id="participantId">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {db.participants.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {(p.label || p.id)} — {p.initials} ({p.protocolId})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="protocolId">Protocolo</Label>
                      <Input id="protocolId" value={formData.protocolId} disabled />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="templateId">Modelo de Formulário *</Label>
                    <Select
                      value={formData.templateId}
                      onValueChange={(value) => setFormData({ ...formData, templateId: value })}
                    >
                      <SelectTrigger id="templateId">
                        <SelectValue placeholder="Selecione o modelo" />
                      </SelectTrigger>
                      <SelectContent>
                        {db.formTemplates.map((tpl) => (
                          <SelectItem key={tpl.id} value={tpl.id}>
                            {tpl.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedTemplate ? (
                      <p className="text-xs text-muted-foreground">{selectedTemplate.description}</p>
                    ) : null}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Metadados do Formulário</CardTitle>
                  <CardDescription>Prazo, tipo de visita e status</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="visitType">Tipo de visita *</Label>
                      <Input
                        id="visitType"
                        placeholder="Ex.: Basal, Semana 4, Retorno..."
                        value={
                          selectedTemplate?.id === "TPL-WEEKLY-UNICA" && currentWeek
                            ? `Semana ${currentWeek}`
                            : formData.visitType
                        }
                        disabled={selectedTemplate?.id === "TPL-WEEKLY-UNICA"}
                        onChange={(e) => setFormData({ ...formData, visitType: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dueDate">Prazo *</Label>
                      <Input
                        id="dueDate"
                        type="date"
                        value={
                          selectedTemplate?.id === "TPL-WEEKLY-UNICA"
                            ? new Date().toISOString().slice(0, 10)
                            : formData.dueDate
                        }
                        disabled={selectedTemplate?.id === "TPL-WEEKLY-UNICA"}
                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="code">Código</Label>
                      <Input
                        id="code"
                        placeholder="Ex.: V1-BASELINE"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                        <SelectTrigger id="status">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pendente">pendente</SelectItem>
                          <SelectItem value="em-andamento">em-andamento</SelectItem>
                          <SelectItem value="concluido">concluído</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Observações (opcional)</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-4">
                <Link href="/data-collection">
                  <Button type="button" variant="outline" className="bg-transparent">
                    Cancelar
                  </Button>
                </Link>
                <Button type="submit" disabled={saving} className="gap-2">
                  <ClipboardCheck className="h-4 w-4" />
                  {saving ? "Criando..." : "Criar e editar"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}


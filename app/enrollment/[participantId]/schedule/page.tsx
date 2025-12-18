"use client"

import type React from "react"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Activity, ArrowLeft, ClipboardCheck } from "lucide-react"

export const dynamic = "force-dynamic"

export default function ScheduleVisitPage() {
  const router = useRouter()
  const params = useParams<{ participantId: string }>()
  const participantId = params?.participantId
  const { ready, db, addVisit, addFormEntry } = useMockDb()

  const participant = useMemo(
    () => db?.participants.find((p) => p.id === participantId) ?? null,
    [db, participantId],
  )
  const protocol = useMemo(() => {
    if (!db || !participant) return null
    return db.protocols.find((p) => p.id === participant.protocolId) ?? null
  }, [db, participant])

  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    visitType: "",
    scheduledDate: "",
    status: "agendada",
    notes: "",
    templateId: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      if (!ready || !db || !participant || !protocol) {
        setError("Dados ainda não carregaram. Tente novamente.")
        return
      }
      if (!formData.scheduledDate) {
        setError("Informe a data da visita.")
        return
      }
      if (!formData.visitType) {
        setError("Informe o tipo de visita.")
        return
      }
      const visitRes = addVisit({
        participantId: participant.id,
        protocolId: protocol.id,
        visitType: formData.visitType,
        scheduledDate: formData.scheduledDate,
        status: formData.status as any,
        notes: formData.notes || undefined,
      })
      if (!visitRes.ok) {
        setError(visitRes.error)
        return
      }
      if (formData.templateId) {
        const tpl = db.formTemplates.find((t) => t.id === formData.templateId)
        if (!tpl) {
          setError("Modelo de formulário não encontrado.")
          return
        }
        const codeFromVisit = formData.visitType.toUpperCase().replace(/\s+/g, "-")
        addFormEntry({
          code: codeFromVisit,
          templateId: tpl.id,
          name: tpl.name,
          protocolId: protocol.id,
          participantId: participant.id,
          visitType: formData.visitType,
          dueDate: formData.scheduledDate,
          status: "pendente",
          data: {},
          completedBy: undefined,
        })
      }
      router.push(`/enrollment/${encodeURIComponent(participant.id)}`)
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
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex items-center gap-4">
            <Link href={`/enrollment/${encodeURIComponent(participantId ?? "")}`}>
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Agendar Visita</h1>
              <p className="mt-2 text-muted-foreground">Crie uma visita e, opcionalmente, um formulário para a coleta.</p>
            </div>
          </div>

          {!ready || !db ? (
            <Card>
              <CardHeader>
                <CardTitle>Carregando...</CardTitle>
                <CardDescription>Lendo dados do banco.</CardDescription>
              </CardHeader>
            </Card>
          ) : !participant ? (
            <Card>
              <CardHeader>
                <CardTitle>Participante não encontrado</CardTitle>
                <CardDescription>Verifique o ID e tente novamente.</CardDescription>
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
                  <CardTitle>Dados da Visita</CardTitle>
                  <CardDescription>Informações principais</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Participante</Label>
                    <Input value={`${participant.id} / ${participant.initials}`} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="visitType">Tipo de visita *</Label>
                    <Select
                      value={formData.visitType}
                      onValueChange={(value) => setFormData({ ...formData, visitType: value })}
                    >
                      <SelectTrigger id="visitType">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Basal">Basal</SelectItem>
                        <SelectItem value="Acompanhamento Semana 4">Acompanhamento Semana 4</SelectItem>
                        <SelectItem value="Acompanhamento Semana 8">Acompanhamento Semana 8</SelectItem>
                        <SelectItem value="Retorno">Retorno</SelectItem>
                        <SelectItem value="Visita não programada">Visita não programada</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="scheduledDate">Data *</Label>
                      <Input
                        id="scheduledDate"
                        type="date"
                        value={formData.scheduledDate}
                        onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                        <SelectTrigger id="status">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="agendada">agendada</SelectItem>
                          <SelectItem value="concluida">concluída</SelectItem>
                          <SelectItem value="cancelada">cancelada</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Observações</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Formulário (opcional)</CardTitle>
                  <CardDescription>Criar um formulário junto com a visita</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="templateId">Modelo de formulário</Label>
                    <Select
                      value={formData.templateId}
                      onValueChange={(value) => setFormData({ ...formData, templateId: value })}
                    >
                      <SelectTrigger id="templateId">
                        <SelectValue placeholder="Selecionar modelo (opcional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {db?.formTemplates.map((tpl) => (
                          <SelectItem key={tpl.id} value={tpl.id}>
                            {tpl.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Um formulário pendente será criado para a data escolhida, com o modelo selecionado.
                  </p>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-4">
                <Link href={`/enrollment/${encodeURIComponent(participantId ?? "")}`}>
                  <Button type="button" variant="outline" className="bg-transparent">
                    Cancelar
                  </Button>
                </Link>
                <Button type="submit" disabled={saving} className="gap-2">
                  <ClipboardCheck className="h-4 w-4" />
                  {saving ? "Salvando..." : "Agendar"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}

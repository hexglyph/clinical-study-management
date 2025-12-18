"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { computeAge, computeWeekNumber, formatDateBR } from "@/lib/mock-db"
import { Activity, ArrowLeft, Calendar, ClipboardCheck, FileText, Users } from "lucide-react"

export const dynamic = "force-dynamic"

function getStatusColor(status: string) {
  switch (status) {
    case "ativo":
      return "bg-green-500/10 text-green-600 border-green-500/20"
    case "triagem":
      return "bg-blue-500/10 text-blue-600 border-blue-500/20"
    case "completo":
      return "bg-muted text-muted-foreground border-border"
    case "inativo":
      return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
    default:
      return "bg-muted text-muted-foreground"
  }
}

export default function ParticipantProfilePage() {
  const params = useParams<{ participantId: string }>()
  const participantId = params?.participantId
  const { ready, db } = useMockDb()
  const [clinicalNotes, setClinicalNotes] = useState<
    Array<{ id: string; category?: string; content?: any; created_at?: string }>
  >([])
  const [noteText, setNoteText] = useState("")
  const [noteCategory, setNoteCategory] = useState("suplementacao")
  const [notesError, setNotesError] = useState<string | null>(null)

  const participant = useMemo(() => {
    if (!db) return null
    if (!participantId) return null
    return db.participants.find((p) => p.id === participantId) ?? null
  }, [db, participantId])

  const protocol = useMemo(() => {
    if (!db || !participant) return null
    return db.protocols.find((p) => p.id === participant.protocolId) ?? null
  }, [db, participant])

  const visits = useMemo(() => {
    if (!db) return []
    return db.visits
      .filter((v) => v.participantId === participantId)
      .slice()
      .sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate))
  }, [db, participantId])

  const forms = useMemo(() => {
    if (!db) return []
    return db.formEntries
      .filter((f) => f.participantId === participantId)
      .slice()
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [db, participantId])

  const currentWeek = useMemo(() => computeWeekNumber(participant?.enrollmentDate), [participant?.enrollmentDate])
  const hasA1Final = useMemo(
    () =>
      forms.some(
        (f) =>
          f.templateId?.startsWith("TPL-A1") &&
          ((f.visitType && f.visitType.toLowerCase().includes("12")) || (f.code && f.code.toLowerCase().includes("12"))),
      ),
    [forms],
  )

  useEffect(() => {
    async function loadNotes() {
      if (!participantId) return
      try {
        const res = await fetch(`/api/participants/${encodeURIComponent(participantId)}/clinical-notes`, { cache: "no-store" })
        const json = (await res.json()) as { ok: boolean; items?: any[]; error?: string }
        if (json.ok && json.items) setClinicalNotes(json.items)
        else setNotesError(json.error || "Não foi possível carregar notas clínicas.")
      } catch {
        setNotesError("Não foi possível carregar notas clínicas.")
      }
    }
    loadNotes()
  }, [participantId])

  const saveNote = async () => {
    if (!participantId || !noteText.trim()) return
    try {
      const res = await fetch(`/api/participants/${encodeURIComponent(participantId)}/clinical-notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: noteCategory, content: { texto: noteText } }),
      })
      const json = (await res.json()) as { ok: boolean }
      if (!json.ok) {
        setNotesError("Erro ao salvar nota.")
        return
      }
      setNoteText("")
      setNotesError(null)
      const refresh = await fetch(`/api/participants/${encodeURIComponent(participantId)}/clinical-notes`, { cache: "no-store" })
      const data = (await refresh.json()) as { ok: boolean; items?: any[] }
      if (data.ok && data.items) setClinicalNotes(data.items)
    } catch {
      setNotesError("Erro ao salvar nota.")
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
          <nav className="ml-8 hidden gap-6 md:flex">
            <Link href="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Painel
            </Link>
            <Link
              href="/protocols"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Protocolos
            </Link>
            <Link href="/enrollment" className="text-sm font-medium text-foreground">
              Recrutamento
            </Link>
            <Link
              href="/data-collection"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Coleta de Dados
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <Button variant="ghost" size="sm">
              Hexglyph
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 bg-background">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/enrollment">
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold tracking-tight">Perfil do Participante</h1>
              <p className="mt-2 text-muted-foreground">Detalhes e ações do participante .</p>
            </div>
            {participant ? (
              <div className="flex flex-wrap gap-2">
                <Link href={`/enrollment/${encodeURIComponent(participant.id)}/edit`}>
                  <Button variant="outline" className="bg-transparent">
                    Editar
                  </Button>
                </Link>
                <Link href={`/enrollment/${encodeURIComponent(participant.id)}/schedule`}>
                  <Button className="gap-2">
                    <Calendar className="h-4 w-4" />
                    Agendar Visita
                  </Button>
                </Link>
                <Link href={`/data-collection/new?participant=${encodeURIComponent(participant.id)}&template=TPL-WEEKLY-UNICA`}>
                  <Button variant="outline" className="gap-2 bg-transparent">
                    <ClipboardCheck className="h-4 w-4" />
                    Nova ficha semanal
                  </Button>
                </Link>
              </div>
            ) : null}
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
                <CardDescription>Registro não existe no banco para este ID.</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/enrollment">
                  <Button variant="outline" className="bg-transparent">
                    Voltar para Recrutamento
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <CardTitle className="text-2xl">{participant.id}</CardTitle>
                          <Badge variant="outline" className={getStatusColor(participant.status)}>
                            {participant.status}
                          </Badge>
                        </div>
                        <CardDescription>
                          Protocolo:{" "}
                          {protocol ? (
                            <Link href={`/protocols/${encodeURIComponent(protocol.id)}`} className="underline">
                              {protocol.id}
                            </Link>
                          ) : (
                            participant.protocolId
                          )}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/data-collection/new?participant=${encodeURIComponent(participant.id)}`}>
                          <Button variant="outline" className="gap-2 bg-transparent">
                            <ClipboardCheck className="h-4 w-4" />
                            Nova Coleta
                          </Button>
                        </Link>
                        <Link href={`/enrollment/${encodeURIComponent(participant.id)}/forms`}>
                          <Button variant="outline" className="gap-2 bg-transparent">
                            <FileText className="h-4 w-4" />
                            Formulários
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Iniciais</p>
                      <p className="text-sm font-medium">{participant.initials}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Demografia</p>
                      <p className="text-sm font-medium">
                        {computeAge(participant.dateOfBirth) ?? "-"}a, {participant.gender || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Centro</p>
                      <p className="text-sm font-medium">{participant.site}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Data de inclusão</p>
                      <p className="text-sm font-medium">
                        {participant.enrollmentDate ? formatDateBR(participant.enrollmentDate) : "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Triagem</p>
                      <p className="text-sm font-medium">
                        {participant.screening?.date ? formatDateBR(participant.screening.date) : "-"}
                        {participant.screening?.status ? ` · ${participant.screening.status}` : ""}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">TCLE</p>
                      <p className="text-sm font-medium">
                        {participant.consent?.date ? formatDateBR(participant.consent.date) : "-"}
                        {participant.consent?.version ? ` · ${participant.consent.version}` : ""}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                <CardHeader>
                  <CardTitle>Resumo</CardTitle>
                  <CardDescription>Status do participante</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Semana atual (estimada)</span>
                    <span className="font-medium">{currentWeek ?? "-"}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Visitas agendadas</span>
                    <span className="font-medium">{visits.filter((v) => v.status === "agendada").length}</span>
                  </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Formulários</span>
                      <span className="font-medium">{forms.length}</span>
                    </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Pendentes</span>
                    <span className="font-medium">{forms.filter((f) => f.status !== "concluido").length}</span>
                  </div>
                  <div className="pt-2">
                      <Link href={`/enrollment?protocol=${encodeURIComponent(participant.protocolId)}`}>
                        <Button variant="outline" className="w-full gap-2 bg-transparent">
                          <Users className="h-4 w-4" />
                        Ver participantes do protocolo
                      </Button>
                    </Link>
                  </div>
                  {currentWeek && currentWeek >= 12 && !hasA1Final ? (
                    <div className="rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm">
                      <p className="font-semibold text-primary">Semana 12</p>
                      <p className="text-muted-foreground">Liberar A1 final para comparação com baseline.</p>
                      <Link
                        href={`/data-collection/new?participant=${encodeURIComponent(participant.id)}&template=TPL-A1-HORMONAL`}
                      >
                        <Button size="sm" className="mt-2">
                          Criar A1 Final
                        </Button>
                      </Link>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Visitas</CardTitle>
                    <CardDescription>Agendamentos do participante</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {visits.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Nenhuma visita agendada.</p>
                    ) : (
                      visits.map((v) => (
                        <div key={v.id} className="flex items-center justify-between rounded-lg border p-3">
                          <div>
                            <p className="text-sm font-medium">{v.visitType}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDateBR(v.scheduledDate)} · {v.status}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                    <Link href={`/enrollment/${encodeURIComponent(participant.id)}/schedule`}>
                      <Button variant="outline" className="w-full bg-transparent">
                        Agendar nova visita
                      </Button>
                    </Link>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Formulários</CardTitle>
                    <CardDescription>Formulários vinculados ao participante</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {forms.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Nenhum formulário encontrado.</p>
                    ) : (
                      forms.slice(0, 8).map((f) => (
                        <div key={f.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                          <div>
                            <p className="text-sm font-medium">{f.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {f.code} · {formatDateBR(f.dueDate)} · {f.status}
                            </p>
                          </div>
                          <Link href={`/data-collection/forms/${encodeURIComponent(f.id)}`}>
                            <Button size="sm" variant="outline" className="bg-transparent">
                              Abrir
                            </Button>
                          </Link>
                        </div>
                      ))
                    )}
                    <Link href={`/enrollment/${encodeURIComponent(participant.id)}/forms`}>
                      <Button variant="outline" className="w-full bg-transparent">
                        Ver todos
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Dados clínicos internos (Bloco B)</CardTitle>
                  <CardDescription>Suplementação/condutas — não exportável</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {notesError ? <p className="text-sm text-destructive">{notesError}</p> : null}
                  <div className="space-y-2">
                    <Label>Categoria</Label>
                    <Select value={noteCategory} onValueChange={setNoteCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="suplementacao">Suplementação</SelectItem>
                        <SelectItem value="conduta">Conduta</SelectItem>
                        <SelectItem value="observacao">Observação</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Nota interna</Label>
                    <Textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} rows={3} />
                  </div>
                  <div className="flex justify-end">
                    <Button type="button" onClick={saveNote} disabled={!noteText.trim()}>
                      Salvar nota interna
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {clinicalNotes.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Nenhuma nota interna cadastrada.</p>
                    ) : (
                      clinicalNotes.map((note) => (
                        <div key={note.id} className="rounded border border-border p-3 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{note.category || "sem categoria"}</span>
                            <span className="text-xs text-muted-foreground">
                              {note.created_at ? formatDateBR(String(note.created_at).slice(0, 10)) : ""}
                            </span>
                          </div>
                          <pre className="whitespace-pre-wrap text-xs text-muted-foreground">
                            {note.content ? JSON.stringify(note.content, null, 2) : ""}
                          </pre>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

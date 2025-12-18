"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateBR } from "@/lib/mock-db"
import { Activity, ArrowLeft, FileText, Plus } from "lucide-react"

export const dynamic = "force-dynamic"

function getStatusColor(status: string) {
  switch (status) {
    case "concluido":
      return "bg-green-500/10 text-green-600 border-green-500/20"
    case "em-andamento":
      return "bg-blue-500/10 text-blue-500/20"
    case "pendente":
      return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
    default:
      return "bg-muted text-muted-foreground"
  }
}

export default function ParticipantFormsPage() {
  const params = useParams<{ participantId: string }>()
  const participantId = params?.participantId
  const { ready, db } = useMockDb()

  const participant = useMemo(
    () => db?.participants.find((p) => p.id === participantId) ?? null,
    [db, participantId],
  )

  const forms = useMemo(() => {
    if (!db) return []
    return db.formEntries
      .filter((f) => f.participantId === participantId)
      .slice()
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [db, participantId])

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
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex items-center gap-4">
            <Link href={`/enrollment/${encodeURIComponent(participantId ?? "")}`}>
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold tracking-tight">Formulários do Participante</h1>
              <p className="mt-2 text-muted-foreground">Histórico de formulários e coleta de dados.</p>
            </div>
            {participant ? (
              <Link href={`/data-collection/new?participant=${encodeURIComponent(participant.id)}`}>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Novo Formulário
                </Button>
              </Link>
            ) : null}
          </div>

          {!ready || !db ? (
            <Card>
              <CardHeader>
                <CardTitle>Carregando...</CardTitle>
                <CardDescription>Preparando dados.</CardDescription>
              </CardHeader>
            </Card>
          ) : !participant ? (
            <Card>
              <CardHeader>
                <CardTitle>Participante não encontrado</CardTitle>
                <CardDescription>Registro inexistente no banco para este ID.</CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>
                  {participant.id} — {participant.initials}
                </CardTitle>
                <CardDescription>{participant.protocolId}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {forms.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhum formulário encontrado.</p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full">
                      <thead className="border-b border-border bg-muted/50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-medium">Código</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Nome</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Visita</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Prazo</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {forms.map((f, i) => (
                          <tr key={f.id} className={i !== forms.length - 1 ? "border-b border-border" : ""}>
                            <td className="px-4 py-3 text-sm font-medium">{f.code}</td>
                            <td className="px-4 py-3 text-sm">{f.name}</td>
                            <td className="px-4 py-3 text-sm text-muted-foreground">{f.visitType}</td>
                            <td className="px-4 py-3 text-sm text-muted-foreground">{formatDateBR(f.dueDate)}</td>
                            <td className="px-4 py-3">
                              <Badge variant="outline" className={getStatusColor(f.status)}>
                                {f.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex justify-end gap-2">
                                <Link href={`/data-collection/forms/${encodeURIComponent(f.id)}`}>
                                  <Button size="sm" variant="outline" className="bg-transparent">
                                    Ver
                                  </Button>
                                </Link>
                                {f.status !== "concluido" ? (
                                  <Link href={`/data-collection/forms/${encodeURIComponent(f.id)}/edit`}>
                                    <Button size="sm" variant="outline">
                                      Editar
                                    </Button>
                                  </Link>
                                ) : null}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}

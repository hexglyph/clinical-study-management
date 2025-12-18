"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateBR } from "@/lib/mock-db"
import { Activity, ArrowLeft, Calendar, FileText, Users } from "lucide-react"

export const dynamic = "force-dynamic"

function getStatusColor(status: string) {
  switch (status) {
    case "ativo":
      return "bg-green-500/10 text-green-600 border-green-500/20"
    case "recrutando":
      return "bg-blue-500/10 text-blue-600 border-blue-500/20"
    case "pausado":
      return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
    case "encerrado":
      return "bg-muted text-muted-foreground border-border"
    default:
      return "bg-muted text-muted-foreground"
  }
}

export default function ProtocolDetailsPage() {
  const params = useParams<{ protocolId: string }>()
  const protocolId = params?.protocolId
  const { ready, db } = useMockDb()

  const protocol = useMemo(() => {
    if (!db) return null
    if (!protocolId) return null
    return db.protocols.find((p) => p.id === protocolId) ?? null
  }, [db, protocolId])

  const participants = useMemo(() => {
    if (!db) return []
    if (!protocolId) return []
    return db.participants.filter((p) => p.protocolId === protocolId)
  }, [db, protocolId])

  const recentForms = useMemo(() => {
    if (!db) return []
    return db.formEntries
      .filter((f) => (protocolId ? f.protocolId === protocolId : false))
      .slice()
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 8)
  }, [db, protocolId])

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
            <Link href="/protocols" className="text-sm font-medium text-foreground">
              Protocolos
            </Link>
            <Link
              href="/enrollment"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Recrutamento
            </Link>
            <Link
              href="/data-collection"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Coleta de Dados
            </Link>
            <Link
              href="/monitoring"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Monitoramento
            </Link>
            <Link
              href="/reports"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Relatórios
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
            <Link href="/protocols">
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold tracking-tight">Detalhes do Protocolo</h1>
              <p className="mt-2 text-muted-foreground">Visualize informações e ações do estudo.</p>
            </div>
            {protocol ? (
              <div className="flex gap-2">
                <Link href={`/enrollment/new?protocol=${encodeURIComponent(protocol.id)}`}>
                  <Button variant="outline" className="gap-2 bg-transparent">
                    <Users className="h-4 w-4" />
                    Novo Participante
                  </Button>
                </Link>
                <Link href={`/protocols/${protocol.id}/edit`}>
                  <Button className="gap-2">
                    <FileText className="h-4 w-4" />
                    Editar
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
          ) : !protocol ? (
            <Card>
              <CardHeader>
                <CardTitle>Protocolo não encontrado</CardTitle>
                <CardDescription>Registro inexistente no banco para este ID.</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/protocols">
                  <Button variant="outline" className="bg-transparent">
                    Voltar para Protocolos
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <CardTitle className="text-2xl">{protocol.id}</CardTitle>
                        <Badge variant="outline" className={getStatusColor(protocol.status)}>
                          {protocol.status}
                        </Badge>
                      </div>
                      <CardDescription className="text-base">{protocol.title}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Patrocinador</p>
                      <p className="text-sm font-medium">{protocol.sponsor}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Participantes</p>
                      <p className="text-sm font-medium">
                        {participants.length}
                        {protocol.targetEnrollment ? ` / ${protocol.targetEnrollment}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Início</p>
                      <p className="text-sm font-medium">{formatDateBR(protocol.startDate)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Investigador Principal</p>
                      <p className="text-sm font-medium">{protocol.pi}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Participantes</CardTitle>
                    <CardDescription>Lista de participantes vinculados ao protocolo.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {participants.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Nenhum participante cadastrado neste protocolo.</p>
                    ) : (
                      <div className="overflow-x-auto rounded-lg border border-border">
                        <table className="w-full">
                          <thead className="border-b border-border bg-muted/50">
                            <tr>
                              <th className="px-4 py-3 text-left text-sm font-medium">ID</th>
                              <th className="px-4 py-3 text-left text-sm font-medium">Iniciais</th>
                              <th className="px-4 py-3 text-left text-sm font-medium">Centro</th>
                              <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                              <th className="px-4 py-3 text-left text-sm font-medium">Última Visita</th>
                              <th className="px-4 py-3 text-right text-sm font-medium">Ações</th>
                            </tr>
                          </thead>
                          <tbody>
                            {participants.map((p, idx) => (
                              <tr key={p.id} className={idx !== participants.length - 1 ? "border-b border-border" : ""}>
                                <td className="px-4 py-3 text-sm font-medium">{p.id}</td>
                                <td className="px-4 py-3 text-sm">{p.initials}</td>
                                <td className="px-4 py-3 text-sm text-muted-foreground">{p.site}</td>
                                <td className="px-4 py-3 text-sm">
                                  <Badge variant="outline" className={getStatusColor(p.status)}>
                                    {p.status}
                                  </Badge>
                                </td>
                                <td className="px-4 py-3 text-sm text-muted-foreground">
                                  {p.lastVisit ? formatDateBR(p.lastVisit) : "-"}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <Link href={`/enrollment/${encodeURIComponent(p.id)}`}>
                                    <Button size="sm" variant="outline" className="bg-transparent">
                                      Ver Perfil
                                    </Button>
                                  </Link>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Formulários Recentes</CardTitle>
                    <CardDescription>Últimas atualizações na coleta de dados.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {recentForms.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Nenhum formulário encontrado.</p>
                    ) : (
                      recentForms.map((f) => (
                        <div key={f.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                          <div>
                            <p className="text-sm font-medium">{f.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {f.participantId} · {f.code} · {formatDateBR(f.dueDate)}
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
                    <Link href={`/data-collection?protocol=${encodeURIComponent(protocol.id)}`}>
                      <Button variant="outline" className="w-full bg-transparent">
                        Ver Coleta de Dados
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

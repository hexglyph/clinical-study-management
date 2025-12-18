"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Activity, Plus, Search, MoreVertical, User, FileText, CheckCircle } from "lucide-react"
import { computeAge, formatDateBR } from "@/lib/mock-db"
import { useMockDb } from "@/components/mock-db-provider"

export default function EnrollmentPage() {
  const { ready, db } = useMockDb()
  const searchParams = useSearchParams()
  const [searchTerm, setSearchTerm] = useState("")

  const protocolFilter = searchParams.get("protocol")

  const enrolledParticipants = useMemo(() => {
    if (!db) return []
    const q = searchTerm.trim().toLowerCase()
    let items = db.participants.filter((p) => !p.id.startsWith("SC-"))
    if (protocolFilter) items = items.filter((p) => p.protocolId === protocolFilter)
    if (!q) return items
    return items.filter((p) => `${p.id} ${p.initials} ${p.protocolId}`.toLowerCase().includes(q))
  }, [db, protocolFilter, searchTerm])

  const screeningCandidates = useMemo(() => {
    if (!db) return []
    const items = db.participants.filter((p) => p.status === "triagem" || p.id.startsWith("SC-"))
    if (!protocolFilter) return items
    return items.filter((p) => p.protocolId === protocolFilter)
  }, [db, protocolFilter])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ativo":
        return "bg-green-500/10 text-green-600 border-green-500/20"
      case "triagem":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20"
      case "completo":
        return "bg-muted text-muted-foreground border-border"
      case "pendente":
        return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
      case "aprovado":
        return "bg-green-500/10 text-green-600 border-green-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const stats = useMemo(() => {
    if (!db) return { total: 0, triagem: 0, ativos: 0, completos: 0 }
    const items = db.participants.filter((p) => (protocolFilter ? p.protocolId === protocolFilter : true))
    return {
      total: items.length,
      triagem: items.filter((p) => p.status === "triagem").length,
      ativos: items.filter((p) => p.status === "ativo").length,
      completos: items.filter((p) => p.status === "completo").length,
    }
  }, [db, protocolFilter])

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
            <Link
              href="/"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Recrutamento de Participantes (SER)</h1>
              <p className="mt-2 text-muted-foreground">Gerenciar cadastro e triagem de participantes</p>
            </div>
            <Link href="/enrollment/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Novo Participante
              </Button>
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            {[
              { label: "Total Inscritos", value: String(stats.total), icon: User, color: "text-primary" },
              { label: "Em Triagem", value: String(stats.triagem), icon: FileText, color: "text-blue-600" },
              { label: "Ativos", value: String(stats.ativos), icon: Activity, color: "text-green-600" },
              { label: "Concluídos", value: String(stats.completos), icon: CheckCircle, color: "text-muted-foreground" },
            ].map((stat) => {
              const Icon = stat.icon
              return (
                <Card key={stat.label}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Tabs defaultValue="enrolled" className="space-y-4">
            <TabsList>
              <TabsTrigger value="enrolled">Participantes Inscritos</TabsTrigger>
              <TabsTrigger value="screening">Candidatos em Triagem</TabsTrigger>
            </TabsList>

            <TabsContent value="enrolled" className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Pesquisar por ID, iniciais ou protocolo..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="outline" disabled>
                  Filtros
                </Button>
              </div>

              {!ready || !db ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Carregando...</CardTitle>
                    <CardDescription>Lendo dados do banco.</CardDescription>
                  </CardHeader>
                </Card>
              ) : (
                <div className="rounded-lg border border-border bg-card">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b border-border bg-muted/50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-medium">ID Participante</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Protocolo</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Iniciais</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Demografia</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Centro</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Última Visita</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {enrolledParticipants.length === 0 ? (
                          <tr>
                            <td className="px-4 py-6 text-center text-sm text-muted-foreground" colSpan={8}>
                              Nenhum participante encontrado.
                            </td>
                          </tr>
                        ) : (
                          enrolledParticipants.map((participant, i) => {
                            const age = computeAge(participant.dateOfBirth)
                            return (
                              <tr
                                key={participant.id}
                                className={i !== enrolledParticipants.length - 1 ? "border-b border-border" : ""}
                              >
                                <td className="px-4 py-3 text-sm font-medium">{participant.id}</td>
                                <td className="px-4 py-3 text-sm text-muted-foreground">{participant.protocolId}</td>
                                <td className="px-4 py-3 text-sm">{participant.initials}</td>
                                <td className="px-4 py-3 text-sm">
                                  {age ? `${age}a` : "-"}, {participant.gender || "-"}
                                </td>
                                <td className="px-4 py-3 text-sm text-muted-foreground">{participant.site}</td>
                                <td className="px-4 py-3">
                                  <Badge variant="outline" className={getStatusColor(participant.status)}>
                                    {participant.status}
                                  </Badge>
                                </td>
                                <td className="px-4 py-3 text-sm text-muted-foreground">
                                  {participant.lastVisit ? formatDateBR(participant.lastVisit) : "-"}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon">
                                        <MoreVertical className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem asChild>
                                        <Link href={`/enrollment/${encodeURIComponent(participant.id)}`}>Ver Perfil</Link>
                                      </DropdownMenuItem>
                                      <DropdownMenuItem asChild>
                                        <Link href={`/enrollment/${encodeURIComponent(participant.id)}/edit`}>
                                          Editar Detalhes
                                        </Link>
                                      </DropdownMenuItem>
                                      <DropdownMenuItem asChild>
                                        <Link href={`/enrollment/${encodeURIComponent(participant.id)}/schedule`}>
                                          Agendar Visita
                                        </Link>
                                      </DropdownMenuItem>
                                      <DropdownMenuItem asChild>
                                        <Link href={`/enrollment/${encodeURIComponent(participant.id)}/forms`}>
                                          Ver Formulários
                                        </Link>
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </td>
                              </tr>
                            )
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="screening" className="space-y-4">
              <div className="grid gap-4">
                {screeningCandidates.length === 0 ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>Nenhum candidato em triagem</CardTitle>
                      <CardDescription>Cadastre participantes com status "triagem" para aparecerem aqui.</CardDescription>
                    </CardHeader>
                  </Card>
                ) : (
                  screeningCandidates.map((candidate) => (
                    <Card key={candidate.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-3">
                              <CardTitle>{candidate.id}</CardTitle>
                              {candidate.status ? (
                                <Badge variant="outline" className={getStatusColor(candidate.status)}>
                                  {candidate.status}
                                </Badge>
                              ) : null}
                            </div>
                            <CardDescription>Protocolo: {candidate.protocolId}</CardDescription>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/enrollment/${encodeURIComponent(candidate.id)}`}>Ver Detalhes</Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/enrollment/${encodeURIComponent(candidate.id)}/edit`}>Editar</Link>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid gap-4 md:grid-cols-4">
                          <div>
                            <p className="text-xs text-muted-foreground">Iniciais</p>
                            <p className="text-sm font-medium">{candidate.initials}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Idade</p>
                            <p className="text-sm font-medium">{computeAge(candidate.dateOfBirth) ?? "-"} anos</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Centro</p>
                            <p className="text-sm font-medium">{candidate.site}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Data de Triagem</p>
                            <p className="text-sm font-medium">
                              {candidate.screening?.date ? formatDateBR(candidate.screening.date) : "-"}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}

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
import { Activity, Plus, Search, MoreVertical, FileText, Clock, CheckCircle2 } from "lucide-react"
import { useMockDb } from "@/components/mock-db-provider"
import { formatDateBR } from "@/lib/mock-db"

export default function DataCollectionPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const searchParams = useSearchParams()
  const { ready, db } = useMockDb()

  const protocolFilter = searchParams.get("protocol")

  const participantById = useMemo(() => {
    const map = new Map<string, { label?: string; initials?: string }>()
    db?.participants.forEach((p) => map.set(p.id, { label: p.label, initials: p.initials }))
    return map
  }, [db])

  const forms = useMemo(() => {
    if (!db) return []
    const q = searchTerm.trim().toLowerCase()
    const filtered = db.formEntries.filter((f) => (protocolFilter ? f.protocolId === protocolFilter : true))
    if (!q) return filtered
    return filtered.filter((f) => `${f.code} ${f.name} ${f.participantId} ${f.protocolId}`.toLowerCase().includes(q))
  }, [db, protocolFilter, searchTerm])

  const formTemplates = useMemo(() => db?.formTemplates ?? [], [db])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "concluido":
        return "bg-green-500/10 text-green-600 border-green-500/20"
      case "em-andamento":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20"
      case "pendente":
        return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "concluido":
        return CheckCircle2
      case "em-andamento":
        return Clock
      case "pendente":
        return FileText
      default:
        return FileText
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
            <Link
              href="/enrollment"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Recrutamento
            </Link>
            <Link href="/data-collection" className="text-sm font-medium text-foreground">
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
              <h1 className="text-3xl font-bold tracking-tight">Coleta de Dados</h1>
              <p className="mt-2 text-muted-foreground">
                Rastrear e coletar dados do estudo através de formulários eletrônicos
              </p>
            </div>
            <Link href="/data-collection/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Nova Entrada de Formulário
              </Button>
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            {[
              { label: "Total de Formulários", value: forms.length, icon: FileText, color: "text-primary" },
              {
                label: "Pendentes",
                value: forms.filter((f) => f.status === "pendente").length,
                icon: Clock,
                color: "text-yellow-600",
              },
              {
                label: "Em Andamento",
                value: forms.filter((f) => f.status === "em-andamento").length,
                icon: Activity,
                color: "text-blue-600",
              },
              {
                label: "Concluídos",
                value: forms.filter((f) => f.status === "concluido").length,
                icon: CheckCircle2,
                color: "text-green-600",
              },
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

          <Tabs defaultValue="forms" className="space-y-4">
            <TabsList>
              <TabsTrigger value="forms">Formulários</TabsTrigger>
              <TabsTrigger value="templates">Modelos de Formulário</TabsTrigger>
            </TabsList>

            <TabsContent value="forms" className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Pesquisar por ID, participante ou protocolo..."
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
                    <CardDescription>Preparando dados.</CardDescription>
                  </CardHeader>
                </Card>
              ) : forms.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Nenhum formulário encontrado</CardTitle>
                    <CardDescription>Cadastre um novo para aparecer aqui.</CardDescription>
                  </CardHeader>
                </Card>
              ) : (
                <div className="rounded-lg border border-border bg-card">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b border-border bg-muted/50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-medium">Código</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Nome do Formulário</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Participante</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Protocolo</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Tipo de Visita</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Prazo</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {forms.length === 0 ? (
                          <tr>
                            <td className="px-4 py-6 text-center text-sm text-muted-foreground" colSpan={8}>
                              Nenhum formulário encontrado.
                            </td>
                          </tr>
                        ) : (
                          forms.map((form, i) => {
                            const StatusIcon = getStatusIcon(form.status)
                            return (
                              <tr
                                key={`${form.id}-${i}`}
                                className={i !== forms.length - 1 ? "border-b border-border" : ""}
                              >
                                <td className="px-4 py-3 text-sm font-medium">{form.code}</td>
                                <td className="px-4 py-3 text-sm">{form.name}</td>
                                <td className="px-4 py-3 text-sm text-muted-foreground">
                                  {participantById.get(form.participantId)?.label ?? form.participantId}
                                </td>
                                <td className="px-4 py-3 text-sm text-muted-foreground">{form.protocolId}</td>
                                <td className="px-4 py-3 text-sm">{form.visitType}</td>
                                <td className="px-4 py-3 text-sm text-muted-foreground">{formatDateBR(form.dueDate)}</td>
                                <td className="px-4 py-3">
                                  <Badge variant="outline" className={`gap-1 ${getStatusColor(form.status)}`}>
                                    <StatusIcon className="h-3 w-3" />
                                    {form.status}
                                  </Badge>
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
                                        <Link href={`/data-collection/forms/${encodeURIComponent(form.id)}`}>
                                          Ver Formulário
                                        </Link>
                                      </DropdownMenuItem>
                                      {form.status !== "concluido" && (
                                        <DropdownMenuItem asChild>
                                          <Link href={`/data-collection/forms/${encodeURIComponent(form.id)}/edit`}>
                                            Editar Formulário
                                          </Link>
                                        </DropdownMenuItem>
                                      )}
                                      <DropdownMenuItem asChild>
                                        <Link href={`/data-collection/forms/${encodeURIComponent(form.id)}/history`}>
                                          Ver Histórico
                                        </Link>
                                      </DropdownMenuItem>
                                      <DropdownMenuItem disabled>Exportar PDF</DropdownMenuItem>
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

            <TabsContent value="templates" className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Gerenciar modelos de formulários reutilizáveis para coleta de dados
                </p>
                <Button variant="outline" className="gap-2 bg-transparent" disabled>
                  <Plus className="h-4 w-4" />
                  Criar Modelo
                </Button>
              </div>

              {!ready || !db ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Carregando modelos...</CardTitle>
                  </CardHeader>
                </Card>
              ) : formTemplates.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Nenhum modelo cadastrado</CardTitle>
                    <CardDescription>Cadastre modelos diretamente no banco ou via backend.</CardDescription>
                  </CardHeader>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {formTemplates.map((template) => (
                    <Card key={template.id} className="transition-all hover:border-primary hover:shadow-sm">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="text-base">{template.name}</CardTitle>
                            <CardDescription>{template.description}</CardDescription>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/data-collection/templates/${encodeURIComponent(template.id)}`}>
                                  Ver Modelo
                                </Link>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-6 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium text-foreground">{template.fields.length}</span> campos
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}

"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { FileText, Plus, Search, MoreVertical, Calendar, Users, Activity } from "lucide-react"
import { formatDateBR } from "@/lib/mock-db"
import { useMockDb } from "@/components/mock-db-provider"

export default function ProtocolsPage() {
  const { ready, db } = useMockDb()
  const [search, setSearch] = useState("")

  const protocols = useMemo(() => {
    if (!db) return []
    const q = search.trim().toLowerCase()
    const filtered = q
      ? db.protocols.filter((p) => {
          const hay = `${p.id} ${p.title} ${p.sponsor}`.toLowerCase()
          return hay.includes(q)
        })
      : db.protocols
    return filtered
  }, [db, search])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ativo":
        return "bg-green-500/10 text-green-600 border-green-500/20"
      case "recrutando":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20"
      case "pausado":
        return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
      default:
        return "bg-muted text-muted-foreground"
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Gestão de Protocolos</h1>
              <p className="mt-2 text-muted-foreground">Criar e gerenciar protocolos de estudos clínicos</p>
            </div>
            <Link href="/protocols/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Novo Protocolo
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Pesquisar protocolos por ID, título ou patrocinador..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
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
                <CardDescription>Preparando dados do banco para navegação.</CardDescription>
              </CardHeader>
            </Card>
          ) : protocols.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Nenhum protocolo encontrado</CardTitle>
                <CardDescription>Tente ajustar a busca ou crie um novo protocolo.</CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-4">
              {protocols.map((protocol) => {
                const participantsCount = db.participants.filter((p) => p.protocolId === protocol.id).length
                return (
              <Card key={protocol.id} className="transition-all hover:border-primary hover:shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <CardTitle className="text-xl">{protocol.id}</CardTitle>
                        <Badge variant="outline" className={getStatusColor(protocol.status)}>
                          {protocol.status}
                        </Badge>
                      </div>
                      <CardDescription className="text-base">{protocol.title}</CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/protocols/${protocol.id}`}>Ver Detalhes</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/protocols/${protocol.id}/edit`}>Editar Protocolo</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem disabled>Ver Documentos</DropdownMenuItem>
                        <DropdownMenuItem disabled>Exportar Dados</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
                          {participantsCount}
                          {protocol.numberOfSites ? ` / ${protocol.numberOfSites} centros` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Data de Início</p>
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
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link href={`/protocols/${protocol.id}`}>
                      <Button size="sm" variant="outline">
                        Ver Detalhes
                      </Button>
                    </Link>
                    <Link href={`/protocols/${protocol.id}/edit`}>
                      <Button size="sm" variant="outline">
                        Editar
                      </Button>
                    </Link>
                    <Link href={`/enrollment?protocol=${protocol.id}`}>
                      <Button size="sm" variant="outline">
                        Gerenciar Participantes
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

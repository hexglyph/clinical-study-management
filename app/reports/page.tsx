"use client"

import Link from "next/link"
import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Activity, FileText, Users, ClipboardCheck } from "lucide-react"
import { useMockDb } from "@/components/mock-db-provider"

export default function ReportsPage() {
  const { ready, db } = useMockDb()

  const protocols = db?.protocols ?? []
  const participants = db?.participants ?? []
  const forms = db?.formEntries ?? []

  const stats = useMemo(
    () => [
      { label: "Protocolos", value: protocols.length, icon: FileText },
      { label: "Participantes", value: participants.length, icon: Users },
      { label: "Formulários", value: forms.length, icon: ClipboardCheck },
      { label: "Pendentes", value: forms.filter((f) => f.status !== "concluido").length, icon: Activity },
    ],
    [forms, participants.length, protocols.length],
  )

  const table = useMemo(
    () =>
      protocols.map((p) => {
        const pts = participants.filter((pt) => pt.protocolId === p.id)
        const fms = forms.filter((f) => f.protocolId === p.id)
        return {
          id: p.id,
          name: p.title,
          participantes: pts.length,
          formularios: fms.length,
          pendentes: fms.filter((f) => f.status !== "concluido").length,
        }
      }),
    [forms, participants, protocols],
  )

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
            <Link href="/reports" className="text-sm font-medium text-foreground">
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
              <h1 className="text-3xl font-bold tracking-tight">Relatórios e Análises</h1>
              <p className="mt-2 text-muted-foreground">Dados carregados diretamente do banco configurado.</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <Card key={stat.label}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{ready ? stat.value : "..."}</div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Resumo por Protocolo</CardTitle>
              <CardDescription>Participantes e formulários registrados para cada protocolo.</CardDescription>
            </CardHeader>
            <CardContent>
              {!ready ? (
                <p className="text-sm text-muted-foreground">Carregando informações...</p>
              ) : table.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nenhum protocolo cadastrado. Adicione pelo módulo de Protocolos.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full">
                    <thead className="border-b border-border bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium">ID</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">Nome</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">Participantes</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">Formulários</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">Pendentes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {table.map((row, i) => (
                        <tr key={row.id} className={i !== table.length - 1 ? "border-b border-border" : ""}>
                          <td className="px-4 py-3 text-sm font-medium">{row.id}</td>
                          <td className="px-4 py-3 text-sm">{row.name}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{row.participantes}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{row.formularios}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{row.pendentes}</td>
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
              <CardTitle>Exportação</CardTitle>
              <CardDescription>Exporte dados via backend para gerar CSV/XLSX.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                A exportação automatizada ainda não está implementada nesta UI. Use o backend para gerar arquivos a partir das
                views e tabelas do banco.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

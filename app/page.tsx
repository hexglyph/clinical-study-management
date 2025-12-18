"use client"

import Link from "next/link"
import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Activity, Users, FileText, ClipboardCheck, BarChart3, Settings } from "lucide-react"
import { useMockDb } from "@/components/mock-db-provider"

export default function DashboardPage() {
  const { db } = useMockDb()

  const stats = useMemo(() => {
    const totals = db
      ? {
          protocols: db.protocols.length,
          participants: db.participants.length,
          forms: db.formEntries.length,
          pendentes: db.formEntries.filter((f) => f.status !== "concluido").length,
        }
      : null

    return [
      { label: "Protocolos", value: totals ? String(totals.protocols) : "...", icon: Activity },
      { label: "Participantes", value: totals ? String(totals.participants) : "...", icon: Users },
      { label: "Formulários", value: totals ? String(totals.forms) : "...", icon: FileText },
      { label: "Pendentes", value: totals ? String(totals.pendentes) : "...", icon: ClipboardCheck },
    ]
  }, [db])

  const quickActions = [
    {
      title: "Gestão de Protocolos",
      description: "Criar e gerenciar protocolos",
      icon: FileText,
      href: "/protocols",
      color: "text-primary",
    },
    {
      title: "Recrutamento de Participantes",
      description: "Cadastro e triagem",
      icon: Users,
      href: "/enrollment",
      color: "text-accent",
    },
    {
      title: "Coleta de Dados",
      description: "Formulários e anamnese",
      icon: ClipboardCheck,
      href: "/data-collection",
      color: "text-blue-500",
    },
    {
      title: "Monitoramento do Estudo",
      description: "Qualidade e conformidade",
      icon: Activity,
      href: "/monitoring",
      color: "text-yellow-600",
    },
    {
      title: "Relatórios e Análises",
      description: "Visualizar resultados",
      icon: BarChart3,
      href: "/reports",
      color: "text-purple-600",
    },
    {
      title: "Configurações",
      description: "Ajustes gerais",
      icon: Settings,
      href: "/settings",
      color: "text-muted-foreground",
    },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-card">
        <div className="flex h-16 items-center gap-4 px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="h-5 w-5" />
            </div>
            <span className="font-semibold text-lg text-primary">HEX</span>
          </div>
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
            <Button className="text-primary" variant="ghost" size="sm">
              Hexglyph
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 bg-background">
        <div className="mx-auto max-w-7xl space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-balance">Gestão de Estudos Clínicos</h1>
            <p className="mt-2 text-muted-foreground">Dados carregados diretamente do banco configurado.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <Card key={stat.label}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Ações Rápidas</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {quickActions.map((action) => {
                const Icon = action.icon
                return (
                  <Link key={action.title} href={action.href}>
                    <Card className="transition-all hover:border-primary hover:shadow-sm cursor-pointer h-full">
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <div className={`rounded-lg bg-secondary p-2.5 ${action.color}`}>
                            <Icon className="h-5 w-5 text-primary" />
                          </div>
                          <CardTitle className="text-base">{action.title}</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <CardDescription>{action.description}</CardDescription>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Atividade Recente</CardTitle>
              <CardDescription>Sem registros de auditoria disponíveis nesta versão.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Registre logs ou exportações no backend para exibir um histórico aqui.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

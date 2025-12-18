"use client"

import Link from "next/link"
import { useMemo } from "react"
import { Activity, ClipboardCheck, Eye, FileWarning, Shield } from "lucide-react"
import { useMockDb } from "@/components/mock-db-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { formatDateBR } from "@/lib/mock-db"

export default function MonitoringPage() {
  const { ready, db } = useMockDb()

  const visits = useMemo(() => (db ? db.visits : []), [db])

  const stats = useMemo(
    () => [
      { label: "Protocolos", value: db ? db.protocols.length : "...", icon: ClipboardCheck },
      { label: "Participantes", value: db ? db.participants.length : "...", icon: Activity },
      { label: "Visitas agendadas", value: db ? visits.length : "...", icon: Eye },
      {
        label: "Formulários",
        value: db ? db.formEntries.length : "...",
        icon: Shield,
      },
    ],
    [db, visits.length],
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
              Dashboard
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
            <Link href="/monitoring" className="text-sm font-medium text-foreground">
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

      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Monitoramento e Qualidade</h1>
            <p className="mt-2 text-muted-foreground">Dados exibidos diretamente do banco configurado.</p>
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
                    <div className="text-2xl font-bold">{stat.value}</div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Tabs defaultValue="quality" className="space-y-4">
            <TabsList>
              <TabsTrigger value="quality">Verificações de Qualidade</TabsTrigger>
              <TabsTrigger value="visits">Visitas de Monitoramento</TabsTrigger>
              <TabsTrigger value="deviations">Desvios de Protocolo</TabsTrigger>
            </TabsList>

            <TabsContent value="quality">
              <Card>
                <CardHeader>
                  <CardTitle>Verificações</CardTitle>
                  <CardDescription>Sem registros de verificação no banco.</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Registre checklists e revisões pelo backend para acompanhar aqui.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="visits" className="space-y-4">
              {!ready || !db ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Carregando...</CardTitle>
                    <CardDescription>Lendo visitas gravadas no banco.</CardDescription>
                  </CardHeader>
                </Card>
              ) : visits.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Nenhuma visita registrada</CardTitle>
                    <CardDescription>Agende visitas pelo fluxo de recrutamento para que apareçam aqui.</CardDescription>
                  </CardHeader>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {visits.map((visit) => (
                    <Card key={visit.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-3">
                              <CardTitle className="text-base">{visit.visitType}</CardTitle>
                              <Badge variant="outline">{visit.status}</Badge>
                            </div>
                            <CardDescription>
                              {visit.participantId} · {visit.protocolId}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="grid gap-2 md:grid-cols-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Data</p>
                          <p className="text-sm font-medium">{formatDateBR(visit.scheduledDate)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Participante</p>
                          <p className="text-sm font-medium">{visit.participantId}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Protocolo</p>
                          <p className="text-sm font-medium">{visit.protocolId}</p>
                        </div>
                        {visit.notes ? (
                          <div className="md:col-span-3">
                            <p className="text-xs text-muted-foreground">Observações</p>
                            <p className="text-sm">{visit.notes}</p>
                          </div>
                        ) : null}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="deviations">
              <Card>
                <CardHeader>
                  <CardTitle>Desvios de Protocolo</CardTitle>
                  <CardDescription>Sem desvios registrados na base.</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Registre desvios e CAPA no backend para acompanhá-los aqui.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}

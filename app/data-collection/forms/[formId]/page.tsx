"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateBR } from "@/lib/mock-db"
import { Activity, ArrowLeft, Edit, Printer } from "lucide-react"

export const dynamic = "force-dynamic"

function getStatusColor(status: string) {
  switch (status) {
    case "concluido":
      return "bg-green-500/10 text-green-600 border-green-500/20"
    case "em-andamento":
      return "bg-blue-500/10 text-blue-500 border-blue-500/20"
    case "pendente":
      return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
    default:
      return "bg-muted text-muted-foreground"
  }
}

export default function FormDetailsPage() {
  const params = useParams<{ formId: string }>()
  const formId = params?.formId
  const { ready, db } = useMockDb()

  const resolvedForm = useMemo(() => db?.formEntries.find((f) => f.id === formId) ?? null, [db, formId])

  const template = useMemo(() => {
    if (!db || !resolvedForm) return null
    return db.formTemplates.find((t) => t.id === resolvedForm.templateId) ?? null
  }, [db, resolvedForm])

  const participant = useMemo(() => {
    if (!db || !resolvedForm) return null
    return db.participants.find((p) => p.id === resolvedForm.participantId) ?? null
  }, [db, resolvedForm])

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
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/data-collection">
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold tracking-tight">Formulário</h1>
              <p className="mt-2 text-muted-foreground">Visualização do formulário gravado no banco.</p>
            </div>
            {resolvedForm ? (
              <div className="flex gap-2">
                {resolvedForm.status !== "concluido" ? (
                  <Link href={`/data-collection/forms/${encodeURIComponent(resolvedForm.id)}/edit`}>
                    <Button className="gap-2">
                      <Edit className="h-4 w-4" />
                      Editar
                    </Button>
                  </Link>
                ) : null}
                <Button variant="outline" className="gap-2 bg-transparent" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                  Imprimir/PDF
                </Button>
              </div>
            ) : null}
          </div>

          {!ready || !db ? (
            <Card>
              <CardHeader>
                <CardTitle>Carregando...</CardTitle>
                <CardDescription>Preparando dados.</CardDescription>
              </CardHeader>
            </Card>
          ) : !resolvedForm ? (
            <Card>
              <CardHeader>
                <CardTitle>Formulário não encontrado</CardTitle>
                <CardDescription>Registro inexistente no banco para este ID.</CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <CardTitle className="text-2xl">{resolvedForm.name}</CardTitle>
                        <Badge variant="outline" className={getStatusColor(resolvedForm.status)}>
                          {resolvedForm.status}
                        </Badge>
                      </div>
                      <CardDescription className="text-base">
                        {resolvedForm.code} · {resolvedForm.visitType}
                      </CardDescription>
                    </div>
                    <div className="text-sm text-muted-foreground text-right">
                      <div>Participante: {participant?.label ?? resolvedForm.participantId}</div>
                      <div>Protocolo: {resolvedForm.protocolId}</div>
                      <div>Prazo: {formatDateBR(resolvedForm.dueDate)}</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Modelo</p>
                    <p className="text-sm font-medium">
                      {template ? (
                        <Link className="underline" href={`/data-collection/templates/${encodeURIComponent(template.id)}`}>
                          {template.name}
                        </Link>
                      ) : (
                        resolvedForm.templateId
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <p className="text-sm font-medium">{resolvedForm.status}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Concluído por</p>
                    <p className="text-sm font-medium">{resolvedForm.completedBy ?? "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Data de conclusão</p>
                    <p className="text-sm font-medium">
                      {resolvedForm.completedDate ? formatDateBR(resolvedForm.completedDate) : "-"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Campos do Formulário</CardTitle>
                  <CardDescription>Valores armazenados</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {template ? (
                    template.fields.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Este modelo não possui campos definidos nesta versão.
                      </p>
                    ) : (
                      template.fields.map((field) => (
                        <div key={field.id} className="rounded-lg border border-border p-3">
                          <p className="text-xs text-muted-foreground">{field.label}</p>
                          <p className="text-sm font-medium">
                            {resolvedForm.data &&
                            resolvedForm.data[field.id] !== undefined &&
                            resolvedForm.data[field.id] !== null
                              ? String(resolvedForm.data[field.id])
                              : "-"}
                          </p>
                        </div>
                      ))
                    )
                  ) : (
                    <p className="text-sm text-muted-foreground">Modelo não encontrado para exibir os campos.</p>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

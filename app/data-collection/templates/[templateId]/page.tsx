"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, ArrowLeft, Plus } from "lucide-react"

export default function TemplateDetailsPage() {
  const params = useParams<{ templateId: string }>()
  const templateId = params?.templateId
  const { ready, db } = useMockDb()
  const template = useMemo(
    () => db?.formTemplates.find((t) => t.id === templateId) ?? null,
    [db, templateId],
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
          <div className="ml-auto flex items-center gap-4">
            <Button variant="ghost" size="sm">
              Hexglyph
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 bg-background">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/data-collection">
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold tracking-tight">Modelo de Formulário</h1>
              <p className="mt-2 text-muted-foreground">Detalhes do modelo .</p>
            </div>
            {template ? (
              <Link href={`/data-collection/new?template=${encodeURIComponent(template.id)}`}>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Usar Modelo
                </Button>
              </Link>
            ) : null}
          </div>

          {!ready || !db ? (
            <Card>
              <CardHeader>
                <CardTitle>Carregando...</CardTitle>
              </CardHeader>
            </Card>
          ) : !template ? (
            <Card>
              <CardHeader>
                <CardTitle>Modelo não encontrado</CardTitle>
                <CardDescription>Verifique o ID.</CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>{template.name}</CardTitle>
                <CardDescription>{template.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {template.fields.map((field) => (
                  <div key={field.id} className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground">
                      {field.section ? `${field.section} · ` : ""}
                      {field.kind}
                    </p>
                    <p className="text-sm font-medium">{field.label}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}


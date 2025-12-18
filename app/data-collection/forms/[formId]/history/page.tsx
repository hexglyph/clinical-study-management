"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateBR } from "@/lib/mock-db"
import { Activity, ArrowLeft, Clock } from "lucide-react"

export const dynamic = "force-dynamic"

export default function FormHistoryPage() {
  const params = useParams<{ formId: string }>()
  const formId = params?.formId
  const { ready, db } = useMockDb()
  const form = useMemo(() => db?.formEntries.find((f) => f.id === formId) ?? null, [db, formId])
  const participant = useMemo(() => {
    if (!db || !form) return null
    return db.participants.find((p) => p.id === form.participantId) ?? null
  }, [db, form])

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
            <Link href={`/data-collection/forms/${encodeURIComponent(formId ?? "")}`}>
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Histórico do Formulário</h1>
              <p className="mt-2 text-muted-foreground">Rastreamento simples de alterações .</p>
            </div>
          </div>

          {!ready || !db ? (
            <Card>
              <CardHeader>
                <CardTitle>Carregando...</CardTitle>
              </CardHeader>
            </Card>
          ) : !form ? (
            <Card>
              <CardHeader>
                <CardTitle>Formulário não encontrado</CardTitle>
              </CardHeader>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>
                  {form.code} · {form.name}
                </CardTitle>
                <CardDescription>{participant?.label ?? form.participantId} · {form.protocolId}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {form.history.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Sem histórico registrado.</p>
                ) : (
                  form.history
                    .slice()
                    .sort((a, b) => b.at.localeCompare(a.at))
                    .map((entry, idx) => (
                      <div key={idx} className="flex items-center gap-3 rounded-lg border border-border p-3">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{entry.action}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDateBR(entry.at.slice(0, 10))} · {entry.by}
                          </p>
                        </div>
                      </div>
                    ))
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}

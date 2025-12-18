"use client"

import Link from "next/link"
import { useState } from "react"
import { Activity, ClipboardCheck, FileText, NotebookPen } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

export default function DrVeraPOSPage() {
  const [participantId, setParticipantId] = useState("P-001")

  const withId = (path: string) => `${path}?participantId=${encodeURIComponent(participantId || "P-001")}`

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
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <Button variant="ghost" size="sm">
              Hexglyph
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-background p-6">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <Badge variant="outline">Base atual</Badge>
              <h1 className="text-3xl font-bold tracking-tight">Formulários HEX (POS)</h1>
              <p className="text-muted-foreground">
                Acesso rápido às fichas A1 (baseline/final) e ficha semanal única, com dados gravados conforme
                documentos da pasta <code>/dr_vera_pos</code>.
              </p>
            </div>
            <div className="w-full max-w-xs space-y-2">
              <p className="text-sm text-muted-foreground">ID do participante </p>
              <Input
                value={participantId}
                onChange={(e) => setParticipantId(e.target.value.toUpperCase())}
                placeholder="P-001"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Link href={withId("/dr-vera-pos/a1")}>
              <Card className="h-full cursor-pointer transition-all hover:border-primary hover:shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-secondary p-2.5 text-primary">
                      <FileText className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base">Ficha A1</CardTitle>
                  </div>
                  <CardDescription>Baseline e Semana 12 com módulo bucal e hormonal</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">Campos da anamnese completa (docx).</CardContent>
              </Card>
            </Link>

            <Link href={withId("/dr-vera-pos/semana")}>
              <Card className="h-full cursor-pointer transition-all hover:border-primary hover:shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-secondary p-2.5 text-primary">
                      <ClipboardCheck className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base">Ficha Semanal Única</CardTitle>
                  </div>
                  <CardDescription>Semana 1–12 com bloco de aderência</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">Calcula semana pelo início .</CardContent>
              </Card>
            </Link>

            <Link href="/data-collection">
              <Card className="h-full cursor-pointer transition-all hover:border-primary hover:shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-secondary p-2.5 text-primary">
                      <NotebookPen className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base">Listagem de Formulários</CardTitle>
                  </div>
                  <CardDescription>Veja registros criados na base atual</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Inclui A1, Semanais e demais templates gravados.
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}

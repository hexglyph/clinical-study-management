"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Activity, Database, Search } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type DebugResponse = {
  ok: boolean
  error?: string
  counts?: {
    protocols: number
    participants: number
    formEntries: number
    visits: number
  }
  record?: unknown
}

export default function DebugPage() {
  const [status, setStatus] = useState<DebugResponse | null>(null)
  const [searchId, setSearchId] = useState("")
  const [searchKind, setSearchKind] = useState<"protocol" | "participant" | "form" | "visit">("protocol")
  const [record, setRecord] = useState<unknown>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch("/api/debug")
      .then((r) => r.json())
      .then((data: DebugResponse) => setStatus(data))
      .catch(() => setStatus({ ok: false, error: "Erro ao consultar /api/debug" }))
  }, [])

  const handleSearch = async () => {
    setLoading(true)
    setRecord(null)
    try {
      const res = await fetch(`/api/debug?kind=${encodeURIComponent(searchKind)}&id=${encodeURIComponent(searchId)}`)
      const json = (await res.json()) as DebugResponse
      setRecord(json.record ?? null)
      setStatus(json)
    } catch {
      setStatus({ ok: false, error: "Erro ao consultar /api/debug" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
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
              Debug
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Debug de Conexão</h1>
            <p className="text-muted-foreground">
              Valide a conexão com o banco e tente recuperar um registro pelo identificador informado.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Estado da conexão</CardTitle>
              <CardDescription>Resultado da chamada a /api/debug</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-muted-foreground" />
                <span>
                  {status
                    ? status.ok
                      ? "Conexão OK com o banco configurado."
                      : `Erro: ${status.error}`
                    : "Consultando..."}
                </span>
              </div>
              {status?.counts ? (
                <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                  <div className="rounded border border-border p-2">
                    <p className="text-xs text-muted-foreground">Protocolos</p>
                    <p className="text-lg font-semibold">{status.counts.protocols}</p>
                  </div>
                  <div className="rounded border border-border p-2">
                    <p className="text-xs text-muted-foreground">Participantes</p>
                    <p className="text-lg font-semibold">{status.counts.participants}</p>
                  </div>
                  <div className="rounded border border-border p-2">
                    <p className="text-xs text-muted-foreground">Formulários</p>
                    <p className="text-lg font-semibold">{status.counts.formEntries}</p>
                  </div>
                  <div className="rounded border border-border p-2">
                    <p className="text-xs text-muted-foreground">Visitas</p>
                    <p className="text-lg font-semibold">{status.counts.visits}</p>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Buscar registro</CardTitle>
              <CardDescription>Informe o tipo e o ID (UUID ou etiqueta) para testar a consulta.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="kind">Tipo</Label>
                  <Select value={searchKind} onValueChange={(v) => setSearchKind(v as any)}>
                    <SelectTrigger id="kind">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="protocol">Protocolo</SelectItem>
                      <SelectItem value="participant">Participante</SelectItem>
                      <SelectItem value="form">Formulário</SelectItem>
                      <SelectItem value="visit">Visita</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="id">ID ou etiqueta</Label>
                  <Input
                    id="id"
                    placeholder="Ex.: ONCO-2024-001 ou UUID"
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSearch} disabled={loading || !searchId.trim()} className="gap-2">
                  <Search className="h-4 w-4" />
                  {loading ? "Consultando..." : "Consultar"}
                </Button>
              </div>
              {record !== null ? (
                <pre className="max-h-96 overflow-auto rounded-lg border border-border bg-muted/40 p-3 text-xs">
{JSON.stringify(record, null, 2)}
                </pre>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

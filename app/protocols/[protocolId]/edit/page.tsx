"use client"

import type React from "react"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Activity, ArrowLeft } from "lucide-react"

export const dynamic = "force-dynamic"

export default function EditProtocolPage() {
  const router = useRouter()
  const params = useParams<{ protocolId: string }>()
  const protocolId = params?.protocolId
  const { ready, db, updateProtocol } = useMockDb()
  const protocol = useMemo(() => db?.protocols.find((p) => p.id === protocolId) ?? null, [db, protocolId])

  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState(() => ({
    title: "",
    sponsor: "",
    status: "recrutando",
    phase: "",
    therapeutic: "",
    pi: "",
    startDate: "",
    endDate: "",
    targetEnrollment: "",
    numberOfSites: "",
    objectives: "",
    inclusion: "",
    exclusion: "",
  }))

  // Inicializa quando o DB carregar
  useEffect(() => {
    if (!protocol) return
    setFormData({
      title: protocol.title ?? "",
      sponsor: protocol.sponsor ?? "",
      status: protocol.status ?? "recrutando",
      phase: protocol.phase ?? "",
      therapeutic: protocol.therapeutic ?? "",
      pi: protocol.pi ?? "",
      startDate: protocol.startDate ?? "",
      endDate: protocol.endDate ?? "",
      targetEnrollment: protocol.targetEnrollment ? String(protocol.targetEnrollment) : "",
      numberOfSites: protocol.numberOfSites ? String(protocol.numberOfSites) : "",
      objectives: protocol.objectives ?? "",
      inclusion: protocol.inclusion ?? "",
      exclusion: protocol.exclusion ?? "",
    })
  }, [protocol?.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      if (!protocolId) {
        setError("ID do protocolo ausente.")
        return
      }
      const res = updateProtocol(protocolId, {
        title: formData.title.trim(),
        sponsor: formData.sponsor.trim(),
        status: formData.status as any,
        phase: formData.phase.trim() || undefined,
        therapeutic: formData.therapeutic.trim() || undefined,
        pi: formData.pi.trim(),
        startDate: formData.startDate,
        endDate: formData.endDate || undefined,
        targetEnrollment: formData.targetEnrollment ? Number(formData.targetEnrollment) : undefined,
        numberOfSites: formData.numberOfSites ? Number(formData.numberOfSites) : undefined,
        objectives: formData.objectives.trim() || undefined,
        inclusion: formData.inclusion.trim() || undefined,
        exclusion: formData.exclusion.trim() || undefined,
      })
      if (!res.ok) {
        setError(res.error)
        return
      }
      router.push(`/protocols/${encodeURIComponent(protocolId)}`)
    } finally {
      setSaving(false)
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
            <Link href={`/protocols/${encodeURIComponent(protocolId ?? "")}`}>
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Editar Protocolo</h1>
              <p className="mt-2 text-muted-foreground">Atualize os dados do protocolo.</p>
            </div>
          </div>

          {!ready || !db ? (
            <Card>
              <CardHeader>
                <CardTitle>Carregando...</CardTitle>
                <CardDescription>Preparando dados.</CardDescription>
              </CardHeader>
            </Card>
          ) : !protocol ? (
            <Card>
              <CardHeader>
                <CardTitle>Protocolo não encontrado</CardTitle>
                <CardDescription>Não foi possível localizar este protocolo no banco.</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/protocols">
                  <Button variant="outline" className="bg-transparent">
                    Voltar para Protocolos
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error ? (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Informações Básicas</CardTitle>
                  <CardDescription>Identificação e metadados do protocolo</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>ID do Protocolo</Label>
                    <Input value={protocolId ?? ""} disabled />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="sponsor">Patrocinador *</Label>
                      <Input
                        id="sponsor"
                        placeholder="Organização patrocinadora"
                        value={formData.sponsor}
                        onChange={(e) => setFormData({ ...formData, sponsor: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Status *</Label>
                      <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                        <SelectTrigger id="status">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="recrutando">recrutando</SelectItem>
                          <SelectItem value="ativo">ativo</SelectItem>
                          <SelectItem value="pausado">pausado</SelectItem>
                          <SelectItem value="encerrado">encerrado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="title">Título do Protocolo *</Label>
                    <Input
                      id="title"
                      placeholder="Título completo"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="phase">Fase</Label>
                      <Input
                        id="phase"
                        placeholder="Ex.: Fase III"
                        value={formData.phase}
                        onChange={(e) => setFormData({ ...formData, phase: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="therapeutic">Área terapêutica</Label>
                      <Input
                        id="therapeutic"
                        placeholder="Ex.: Oncologia"
                        value={formData.therapeutic}
                        onChange={(e) => setFormData({ ...formData, therapeutic: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pi">Investigador Principal *</Label>
                    <Input
                      id="pi"
                      placeholder="Nome do investigador"
                      value={formData.pi}
                      onChange={(e) => setFormData({ ...formData, pi: e.target.value })}
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Linha do Tempo & Metas</CardTitle>
                  <CardDescription>Duração e objetivos de recrutamento</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="startDate">Data de início *</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endDate">Data prevista de término</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="targetEnrollment">Meta de participantes</Label>
                      <Input
                        id="targetEnrollment"
                        type="number"
                        placeholder="Ex.: 300"
                        value={formData.targetEnrollment}
                        onChange={(e) => setFormData({ ...formData, targetEnrollment: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="numberOfSites">Número de centros</Label>
                      <Input
                        id="numberOfSites"
                        type="number"
                        placeholder="Ex.: 12"
                        value={formData.numberOfSites}
                        onChange={(e) => setFormData({ ...formData, numberOfSites: e.target.value })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Desenho do Estudo</CardTitle>
                  <CardDescription>Objetivos e critérios </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="objectives">Objetivos</Label>
                    <Textarea
                      id="objectives"
                      value={formData.objectives}
                      onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inclusion">Critérios de inclusão</Label>
                    <Textarea
                      id="inclusion"
                      value={formData.inclusion}
                      onChange={(e) => setFormData({ ...formData, inclusion: e.target.value })}
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="exclusion">Critérios de exclusão</Label>
                    <Textarea
                      id="exclusion"
                      value={formData.exclusion}
                      onChange={(e) => setFormData({ ...formData, exclusion: e.target.value })}
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-4">
                <Link href={`/protocols/${encodeURIComponent(protocolId ?? "")}`}>
                  <Button type="button" variant="outline" className="bg-transparent">
                    Cancelar
                  </Button>
                </Link>
                <Button type="submit" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}

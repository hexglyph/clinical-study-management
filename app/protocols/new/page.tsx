"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Activity, ArrowLeft } from "lucide-react"
import { useMockDb } from "@/components/mock-db-provider"

export default function NewProtocolPage() {
  const router = useRouter()
  const { ready, db, addProtocol } = useMockDb()
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    protocolId: "",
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
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      if (!ready || !db) {
        setError("Base de dados ainda não carregou. Tente novamente.")
        return
      }
      const res = addProtocol({
        id: formData.protocolId.trim(),
        title: formData.title.trim(),
        sponsor: formData.sponsor.trim(),
        status: formData.status as any,
        startDate: formData.startDate,
        endDate: formData.endDate || undefined,
        pi: formData.pi.trim(),
        phase: formData.phase.trim() || undefined,
        therapeutic: formData.therapeutic.trim() || undefined,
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
      router.push(`/protocols/${encodeURIComponent(res.protocol.id)}`)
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
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <Button variant="ghost" size="sm">
              Dr. Sarah Chen
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/protocols">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Criar Novo Protocolo</h1>
              <p className="mt-2 text-muted-foreground">Preencha os dados do novo protocolo .</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            ) : null}
            <Card>
              <CardHeader>
                <CardTitle>Informações Básicas</CardTitle>
                <CardDescription>Identificação e informações do protocolo</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="protocolId">ID do Protocolo *</Label>
                    <Input
                      id="protocolId"
                      placeholder="e.g., ONCO-2024-001"
                      value={formData.protocolId}
                      onChange={(e) => setFormData({ ...formData, protocolId: e.target.value })}
                      required
                    />
                  </div>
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
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="recrutando">recrutando</SelectItem>
                      <SelectItem value="ativo">ativo</SelectItem>
                      <SelectItem value="pausado">pausado</SelectItem>
                      <SelectItem value="encerrado">encerrado</SelectItem>
                    </SelectContent>
                  </Select>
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
                    <Label htmlFor="phase">Fase do Estudo</Label>
                    <Select
                      value={formData.phase}
                      onValueChange={(value) => setFormData({ ...formData, phase: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Fase I">Fase I</SelectItem>
                        <SelectItem value="Fase II">Fase II</SelectItem>
                        <SelectItem value="Fase III">Fase III</SelectItem>
                        <SelectItem value="Fase IV">Fase IV</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="therapeutic">Área Terapêutica</Label>
                    <Select
                      value={formData.therapeutic}
                      onValueChange={(value) => setFormData({ ...formData, therapeutic: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Oncologia">Oncologia</SelectItem>
                        <SelectItem value="Cardiologia">Cardiologia</SelectItem>
                        <SelectItem value="Neurologia">Neurologia</SelectItem>
                        <SelectItem value="Respiratório">Respiratório</SelectItem>
                        <SelectItem value="Outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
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
                <CardTitle>Linha do Tempo & Recrutamento</CardTitle>
                <CardDescription>Defina duração do estudo e metas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Data de Início *</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">Data Prevista de Término</Label>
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
                    <Label htmlFor="targetEnrollment">Meta de Participantes</Label>
                    <Input
                      id="targetEnrollment"
                      type="number"
                      placeholder="Número de participantes"
                      value={formData.targetEnrollment}
                      onChange={(e) => setFormData({ ...formData, targetEnrollment: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="numberOfSites">Número de Centros</Label>
                    <Input
                      id="numberOfSites"
                      type="number"
                      placeholder="Centros do estudo"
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
                <CardDescription>Objetivos e critérios de elegibilidade</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="objectives">Objetivos</Label>
                  <Textarea
                    id="objectives"
                    placeholder="Objetivos primários e secundários..."
                    value={formData.objectives}
                    onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inclusion">Critérios de Inclusão</Label>
                  <Textarea
                    id="inclusion"
                    placeholder="Critérios de inclusão..."
                    value={formData.inclusion}
                    onChange={(e) => setFormData({ ...formData, inclusion: e.target.value })}
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exclusion">Critérios de Exclusão</Label>
                  <Textarea
                    id="exclusion"
                    placeholder="Critérios de exclusão..."
                    value={formData.exclusion}
                    onChange={(e) => setFormData({ ...formData, exclusion: e.target.value })}
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
              <Link href="/protocols">
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </Link>
              <Button type="submit" disabled={saving}>
                {saving ? "Criando..." : "Criar Protocolo"}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}

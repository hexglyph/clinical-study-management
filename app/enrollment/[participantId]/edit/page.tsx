"use client"

import type React from "react"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Activity, ArrowLeft } from "lucide-react"

export const dynamic = "force-dynamic"

export default function EditParticipantPage() {
  const router = useRouter()
  const params = useParams<{ participantId: string }>()
  const participantId = params?.participantId
  const { ready, db, updateParticipant } = useMockDb()

  const participant = useMemo(() => db?.participants.find((p) => p.id === participantId) ?? null, [db, participantId])

  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState(() => ({
    protocolId: "",
    initials: "",
    dateOfBirth: "",
    gender: "",
    ethnicity: "",
    site: "",
    status: "ativo",
    screeningDate: "",
    screeningStatus: "",
    consentDate: "",
    consentVersion: "",
    enrollmentDate: "",
    lastVisit: "",
  }))

  useEffect(() => {
    if (!participant) return
    setFormData({
      protocolId: participant.protocolId ?? "",
      initials: participant.initials ?? "",
      dateOfBirth: participant.dateOfBirth ?? "",
      gender: participant.gender ?? "",
      ethnicity: participant.ethnicity ?? "",
      site: participant.site ?? "",
      status: participant.status ?? "ativo",
      screeningDate: participant.screening?.date ?? "",
      screeningStatus: participant.screening?.status ?? "",
      consentDate: participant.consent?.date ?? "",
      consentVersion: participant.consent?.version ?? "",
      enrollmentDate: participant.enrollmentDate ?? "",
      lastVisit: participant.lastVisit ?? "",
    })
  }, [participant?.id])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      if (!ready || !db) {
        setError("Base de dados ainda não carregou. Tente novamente.")
        return
      }
      if (!formData.protocolId) {
        setError("Selecione um protocolo.")
        return
      }
      if (!formData.site) {
        setError("Selecione um centro.")
        return
      }
      const res = updateParticipant(participantId || "", {
        protocolId: formData.protocolId,
        initials: formData.initials.trim().toUpperCase(),
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: (formData.gender as any) || "",
        ethnicity: formData.ethnicity || undefined,
        site: formData.site,
        status: formData.status as any,
        screening: formData.screeningDate || formData.screeningStatus ? {
          date: formData.screeningDate || undefined,
          status: (formData.screeningStatus as any) || undefined,
        } : undefined,
        consent: formData.consentDate || formData.consentVersion ? {
          date: formData.consentDate || undefined,
          version: formData.consentVersion || undefined,
        } : undefined,
        enrollmentDate: formData.enrollmentDate || undefined,
        lastVisit: formData.lastVisit || undefined,
      })
      if (!res.ok) {
        setError(res.error)
        return
      }
      router.push(`/enrollment/${encodeURIComponent(participantId || "")}`)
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
            <Link href={`/enrollment/${encodeURIComponent(participantId || "")}`}>
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Editar Participante</h1>
              <p className="mt-2 text-muted-foreground">Atualize dados do participante .</p>
            </div>
          </div>

          {!ready || !db ? (
            <Card>
              <CardHeader>
                <CardTitle>Carregando...</CardTitle>
                <CardDescription>Preparando dados do banco.</CardDescription>
              </CardHeader>
            </Card>
          ) : !participant ? (
            <Card>
              <CardHeader>
                <CardTitle>Participante não encontrado</CardTitle>
                <CardDescription>Não foi possível localizar este participante.</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/enrollment">
                  <Button variant="outline" className="bg-transparent">
                    Voltar para Recrutamento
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
                  <CardTitle>Identificação</CardTitle>
                  <CardDescription>Vínculo e identificação do participante</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>ID do Participante</Label>
                    <Input value={participant.id} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="protocolId">Protocolo *</Label>
                    <Select
                      value={formData.protocolId}
                      onValueChange={(value) => setFormData({ ...formData, protocolId: value })}
                    >
                      <SelectTrigger id="protocolId">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {db.protocols.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.id} — {p.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status *</Label>
                    <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="triagem">triagem</SelectItem>
                        <SelectItem value="ativo">ativo</SelectItem>
                        <SelectItem value="completo">completo</SelectItem>
                        <SelectItem value="inativo">inativo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="site">Centro *</Label>
                    <Select value={formData.site} onValueChange={(value) => setFormData({ ...formData, site: value })}>
                      <SelectTrigger id="site">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Hospital Memorial">Hospital Memorial</SelectItem>
                        <SelectItem value="Centro Médico da Cidade">Centro Médico da Cidade</SelectItem>
                        <SelectItem value="Hospital Universitário">Hospital Universitário</SelectItem>
                        <SelectItem value="Instituto de Pesquisa">Instituto de Pesquisa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Demografia</CardTitle>
                  <CardDescription>Dados básicos </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="initials">Iniciais</Label>
                    <Input
                      id="initials"
                      value={formData.initials}
                      onChange={(e) => setFormData({ ...formData, initials: e.target.value.toUpperCase() })}
                      maxLength={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Data de nascimento</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Sexo</Label>
                    <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                      <SelectTrigger id="gender">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Masculino">Masculino</SelectItem>
                        <SelectItem value="Feminino">Feminino</SelectItem>
                        <SelectItem value="Outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ethnicity">Etnia</Label>
                    <Select
                      value={formData.ethnicity}
                      onValueChange={(value) => setFormData({ ...formData, ethnicity: value })}
                    >
                      <SelectTrigger id="ethnicity">
                        <SelectValue placeholder="Selecione (opcional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="branca">Branca</SelectItem>
                        <SelectItem value="parda">Parda</SelectItem>
                        <SelectItem value="preta">Preta</SelectItem>
                        <SelectItem value="amarela">Amarela</SelectItem>
                        <SelectItem value="indigena">Indígena</SelectItem>
                        <SelectItem value="naoinformado">Não informado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Triagem & TCLE</CardTitle>
                  <CardDescription>Datas e status </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="screeningDate">Data de triagem</Label>
                    <Input
                      id="screeningDate"
                      type="date"
                      value={formData.screeningDate}
                      onChange={(e) => setFormData({ ...formData, screeningDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="screeningStatus">Status de triagem</Label>
                    <Select
                      value={formData.screeningStatus}
                      onValueChange={(value) => setFormData({ ...formData, screeningStatus: value })}
                    >
                      <SelectTrigger id="screeningStatus">
                        <SelectValue placeholder="Selecione (opcional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pendente">pendente</SelectItem>
                        <SelectItem value="aprovado">aprovado</SelectItem>
                        <SelectItem value="rejeitado">rejeitado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="consentDate">Data do TCLE</Label>
                    <Input
                      id="consentDate"
                      type="date"
                      value={formData.consentDate}
                      onChange={(e) => setFormData({ ...formData, consentDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="consentVersion">Versão do TCLE</Label>
                    <Input
                      id="consentVersion"
                      value={formData.consentVersion}
                      onChange={(e) => setFormData({ ...formData, consentVersion: e.target.value })}
                      placeholder="Ex.: v3.0"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Datas</CardTitle>
                  <CardDescription>Inclusão e última visita </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="enrollmentDate">Data de inclusão</Label>
                    <Input
                      id="enrollmentDate"
                      type="date"
                      value={formData.enrollmentDate}
                      onChange={(e) => setFormData({ ...formData, enrollmentDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastVisit">Última visita</Label>
                    <Input
                      id="lastVisit"
                      type="date"
                      value={formData.lastVisit}
                      onChange={(e) => setFormData({ ...formData, lastVisit: e.target.value })}
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-4">
                <Link href={`/enrollment/${encodeURIComponent(participantId || "")}`}>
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

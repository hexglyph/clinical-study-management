"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Activity, ArrowLeft } from "lucide-react"
import { useMockDb } from "@/components/mock-db-provider"

export default function NewParticipantPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { ready, db, addParticipant } = useMockDb()
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    protocolId: searchParams.get("protocol") ?? "",
    participantId: "",
    initials: "",
    dateOfBirth: "",
    gender: "",
    ethnicity: "",
    site: "",
    screeningDate: "",
    consentDate: "",
    consentVersion: "",
    inclusionCriteriaMet: false,
    exclusionCriteriaMet: false,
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
      if (!formData.protocolId) {
        setError("Selecione um protocolo.")
        return
      }
      if (!formData.site) {
        setError("Selecione um centro.")
        return
      }
      if (!formData.gender) {
        setError("Selecione o sexo.")
        return
      }
      const res = addParticipant({
        id: formData.participantId.trim(),
        protocolId: formData.protocolId,
        initials: formData.initials.trim().toUpperCase(),
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: (formData.gender as any) || "",
        ethnicity: formData.ethnicity || undefined,
        site: formData.site,
        enrollmentDate: formData.consentDate || formData.screeningDate || new Date().toISOString().slice(0, 10),
        status: "ativo",
        screening: { date: formData.screeningDate || undefined, status: "aprovado" },
        consent: { date: formData.consentDate || undefined, version: formData.consentVersion || undefined },
        lastVisit: undefined,
        notes: undefined,
      })
      if (!res.ok) {
        setError(res.error)
        return
      }
      router.push(`/enrollment/${encodeURIComponent(res.participant.id)}`)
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
            <Link
              href="/protocols"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Protocolos
            </Link>
            <Link href="/enrollment" className="text-sm font-medium text-foreground">
              Recrutamento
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
            <Link href="/enrollment">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Cadastrar Novo Participante</h1>
              <p className="mt-2 text-muted-foreground">Registro de participante </p>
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
                <CardTitle>Vínculo ao Protocolo</CardTitle>
                <CardDescription>Selecione o protocolo do participante</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="protocolId">Protocolo *</Label>
                  <Select
                    value={formData.protocolId}
                    onValueChange={(value) => setFormData({ ...formData, protocolId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o protocolo" />
                    </SelectTrigger>
                    <SelectContent>
                      {(db?.protocols ?? []).map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.id} — {p.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="participantId">ID do Participante *</Label>
                    <Input
                      id="participantId"
                      placeholder="Ex.: P-005"
                      value={formData.participantId}
                      onChange={(e) => setFormData({ ...formData, participantId: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="site">Centro *</Label>
                    <Select value={formData.site} onValueChange={(value) => setFormData({ ...formData, site: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o centro" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Hospital Memorial">Hospital Memorial</SelectItem>
                        <SelectItem value="Centro Médico da Cidade">Centro Médico da Cidade</SelectItem>
                        <SelectItem value="Hospital Universitário">Hospital Universitário</SelectItem>
                        <SelectItem value="Instituto de Pesquisa">Instituto de Pesquisa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Demografia</CardTitle>
                <CardDescription>Dados demográficos </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="initials">Iniciais *</Label>
                  <Input
                    id="initials"
                    placeholder="Ex.: JD"
                    maxLength={3}
                    value={formData.initials}
                    onChange={(e) => setFormData({ ...formData, initials: e.target.value.toUpperCase() })}
                    required
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Data de Nascimento *</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Sexo *</Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value) => setFormData({ ...formData, gender: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Masculino">Masculino</SelectItem>
                        <SelectItem value="Feminino">Feminino</SelectItem>
                        <SelectItem value="Outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ethnicity">Etnia</Label>
                  <Select
                    value={formData.ethnicity}
                    onValueChange={(value) => setFormData({ ...formData, ethnicity: value })}
                  >
                    <SelectTrigger>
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
                <CardTitle>Triagem & Consentimento</CardTitle>
                <CardDescription>Dados de triagem e TCLE </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="screeningDate">Data de Triagem *</Label>
                    <Input
                      id="screeningDate"
                      type="date"
                      value={formData.screeningDate}
                      onChange={(e) => setFormData({ ...formData, screeningDate: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="consentDate">Data do TCLE *</Label>
                    <Input
                      id="consentDate"
                      type="date"
                      value={formData.consentDate}
                      onChange={(e) => setFormData({ ...formData, consentDate: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="consentVersion">Versão do TCLE *</Label>
                  <Input
                    id="consentVersion"
                    placeholder="Ex.: v3.0"
                    value={formData.consentVersion}
                    onChange={(e) => setFormData({ ...formData, consentVersion: e.target.value })}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Confirmação de Elegibilidade</CardTitle>
                <CardDescription>Confirme os critérios </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="inclusionCriteria"
                    checked={formData.inclusionCriteriaMet}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, inclusionCriteriaMet: checked as boolean })
                    }
                  />
                  <Label htmlFor="inclusionCriteria" className="cursor-pointer font-normal">
                    Confirmo que todos os critérios de inclusão foram atendidos
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="exclusionCriteria"
                    checked={formData.exclusionCriteriaMet}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, exclusionCriteriaMet: checked as boolean })
                    }
                  />
                  <Label htmlFor="exclusionCriteria" className="cursor-pointer font-normal">
                    Confirmo que não há critérios de exclusão
                  </Label>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
              <Link href="/enrollment">
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </Link>
              <Button
                type="submit"
                disabled={!formData.inclusionCriteriaMet || !formData.exclusionCriteriaMet || saving}
              >
                {saving ? "Salvando..." : "Cadastrar Participante"}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}

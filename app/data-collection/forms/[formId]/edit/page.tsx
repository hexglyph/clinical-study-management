"use client"

import type React from "react"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useParams } from "next/navigation"
import { useMockDb } from "@/components/mock-db-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { formatDateBR } from "@/lib/mock-db"
import { Activity, ArrowLeft, CheckCircle2, Save } from "lucide-react"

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

export default function EditFormPage() {
  const router = useRouter()
  const params = useParams<{ formId: string }>()
  const formId = params?.formId
  const { ready, db, updateFormEntry, setFormStatus } = useMockDb()

  const form = useMemo(() => db?.formEntries.find((f) => f.id === formId) ?? null, [db, formId])
  const template = useMemo(() => {
    if (!db || !form) return null
    return db.formTemplates.find((t) => t.id === form.templateId) ?? null
  }, [db, form])
  const participant = useMemo(() => {
    if (!db || !form) return null
    return db.participants.find((p) => p.id === form.participantId) ?? null
  }, [db, form])

  const [fieldValues, setFieldValues] = useState<Record<string, any>>({})
  const [status, setStatus] = useState<"pendente" | "em-andamento" | "concluido">("pendente")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!form) return
    setFieldValues(form.data ?? {})
    setStatus(form.status as any)
  }, [form?.id])

  const handleChange = (fieldId: string, value: any) => {
    setFieldValues((prev) => ({ ...prev, [fieldId]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      if (!form) {
        setError("Formulário não encontrado.")
        return
      }
      const res = updateFormEntry(form.id, {
        data: fieldValues,
        status,
        by: "Hexglyph",
        action: "Formulário atualizado",
      })
      if (!res.ok) {
        setError(res.error)
        return
      }
      if (status === "concluido") {
        setFormStatus(form.id, "concluido", { by: "Hexglyph" })
      }
      router.push(`/data-collection/forms/${encodeURIComponent(form.id)}`)
    } finally {
      setSaving(false)
    }
  }

  const markComplete = () => {
    if (!form) return
    setStatus("concluido")
    setFormStatus(form.id, "concluido", { by: "Hexglyph", completedBy: "Hexglyph" })
    router.push(`/data-collection/forms/${encodeURIComponent(form.id)}`)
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
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex items-center gap-4">
            <Link href={`/data-collection/forms/${encodeURIComponent(formId ?? "")}`}>
              <Button variant="ghost" size="icon" aria-label="Voltar">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold tracking-tight">Editar Formulário</h1>
              <p className="mt-2 text-muted-foreground">Preencha os campos do formulário.</p>
            </div>
            {form ? (
              <Badge variant="outline" className={getStatusColor(status)}>
                {status}
              </Badge>
            ) : null}
          </div>

          {!ready || !db ? (
            <Card>
              <CardHeader>
                <CardTitle>Carregando...</CardTitle>
                <CardDescription>Preparando dados.</CardDescription>
              </CardHeader>
            </Card>
          ) : !form || !template ? (
            <Card>
              <CardHeader>
                <CardTitle>Formulário não encontrado</CardTitle>
                <CardDescription>Verifique o ID.</CardDescription>
              </CardHeader>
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
                  <CardTitle>{form.name}</CardTitle>
                  <CardDescription>
                    {form.code} · {form.visitType} · Prazo {formatDateBR(form.dueDate)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Participante</p>
                    <p className="text-sm font-medium">{participant?.label ?? form.participantId}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Protocolo</p>
                    <p className="text-sm font-medium">{form.protocolId}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Modelo</p>
                    <p className="text-sm font-medium">{template.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Select value={status} onValueChange={(value) => setStatus(value as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pendente">pendente</SelectItem>
                        <SelectItem value="em-andamento">em-andamento</SelectItem>
                        <SelectItem value="concluido">concluido</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Campos do Formulário</CardTitle>
                  <CardDescription>Edite os valores salvos</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {template.fields.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Este modelo não possui campos definidos nesta versão. Ajuste pelo backend se necessário.
                    </p>
                  ) : (
                    template.fields.map((field) => {
                      const value = fieldValues[field.id] ?? ""
                      if (field.kind === "textarea") {
                        return (
                          <div key={field.id} className="space-y-2">
                            <Label htmlFor={field.id}>{field.label}</Label>
                          <Textarea
                            id={field.id}
                            value={value as string}
                            onChange={(e) => handleChange(field.id, e.target.value)}
                            rows={3}
                          />
                        </div>
                      )
                    }
                    if (field.kind === "select") {
                      return (
                        <div key={field.id} className="space-y-2">
                          <Label htmlFor={field.id}>{field.label}</Label>
                          <Select value={value as string} onValueChange={(val) => handleChange(field.id, val)}>
                            <SelectTrigger id={field.id}>
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                            <SelectContent>
                              {field.options?.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )
                    }
                    if (field.kind === "checkbox") {
                      return (
                        <div key={field.id} className="space-y-2">
                          <Label>{field.label}</Label>
                          <div className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={Boolean(value)}
                              onChange={(e) => handleChange(field.id, e.target.checked)}
                            />
                            <span>{value ? "Sim" : "Não"}</span>
                          </div>
                        </div>
                      )
                    }
                    if (field.kind === "number") {
                      return (
                        <div key={field.id} className="space-y-2">
                          <Label htmlFor={field.id}>{field.label}</Label>
                          <Input
                            id={field.id}
                            type="number"
                            value={value as number | string}
                            onChange={(e) => handleChange(field.id, Number(e.target.value))}
                          />
                        </div>
                        )
                      }
                      return (
                        <div key={field.id} className="space-y-2">
                          <Label htmlFor={field.id}>{field.label}</Label>
                        <Input
                          id={field.id}
                          type={field.kind === "date" ? "date" : "text"}
                          value={value as string}
                          onChange={(e) => handleChange(field.id, e.target.value)}
                        />
                      </div>
                    )
                    })
                  )}
                </CardContent>
              </Card>

              <div className="flex flex-wrap justify-end gap-3">
                <Button type="button" variant="outline" className="bg-transparent" onClick={markComplete}>
                  <CheckCircle2 className="h-4 w-4" />
                  Marcar como concluído
                </Button>
                <Button type="submit" disabled={saving}>
                  <Save className="h-4 w-4" />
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

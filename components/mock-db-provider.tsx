"use client"

import type React from "react"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import {
  type FormEntry,
  type FormStatus,
  type MockDb,
  type Participant,
  type Protocol,
  type Visit,
} from "@/lib/mock-db"
import { defaultFormTemplates } from "@/lib/form-templates"

type MockDbContextValue = {
  ready: boolean
  db: MockDb | null
  reset: () => void
  addProtocol: (input: Omit<Protocol, "createdAt" | "updatedAt">) => { ok: true; protocol: Protocol } | { ok: false; error: string }
  updateProtocol: (protocolId: string, patch: Partial<Omit<Protocol, "id" | "createdAt" | "updatedAt">>) => { ok: true } | { ok: false; error: string }
  addParticipant: (input: Omit<Participant, "createdAt" | "updatedAt" | "id"> & { label?: string; id?: string }) => { ok: true; participant: Participant } | { ok: false; error: string }
  updateParticipant: (
    participantId: string,
    patch: Partial<Omit<Participant, "id" | "createdAt" | "updatedAt">>,
  ) => { ok: true } | { ok: false; error: string }
  addVisit: (input: Omit<Visit, "id" | "createdAt" | "updatedAt">) => { ok: true; visit: Visit } | { ok: false; error: string }
  updateVisit: (
    visitId: string,
    patch: Partial<Omit<Visit, "id" | "createdAt" | "updatedAt">>,
  ) => { ok: true } | { ok: false; error: string }
  addFormEntry: (
    input: Omit<FormEntry, "id" | "createdAt" | "updatedAt" | "history"> & { id?: string; createdBy?: string },
  ) => { ok: true; formEntry: FormEntry } | { ok: false; error: string }
  updateFormEntry: (
    formEntryId: string,
    patch: Partial<Omit<FormEntry, "id" | "createdAt" | "updatedAt" | "history">> & { by?: string; action?: string },
  ) => { ok: true } | { ok: false; error: string }
  setFormStatus: (
    formEntryId: string,
    status: FormStatus,
    options?: { by?: string; completedBy?: string },
  ) => { ok: true } | { ok: false; error: string }
}

const MockDbContext = createContext<MockDbContextValue | null>(null)

function nowIso() {
  return new Date().toISOString()
}

function ensureUniqueId<T extends { id: string }>(items: T[], id: string) {
  return !items.some((it) => it.id === id)
}

export function MockDbProvider({ children }: { children: React.ReactNode }) {
  const emptyDb: MockDb = useMemo(
    () => ({ protocols: [], participants: [], visits: [], formTemplates: defaultFormTemplates, formEntries: [] }),
    [],
  )
  const [db, setDb] = useState<MockDb | null>(emptyDb)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    async function bootstrap() {
      try {
        const res = await fetch("/api/bootstrap", { cache: "no-store" })
        if (res.ok) {
          const payload = (await res.json()) as MockDb
          setDb(payload)
        } else {
          setDb(emptyDb)
        }
      } catch (err) {
        setDb(emptyDb)
      } finally {
        setReady(true)
      }
    }
    bootstrap()
  }, [emptyDb])

  const commit = useCallback((updater: (current: MockDb) => MockDb) => {
    setDb((current) => {
      if (!current) return current
      const next = updater(current)
      return next
    })
  }, [])

  const reset = useCallback(() => {
    setDb(emptyDb)
  }, [emptyDb])

  const addProtocol = useCallback<MockDbContextValue["addProtocol"]>(
    (input) => {
      if (!db) return { ok: false, error: "Base de dados ainda não carregou." }
      const id = input.id.trim()
      if (!id) return { ok: false, error: "Informe o ID do protocolo." }
      if (!ensureUniqueId(db.protocols, id)) return { ok: false, error: "Já existe um protocolo com este ID." }
      const ts = nowIso()
      const protocol: Protocol = { ...input, id, createdAt: ts, updatedAt: ts }
      commit((current) => ({ ...current, protocols: [protocol, ...current.protocols] }))
      fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "protocol", record: protocol }),
      }).catch(() => {})
      return { ok: true, protocol }
    },
    [commit, db],
  )

  const updateProtocol = useCallback<MockDbContextValue["updateProtocol"]>(
    (protocolId, patch) => {
      if (!db) return { ok: false, error: "Base de dados ainda não carregou." }
      const existing = db.protocols.find((p) => p.id === protocolId)
      if (!existing) return { ok: false, error: "Protocolo não encontrado." }
      const ts = nowIso()
      commit((current) => ({
        ...current,
        protocols: current.protocols.map((p) => (p.id === protocolId ? { ...p, ...patch, updatedAt: ts } : p)),
      }))
      fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "protocol",
          record: { ...existing, ...patch, updatedAt: ts },
        }),
      }).catch(() => {})
      return { ok: true }
    },
    [commit, db],
  )

  const addParticipant = useCallback<MockDbContextValue["addParticipant"]>(
    (input) => {
      if (!db) return { ok: false, error: "Base de dados ainda não carregou." }
      const id = (input.id?.trim() || crypto.randomUUID()) as string
      const label = input.label?.trim() || input.id?.trim() || "Sem-etiqueta"
      if (!ensureUniqueId(db.participants, id)) return { ok: false, error: "Já existe um participante com este UUID." }
      const ts = nowIso()
      const participant: Participant = { ...input, id, label, createdAt: ts, updatedAt: ts }
      commit((current) => ({ ...current, participants: [participant, ...current.participants] }))
      fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "participant", record: participant }),
      }).catch(() => {})
      return { ok: true, participant }
    },
    [commit, db],
  )

  const updateParticipant = useCallback<MockDbContextValue["updateParticipant"]>(
    (participantId, patch) => {
      if (!db) return { ok: false, error: "Base de dados ainda não carregou." }
      const existing = db.participants.find((p) => p.id === participantId)
      if (!existing) return { ok: false, error: "Participante não encontrado." }
      const ts = nowIso()
      commit((current) => ({
        ...current,
        participants: current.participants.map((p) =>
          p.id === participantId ? { ...p, ...patch, updatedAt: ts } : p,
        ),
      }))
      fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "participant",
          record: { ...existing, ...patch, updatedAt: ts },
        }),
      }).catch(() => {})
      return { ok: true }
    },
    [commit, db],
  )

  const addFormEntry = useCallback<MockDbContextValue["addFormEntry"]>(
    (input) => {
      if (!db) return { ok: false, error: "Base de dados ainda não carregou." }
      const template = db.formTemplates.find((t) => t.id === input.templateId)
      if (!template) return { ok: false, error: "Modelo de formulário não encontrado." }
      const participant = db.participants.find((p) => p.id === input.participantId)
      if (!participant) return { ok: false, error: "Participante não encontrado." }
      const protocol = db.protocols.find((p) => p.id === input.protocolId)
      if (!protocol) return { ok: false, error: "Protocolo não encontrado." }

      const ts = nowIso()
      const id = (input.id?.trim() || `FE-${crypto.randomUUID()}`) as string
      if (!ensureUniqueId(db.formEntries, id)) return { ok: false, error: "Já existe um formulário com este ID." }
      const createdBy = input.createdBy?.trim() || "Sistema"
      const formEntry: FormEntry = {
        ...input,
        id,
        name: template.name,
        history: [{ at: ts, by: createdBy, action: "Formulário criado" }],
        createdAt: ts,
        updatedAt: ts,
      }
      commit((current) => ({ ...current, formEntries: [formEntry, ...current.formEntries] }))
      fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "form", record: formEntry }),
      }).catch(() => {})
      return { ok: true, formEntry }
    },
    [commit, db],
  )

  const addVisit = useCallback<MockDbContextValue["addVisit"]>(
    (input) => {
      if (!db) return { ok: false, error: "Base de dados ainda não carregou." }
      const participant = db.participants.find((p) => p.id === input.participantId)
      if (!participant) return { ok: false, error: "Participante não encontrado." }
      const protocol = db.protocols.find((p) => p.id === input.protocolId)
      if (!protocol) return { ok: false, error: "Protocolo não encontrado." }
      const ts = nowIso()
      const visit: Visit = { ...input, id: `VIS-${crypto.randomUUID()}`, createdAt: ts, updatedAt: ts }
      commit((current) => ({ ...current, visits: [visit, ...current.visits] }))
      fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "visit", record: visit }),
      }).catch(() => {})
      return { ok: true, visit }
    },
    [commit, db],
  )

  const updateVisit = useCallback<MockDbContextValue["updateVisit"]>(
    (visitId, patch) => {
      if (!db) return { ok: false, error: "Base de dados ainda não carregou." }
      const existing = db.visits.find((v) => v.id === visitId)
      if (!existing) return { ok: false, error: "Visita não encontrada." }
      const ts = nowIso()
      commit((current) => ({
        ...current,
        visits: current.visits.map((v) => (v.id === visitId ? { ...v, ...patch, updatedAt: ts } : v)),
      }))
      const updated = { ...existing, ...patch, updatedAt: ts }
      fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "visit", record: updated }),
      }).catch(() => {})
      return { ok: true }
    },
    [commit, db],
  )

  const updateFormEntry = useCallback<MockDbContextValue["updateFormEntry"]>(
    (formEntryId, patch) => {
      if (!db) return { ok: false, error: "Base de dados ainda não carregou." }
      const existing = db.formEntries.find((f) => f.id === formEntryId)
      if (!existing) return { ok: false, error: "Formulário não encontrado." }
      const ts = nowIso()
      const by = patch.by?.trim() || "Sistema"
      const action = patch.action?.trim() || "Formulário atualizado"
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { by: _by, action: _action, ...safePatch } = patch
      commit((current) => ({
        ...current,
        formEntries: current.formEntries.map((f) =>
          f.id === formEntryId
            ? { ...f, ...safePatch, updatedAt: ts, history: [...f.history, { at: ts, by, action }] }
            : f,
        ),
      }))
      const updated = { ...existing, ...safePatch, updatedAt: ts, history: [...existing.history, { at: ts, by, action }] }
      fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "form", record: updated }),
      }).catch(() => {})
      return { ok: true }
    },
    [commit, db],
  )

  const setFormStatus = useCallback<MockDbContextValue["setFormStatus"]>(
    (formEntryId, status, options) => {
      if (!db) return { ok: false, error: "Base de dados ainda não carregou." }
      const existing = db.formEntries.find((f) => f.id === formEntryId)
      if (!existing) return { ok: false, error: "Formulário não encontrado." }
      const ts = nowIso()
      const by = options?.by?.trim() || "Sistema"
      const completedBy = options?.completedBy?.trim()
      commit((current) => ({
        ...current,
        formEntries: current.formEntries.map((f) => {
          if (f.id !== formEntryId) return f
          const next: FormEntry = {
            ...f,
            status,
            updatedAt: ts,
            history: [...f.history, { at: ts, by, action: `Status alterado para: ${status}` }],
          }
          if (status === "concluido") {
            next.completedDate = next.completedDate ?? ts.slice(0, 10)
            next.completedBy = next.completedBy ?? completedBy ?? by
          }
          return next
        }),
      }))
      const updated = db.formEntries.find((f) => f.id === formEntryId)
      if (updated) {
        fetch("/api/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "form", record: { ...updated, status, updatedAt: ts } }),
        }).catch(() => {})
      }
      return { ok: true }
    },
    [commit, db],
  )

  const value = useMemo<MockDbContextValue>(
    () => ({
      ready,
      db,
      reset,
      addProtocol,
      updateProtocol,
      addParticipant,
      updateParticipant,
      addVisit,
      updateVisit,
      addFormEntry,
      updateFormEntry,
      setFormStatus,
    }),
    [
      addFormEntry,
      addParticipant,
      addProtocol,
      addVisit,
      db,
      ready,
      reset,
      setFormStatus,
      updateFormEntry,
      updateParticipant,
      updateProtocol,
      updateVisit,
    ],
  )

  return <MockDbContext.Provider value={value}>{children}</MockDbContext.Provider>
}

export function useMockDb() {
  const ctx = useContext(MockDbContext)
  if (!ctx) throw new Error("useMockDb deve ser usado dentro de MockDbProvider")
  return ctx
}

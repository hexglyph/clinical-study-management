"use client"

import type React from "react"
import { MockDbProvider } from "@/components/mock-db-provider"

export default function Providers({ children }: { children: React.ReactNode }) {
  return <MockDbProvider>{children}</MockDbProvider>
}

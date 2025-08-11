"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { apiLogin, apiWhoAmI } from "./client-api"

export type Role = "admin" | "manager" | "employee"
export type ClientUser = {
  id: string
  name: string
  email: string
  department: string
  role: Role
}

const AuthCtx = createContext<{
  user: ClientUser | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  demoLogins: { email: string; password: string; role: string }[]
}>({
  user: null,
  login: async () => {},
  logout: () => {},
  demoLogins: [],
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null)
  const demoLogins = [
    { email: "admin@acme.test", password: "password", role: "admin" },
    { email: "mgr@acme.test", password: "password", role: "manager" },
    { email: "dev1@acme.test", password: "password", role: "employee" },
  ]

  useEffect(() => {
    apiWhoAmI()
      .then(setUser)
      .catch(() => setUser(null))
  }, [])

  const login = async (email: string, password: string) => {
    await apiLogin(email, password)
    const me = await apiWhoAmI()
    setUser(me)
  }
  const logout = () => {
    localStorage.removeItem("token")
    setUser(null)
    window.location.href = "/login"
  }

  return <AuthCtx.Provider value={{ user, login, logout, demoLogins }}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  return useContext(AuthCtx)
}

export function useAuthGuard(allowed: Role[] = ["admin", "manager", "employee"]) {
  const { user } = useAuth()
  const router = useRouter()
  useEffect(() => {
    if (!user) {
      apiWhoAmI()
        .then(() => {})
        .catch(() => router.push("/login"))
    } else if (!allowed.includes(user.role)) {
      router.push("/")
    }
  }, [user, router, allowed])
}

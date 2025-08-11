"use client"

export type ManpowerSummary = {
  date: string
  totalEmployees: number
  totalOnLeave: number
  byDepartment: { department: string; active: number; onLeave: number }[]
}
export type LeaveTrendPoint = { month: string; approvedDays: number; requests: number }

async function api(path: string, init?: RequestInit & { auth?: boolean }) {
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
  if (init?.auth !== false && token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(path, { ...init, headers })
  if (!res.ok) throw new Error(await res.text())
  const ct = res.headers.get("content-type") || ""
  return ct.includes("application/json") ? res.json() : res.text()
}

// Auth
export async function apiLogin(email: string, password: string) {
  const data = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }), auth: false })
  localStorage.setItem("token", data.token)
}
export async function apiWhoAmI() {
  return api("/api/auth/me")
}

// Dashboard
export async function fetchDashboard(): Promise<{ summary: ManpowerSummary; leaveTrend: LeaveTrendPoint[] }> {
  const [summary, leaveTrend] = await Promise.all([api("/api/manpower"), api("/api/reports/trend")])
  return { summary, leaveTrend }
}

// Users
export async function apiListUsers() {
  return api("/api/users") as Promise<any[]>
}
export async function apiCreateUser(body: any) {
  return api("/api/users", { method: "POST", body: JSON.stringify(body) })
}
export async function apiUpdateUser(id: string, body: any) {
  return api(`/api/users/${id}`, { method: "PUT", body: JSON.stringify(body) })
}
export async function apiDeleteUser(id: string) {
  return api(`/api/users/${id}`, { method: "DELETE" })
}

// Leave
export async function apiListLeave() {
  return api("/api/leave") as Promise<any[]>
}
export async function apiCreateLeave(body: any) {
  return api("/api/leave", { method: "POST", body: JSON.stringify(body) })
}
export async function apiApproveLeave(id: string) {
  return api(`/api/leave/${id}/approve`, { method: "POST", body: "{}" })
}
export async function apiRejectLeave(id: string) {
  return api(`/api/leave/${id}/reject`, { method: "POST", body: "{}" })
}

// Policies
export async function apiGetPolicies() {
  return api("/api/policies") as Promise<any[]>
}
export async function apiSavePolicies(rows: any[]) {
  return api("/api/policies", { method: "PUT", body: JSON.stringify(rows) })
}

// Reports
export async function apiGetReportSummary(params: { year: number; month: number }) {
  const q = new URLSearchParams({ year: String(params.year), month: String(params.month) })
  return api(`/api/reports/summary?${q}`) as Promise<any[]>
}
export async function downloadReport(params: { year: number; month: number; format: "csv" | "pdf" }) {
  const q = new URLSearchParams({ year: String(params.year), month: String(params.month), format: params.format })
  const token = localStorage.getItem("token")
  const res = await fetch(`/api/reports/export?${q}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
  if (!res.ok) throw new Error(await res.text())
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `leave-report-${params.year}-${String(params.month).padStart(2, "0")}.${params.format}`
  a.click()
  URL.revokeObjectURL(url)
}

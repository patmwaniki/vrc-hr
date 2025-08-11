import type { DB, User, LeaveRequest, Policy } from "./types"

const uid = () => crypto.randomUUID()
const todayISO = () => new Date().toISOString()

function daysBetweenInclusive(a: string, b: string) {
  const start = new Date(a)
  const end = new Date(b)
  const ms = Math.max(0, end.getTime() - start.getTime())
  return Math.floor(ms / (1000 * 60 * 60 * 24)) + 1
}

const seedUsers: User[] = [
  {
    id: uid(),
    name: "Alice Admin",
    email: "admin@acme.test",
    department: "HR",
    position: "HR Lead",
    role: "admin",
    startDate: "2020-01-01",
  },
  {
    id: uid(),
    name: "Mark Manager",
    email: "mgr@acme.test",
    department: "Engineering",
    position: "Eng Manager",
    role: "manager",
    startDate: "2021-05-10",
  },
  {
    id: uid(),
    name: "Dev One",
    email: "dev1@acme.test",
    department: "Engineering",
    position: "Developer",
    role: "employee",
    startDate: "2022-07-03",
  },
  {
    id: uid(),
    name: "Dev Two",
    email: "dev2@acme.test",
    department: "Engineering",
    position: "Developer",
    role: "employee",
    startDate: "2023-02-15",
  },
  {
    id: uid(),
    name: "Bob Biz",
    email: "biz@acme.test",
    department: "Sales",
    position: "AE",
    role: "employee",
    startDate: "2021-11-20",
  },
]

const seedPolicies: Policy[] = [
  { type: "annual", annualAllowance: 24, carryover: 5 },
  { type: "sick", annualAllowance: 10, carryover: 0 },
  { type: "unpaid", annualAllowance: 365, carryover: 0 },
]

const seedLeave: LeaveRequest[] = [
  {
    id: uid(),
    userId: seedUsers[2].id,
    type: "annual",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    days: 1,
    status: "approved",
    reason: "Personal",
    approverId: seedUsers[1].id,
    createdAt: todayISO(),
    updatedAt: todayISO(),
  },
  {
    id: uid(),
    userId: seedUsers[3].id,
    type: "sick",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    days: 1,
    status: "pending",
    reason: "Flu",
    approverId: null,
    createdAt: todayISO(),
    updatedAt: todayISO(),
  },
]

export function createMemoryDB(): DB {
  const users = [...seedUsers]
  const leave = [...seedLeave]
  let policies = [...seedPolicies]
  const audit: any[] = []

  return {
    users: {
      async list() {
        return users.slice().sort((a, b) => a.name.localeCompare(b.name))
      },
      async get(id) {
        return users.find((u) => u.id === id) || null
      },
      async findByEmail(email) {
        return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null
      },
      async create(u) {
        const nu = { ...u, id: uid() }
        users.unshift(nu)
        return nu
      },
      async update(id, patch) {
        const idx = users.findIndex((u) => u.id === id)
        if (idx === -1) throw new Error("User not found")
        users[idx] = { ...users[idx], ...patch }
        return users[idx]
      },
      async delete(id) {
        const idx = users.findIndex((u) => u.id === id)
        if (idx !== -1) users.splice(idx, 1)
      },
    },
    leave: {
      async list() {
        return leave.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      },
      async byUser(userId) {
        return leave.filter((l) => l.userId === userId)
      },
      async create(l) {
        const days = daysBetweenInclusive(l.startDate, l.endDate)
        const nl: LeaveRequest = {
          id: uid(),
          createdAt: todayISO(),
          updatedAt: todayISO(),
          status: l.status || "pending",
          days,
          ...l,
          approverId: l.approverId || null,
        }
        leave.unshift(nl)
        return nl
      },
      async update(id, patch) {
        const idx = leave.findIndex((x) => x.id === id)
        if (idx === -1) throw new Error("Leave not found")
        leave[idx] = { ...leave[idx], ...patch, updatedAt: todayISO() }
        return leave[idx]
      },
      async get(id) {
        return leave.find((x) => x.id === id) || null
      },
    },
    policies: {
      async get() {
        return policies
      },
      async set(p) {
        policies = p
      },
    },
    audit: {
      async record(entry) {
        audit.push({ id: uid(), createdAt: todayISO(), ...entry })
      },
      async list() {
        return audit.slice().reverse()
      },
    },
    summary: {
      async manpowerToday() {
        const today = new Date().toISOString().slice(0, 10)
        const approvedToday = leave.filter((l) => l.status === "approved" && l.startDate <= today && l.endDate >= today)
        const byDept: Record<string, { active: number; onLeave: number }> = {}
        for (const u of users) {
          byDept[u.department] ??= { active: 0, onLeave: 0 }
          const isOnLeave = approvedToday.some((l) => l.userId === u.id)
          if (isOnLeave) byDept[u.department].onLeave++
          else byDept[u.department].active++
        }
        const byDepartment = Object.entries(byDept).map(([department, v]) => ({ department, ...v }))
        return { totalEmployees: users.length, totalOnLeave: approvedToday.length, byDepartment }
      },
      async leaveTrend12m() {
        const now = new Date()
        const result = []
        for (let i = 11; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
          const y = d.getFullYear()
          const m = String(d.getMonth() + 1).padStart(2, "0")
          const monthStr = `${y}-${m}`
          const monthLeaves = leave.filter((l) => l.createdAt.startsWith(monthStr))
          const approvedDays = monthLeaves.filter((l) => l.status === "approved").reduce((acc, l) => acc + l.days, 0)
          result.push({ month: monthStr, approvedDays, requests: monthLeaves.length })
        }
        return result
      },
      async monthlySummary(year: number, month: number) {
        const ym = `${year}-${String(month).padStart(2, "0")}`
        const rows: Record<string, { approvedDays: number; requests: number; employee: string; department: string }> =
          {}
        for (const l of leave.filter((x) => x.createdAt.startsWith(ym))) {
          const u = users.find((x) => x.id === l.userId)
          if (!u) continue
          rows[u.id] ??= { employee: u.name, department: u.department, approvedDays: 0, requests: 0 }
          rows[u.id].requests++
          if (l.status === "approved") rows[u.id].approvedDays += l.days
        }
        return Object.values(rows)
      },
    },
  }
}

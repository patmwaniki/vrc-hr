export type User = {
  id: string
  name: string
  email: string
  department: string
  position: string
  role: "admin" | "manager" | "employee"
  startDate: string
}

export type LeaveRequest = {
  id: string
  userId: string
  type: "annual" | "sick" | "unpaid"
  startDate: string
  endDate: string
  days: number
  status: "pending" | "approved" | "rejected" | "cancelled"
  reason?: string
  approverId?: string | null
  createdAt: string
  updatedAt: string
}

export type Policy = {
  type: string
  annualAllowance: number
  carryover: number
}

export type AuditLog = {
  id: string
  actorId: string
  action: string
  targetType: string
  targetId: string
  metadata?: any
  createdAt: string
}

export type DepartmentSummary = { department: string; active: number; onLeave: number }

export interface DB {
  users: {
    list(): Promise<User[]>
    get(id: string): Promise<User | null>
    findByEmail(email: string): Promise<User | null>
    create(u: Omit<User, "id">): Promise<User>
    update(id: string, patch: Partial<User>): Promise<User>
    delete(id: string): Promise<void>
  }
  leave: {
    list(): Promise<LeaveRequest[]>
    byUser(userId: string): Promise<LeaveRequest[]>
    create(
      l: Omit<LeaveRequest, "id" | "createdAt" | "updatedAt" | "status" | "days"> & { status?: LeaveRequest["status"] },
    ): Promise<LeaveRequest>
    update(id: string, patch: Partial<LeaveRequest>): Promise<LeaveRequest>
    get(id: string): Promise<LeaveRequest | null>
  }
  policies: {
    get(): Promise<Policy[]>
    set(p: Policy[]): Promise<void>
  }
  audit: {
    record(entry: Omit<AuditLog, "id" | "createdAt">): Promise<void>
    list(): Promise<AuditLog[]>
  }
  summary: {
    manpowerToday(): Promise<{ totalEmployees: number; totalOnLeave: number; byDepartment: DepartmentSummary[] }>
    leaveTrend12m(): Promise<{ month: string; approvedDays: number; requests: number }[]>
    monthlySummary(
      year: number,
      month: number,
    ): Promise<{ employee: string; department: string; approvedDays: number; requests: number }[]>
  }
}

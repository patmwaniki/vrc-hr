export type Role = "admin" | "manager" | "employee"

export function canManageUsers(role: Role) {
  return role === "admin" || role === "manager"
}
export function canApprove(role: Role) {
  return role === "admin" || role === "manager"
}

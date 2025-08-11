import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"
import { readBearer, verifyToken } from "@/lib/jwt"
import { canApprove } from "@/lib/rbac"

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const token = readBearer(req)
  const payload = await verifyToken<{ sub: string; role: string }>(token || undefined)
  if (!payload || !canApprove(payload.role as any)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const db = getDB()
  const updated = await db.leave.update(params.id, { status: "approved", approverId: payload.sub })
  await db.audit.record({ actorId: payload.sub, action: "leave.approve", targetType: "leave", targetId: params.id })
  const u = await db.users.get(updated.userId)
  return NextResponse.json({ ...updated, userName: u?.name || "", department: u?.department || "" })
}

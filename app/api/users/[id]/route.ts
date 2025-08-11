import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"
import { parseBody, userUpdateSchema } from "@/lib/validation"
import { readBearer, verifyToken } from "@/lib/jwt"
import { canManageUsers } from "@/lib/rbac"

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const token = readBearer(req)
  const payload = await verifyToken<{ role: string; sub: string }>(token || undefined)
  if (!payload || !canManageUsers(payload.role as any))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const patch = await parseBody(req, userUpdateSchema)
  const db = getDB()
  const updated = await db.users.update(params.id, patch)
  await db.audit.record({
    actorId: payload.sub,
    action: "user.update",
    targetType: "user",
    targetId: params.id,
    metadata: patch,
  })
  return NextResponse.json(updated)
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const token = readBearer(req)
  const payload = await verifyToken<{ role: string; sub: string }>(token || undefined)
  if (!payload || !canManageUsers(payload.role as any))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const db = getDB()
  await db.users.delete(params.id)
  await db.audit.record({ actorId: payload.sub, action: "user.delete", targetType: "user", targetId: params.id })
  return NextResponse.json({ ok: true })
}

import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"
import { parseBody, userCreateSchema } from "@/lib/validation"
import { readBearer, verifyToken } from "@/lib/jwt"
import { canManageUsers } from "@/lib/rbac"

export async function GET() {
  const db = getDB()
  const data = await db.users.list()
  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const token = readBearer(req)
  const payload = await verifyToken<{ role: string; sub: string }>(token || undefined)
  if (!payload || !canManageUsers(payload.role as any))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const body = await parseBody(req, userCreateSchema)
  const db = getDB()
  const created = await db.users.create(body)
  await db.audit.record({
    actorId: payload.sub,
    action: "user.create",
    targetType: "user",
    targetId: created.id,
    metadata: { email: created.email },
  })
  return NextResponse.json(created)
}

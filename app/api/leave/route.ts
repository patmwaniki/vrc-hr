import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"
import { leaveCreateSchema, parseBody } from "@/lib/validation"
import { readBearer, verifyToken } from "@/lib/jwt"

export async function GET() {
  const db = getDB()
  const data = await db.leave.list()
  // enrich with user names
  const users = await db.users.list()
  const resp = data.map((r) => {
    const u = users.find((x) => x.id === r.userId)
    return { ...r, userName: u?.name || "Unknown", department: u?.department || "" }
  })
  return NextResponse.json(resp)
}

export async function POST(req: Request) {
  const token = readBearer(req)
  const payload = await verifyToken<{ sub: string }>(token || undefined)
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const body = await parseBody(req, leaveCreateSchema)
  const db = getDB()
  const created = await db.leave.create({ userId: payload.sub, ...body })
  await db.audit.record({
    actorId: payload.sub,
    action: "leave.request",
    targetType: "leave",
    targetId: created.id,
    metadata: body,
  })
  const u = await db.users.get(payload.sub)
  return NextResponse.json({
    ...created,
    userName: u?.name || "Me",
    department: u?.department || "",
  })
}

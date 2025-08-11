import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"
import { parseBody, policiesSchema } from "@/lib/validation"
import { readBearer, verifyToken } from "@/lib/jwt"

export async function GET() {
  const db = getDB()
  return NextResponse.json(await db.policies.get())
}

export async function PUT(req: Request) {
  const token = readBearer(req)
  const payload = await verifyToken<{ role: string }>(token || undefined)
  if (!payload || payload.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const body = await parseBody(req, policiesSchema)
  const db = getDB()
  await db.policies.set(body)
  return NextResponse.json({ ok: true })
}

import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"
import { readBearer, verifyToken } from "@/lib/jwt"

export async function GET(req: Request) {
  const token = readBearer(req)
  const payload = await verifyToken<{ sub: string }>(token || undefined)
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const db = getDB()
  const user = await db.users.get(payload.sub)
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(user)
}

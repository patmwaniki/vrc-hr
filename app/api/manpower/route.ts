import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"

export async function GET() {
  const db = getDB()
  const m = await db.summary.manpowerToday()
  const today = new Date().toISOString().slice(0, 10)
  return NextResponse.json({ date: today, ...m })
}

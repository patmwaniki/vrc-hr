import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"

export async function GET() {
  const db = getDB()
  const data = await db.summary.leaveTrend12m()
  return NextResponse.json(data)
}

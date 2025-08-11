import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const year = Number.parseInt(searchParams.get("year") || `${new Date().getFullYear()}`)
  const month = Number.parseInt(searchParams.get("month") || `${new Date().getMonth() + 1}`)
  const db = getDB()
  const data = await db.summary.monthlySummary(year, month)
  return NextResponse.json(data)
}

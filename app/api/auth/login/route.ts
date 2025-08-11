import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"
import { signToken } from "@/lib/jwt"
import { loginSchema, parseBody } from "@/lib/validation"

export async function POST(req: Request) {
  const { email, password } = await parseBody(req, loginSchema)
  // Demo auth: password === "password"
  if (password !== "password") return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })

  const db = getDB()
  const user = await db.users.findByEmail(email)
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

  const token = await signToken({ sub: user.id, role: user.role })
  return NextResponse.json({ token })
}

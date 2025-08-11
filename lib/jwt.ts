import { SignJWT, jwtVerify } from "jose"

const alg = "HS256"
function getSecret() {
  const secret = process.env.JWT_SECRET || "dev-secret-not-for-production"
  return new TextEncoder().encode(secret)
}

export async function signToken(payload: object, expiresIn = "7d") {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecret())
}

export async function verifyToken<T = any>(token?: string): Promise<T | null> {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return payload as T
  } catch {
    return null
  }
}

export function readBearer(req: Request) {
  const auth = req.headers.get("authorization") || ""
  return auth.toLowerCase().startsWith("bearer ") ? auth.slice(7) : null
}

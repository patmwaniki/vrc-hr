import { createMemoryDB } from "./memory"
import type { DB } from "./types"

// Placeholder for Postgres adapter. If DATABASE_URL exists, you can swap to a Neon-backed implementation.
export function getDB(): DB {
  // In this Next.js demo environment, default to in-memory
  return createMemoryDB()
}

import { z } from "zod"

export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(3) })

export const userCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  department: z.string().min(1),
  position: z.string().min(1),
  role: z.enum(["admin", "manager", "employee"]).default("employee"),
  startDate: z.string().min(1),
})

export const userUpdateSchema = userCreateSchema.partial()

export const leaveCreateSchema = z.object({
  type: z.enum(["annual", "sick", "unpaid"]),
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().optional(),
})

export const policiesSchema = z.array(
  z.object({ type: z.string(), annualAllowance: z.number(), carryover: z.number() }),
)

export function parseBody<T>(req: Request, schema: z.ZodSchema<T>): Promise<T> {
  return req.json().then((j) => schema.parse(j))
}

"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UsersTable, type UserRow } from "@/components/users-table"
import { useToast } from "@/hooks/use-toast"
import { useAuthGuard } from "@/lib/client-auth"
import { apiCreateUser, apiDeleteUser, apiListUsers, apiUpdateUser } from "@/lib/client-api"

export default function UsersPage() {
  useAuthGuard(["admin", "manager"])
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<UserRow[]>([])

  const [form, setForm] = useState({
    name: "",
    email: "",
    department: "Engineering",
    position: "",
    role: "employee",
    startDate: new Date().toISOString().slice(0, 10),
  })

  useEffect(() => {
    apiListUsers().then((u) => {
      setUsers(u)
      setLoading(false)
    })
  }, [])

  const onCreate = async () => {
    const created = await apiCreateUser(form)
    setUsers((prev) => [created, ...prev])
    toast({ title: "User created" })
  }

  const onUpdate = async (id: string, patch: Partial<UserRow>) => {
    const updated = await apiUpdateUser(id, patch)
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)))
    toast({ title: "User updated" })
  }

  const onDelete = async (id: string) => {
    await apiDeleteUser(id)
    setUsers((prev) => prev.filter((u) => u.id !== id))
    toast({ title: "User removed" })
  }

  return (
    <div className="p-4">
      <h1 className="mb-4 text-xl font-semibold">Users</h1>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Add Employee</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Department</Label>
            <Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Position</Label>
            <Input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employee">Employee</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Start Date</Label>
            <Input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div className="md:col-span-2">
            <Button onClick={onCreate}>Add Employee</Button>
          </div>
        </CardContent>
      </Card>

      <UsersTable rows={users} loading={loading} onUpdate={onUpdate} onDelete={onDelete} />
    </div>
  )
}

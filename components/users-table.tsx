"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export type UserRow = {
  id: string
  name: string
  email: string
  department: string
  position: string
  role: "admin" | "manager" | "employee"
  startDate: string
}

export function UsersTable({
  rows,
  loading,
  onUpdate,
  onDelete,
}: {
  rows: UserRow[]
  loading?: boolean
  onUpdate: (id: string, patch: Partial<UserRow>) => void
  onDelete: (id: string) => void
}) {
  const [editId, setEditId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Partial<UserRow>>({})

  if (loading) return <Card className="p-4">Loading...</Card>

  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Position</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Start</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => {
            const isEditing = editId === r.id
            return (
              <TableRow key={r.id}>
                <TableCell>
                  {isEditing ? (
                    <Input defaultValue={r.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                  ) : (
                    r.name
                  )}
                </TableCell>
                <TableCell>
                  {isEditing ? (
                    <Input defaultValue={r.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                  ) : (
                    r.email
                  )}
                </TableCell>
                <TableCell>
                  {isEditing ? (
                    <Input
                      defaultValue={r.department}
                      onChange={(e) => setDraft({ ...draft, department: e.target.value })}
                    />
                  ) : (
                    r.department
                  )}
                </TableCell>
                <TableCell>
                  {isEditing ? (
                    <Input
                      defaultValue={r.position}
                      onChange={(e) => setDraft({ ...draft, position: e.target.value })}
                    />
                  ) : (
                    r.position
                  )}
                </TableCell>
                <TableCell className="capitalize">
                  {isEditing ? (
                    <Select defaultValue={r.role} onValueChange={(v) => setDraft({ ...draft, role: v as any })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="employee">Employee</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    r.role
                  )}
                </TableCell>
                <TableCell>
                  {isEditing ? (
                    <Input
                      type="date"
                      defaultValue={r.startDate.slice(0, 10)}
                      onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                    />
                  ) : (
                    new Date(r.startDate).toLocaleDateString()
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {isEditing ? (
                    <>
                      <Button
                        size="sm"
                        className="mr-2"
                        onClick={() => {
                          onUpdate(r.id, draft)
                          setEditId(null)
                          setDraft({})
                        }}
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditId(null)
                          setDraft({})
                        }}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mr-2 bg-transparent"
                        onClick={() => setEditId(r.id)}
                      >
                        Edit
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => onDelete(r.id)}>
                        Delete
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import { useAuth, useAuthGuard } from "@/lib/client-auth"
import { apiApproveLeave, apiCreateLeave, apiListLeave, apiRejectLeave } from "@/lib/client-api"

type LeaveRequestRow = {
  id: string
  userId: string
  userName: string
  department: string
  type: string
  startDate: string
  endDate: string
  days: number
  status: "pending" | "approved" | "rejected" | "cancelled"
  reason?: string
}

export default function LeavePage() {
  useAuthGuard()
  const { user } = useAuth()
  const { toast } = useToast()
  const [requests, setRequests] = useState<LeaveRequestRow[]>([])
  const [form, setForm] = useState({
    type: "annual",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    reason: "",
  })

  useEffect(() => {
    apiListLeave().then(setRequests)
  }, [])

  const myRequests = useMemo(() => requests.filter((r) => r.userId === user?.id), [requests, user?.id])
  const pendingForMe = useMemo(() => {
    if (!user) return []
    if (user.role === "admin") return requests.filter((r) => r.status === "pending")
    if (user.role === "manager")
      return requests.filter((r) => r.status === "pending" && r.department === user.department)
    return []
  }, [requests, user])

  const submit = async () => {
    const created = await apiCreateLeave(form)
    setRequests((prev) => [created, ...prev])
    toast({ title: "Leave requested", description: "Awaiting approval" })
  }

  const approve = async (id: string) => {
    const updated = await apiApproveLeave(id)
    setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)))
    toast({ title: "Leave approved" })
  }

  const reject = async (id: string) => {
    const updated = await apiRejectLeave(id)
    setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)))
    toast({ title: "Leave rejected" })
  }

  return (
    <div className="space-y-6 p-4">
      <h1 className="text-xl font-semibold">Leave</h1>

      <Card>
        <CardHeader>
          <CardTitle>Request Leave</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="annual">Annual</SelectItem>
                <SelectItem value="sick">Sick</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Start</Label>
            <Input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>End</Label>
            <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <div className="space-y-2 md:col-span-4">
            <Label>Reason</Label>
            <Input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          </div>
          <div className="md:col-span-4">
            <Button onClick={submit}>Submit</Button>
          </div>
        </CardContent>
      </Card>

      {(user?.role === "admin" || user?.role === "manager") && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingForMe.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.userName}</TableCell>
                    <TableCell>{r.department}</TableCell>
                    <TableCell className="capitalize">{r.type}</TableCell>
                    <TableCell>
                      {new Date(r.startDate).toLocaleDateString()} - {new Date(r.endDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{r.days}</TableCell>
                    <TableCell className="capitalize">{r.status}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" className="mr-2" onClick={() => approve(r.id)}>
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => reject(r.id)}>
                        Reject
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>My Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myRequests.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="capitalize">{r.type}</TableCell>
                  <TableCell>
                    {new Date(r.startDate).toLocaleDateString()} - {new Date(r.endDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{r.days}</TableCell>
                  <TableCell className="capitalize">{r.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

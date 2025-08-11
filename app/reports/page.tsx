"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuthGuard } from "@/lib/client-auth"
import { apiGetReportSummary, downloadReport } from "@/lib/client-api"

type SummaryRow = { employee: string; department: string; approvedDays: number; requests: number }

export default function ReportsPage() {
  useAuthGuard(["admin", "manager"])
  const [year, setYear] = useState<number>(new Date().getFullYear())
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1)
  const [rows, setRows] = useState<SummaryRow[]>([])

  useEffect(() => {
    apiGetReportSummary({ year, month }).then(setRows)
  }, [year, month])

  return (
    <div className="p-4">
      <h1 className="mb-4 text-xl font-semibold">Reports</h1>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-4">
          <div className="space-y-2">
            <Label>Year</Label>
            <Input
              type="number"
              value={year}
              onChange={(e) => setYear(Number.parseInt(e.target.value || `${new Date().getFullYear()}`))}
            />
          </div>
          <div className="space-y-2">
            <Label>Month</Label>
            <Select value={String(month)} onValueChange={(v) => setMonth(Number.parseInt(v))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }).map((_, i) => (
                  <SelectItem key={i + 1} value={String(i + 1)}>
                    {new Date(0, i).toLocaleString(undefined, { month: "long" })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Export</Label>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => downloadReport({ year, month, format: "csv" })}>
                CSV
              </Button>
              <Button onClick={() => downloadReport({ year, month, format: "pdf" })}>PDF</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-2 text-left">Employee</th>
                  <th className="p-2 text-left">Department</th>
                  <th className="p-2 text-right">Approved Days</th>
                  <th className="p-2 text-right">Requests</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="p-2">{r.employee}</td>
                    <td className="p-2">{r.department}</td>
                    <td className="p-2 text-right tabular-nums">{r.approvedDays}</td>
                    <td className="p-2 text-right tabular-nums">{r.requests}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

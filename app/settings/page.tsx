"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthGuard } from "@/lib/client-auth"
import { apiGetPolicies, apiSavePolicies } from "@/lib/client-api"
import { useToast } from "@/hooks/use-toast"

type PolicyRow = { type: string; annualAllowance: number; carryover: number }

export default function SettingsPage() {
  useAuthGuard(["admin"])
  const [rows, setRows] = useState<PolicyRow[]>([])
  const { toast } = useToast()

  useEffect(() => {
    apiGetPolicies().then(setRows)
  }, [])

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-semibold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Leave Policies</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {rows.map((r, idx) => (
            <div key={r.type} className="grid gap-2 rounded-md border p-3 md:grid-cols-3">
              <div>
                <Label>Type</Label>
                <Input value={r.type} disabled />
              </div>
              <div>
                <Label>Annual Allowance (days)</Label>
                <Input
                  type="number"
                  value={r.annualAllowance}
                  onChange={(e) => {
                    const v = Number.parseInt(e.target.value || "0")
                    setRows((prev) => prev.map((x, i) => (i === idx ? { ...x, annualAllowance: v } : x)))
                  }}
                />
              </div>
              <div>
                <Label>Carryover (days)</Label>
                <Input
                  type="number"
                  value={r.carryover}
                  onChange={(e) => {
                    const v = Number.parseInt(e.target.value || "0")
                    setRows((prev) => prev.map((x, i) => (i === idx ? { ...x, carryover: v } : x)))
                  }}
                />
              </div>
            </div>
          ))}
          <Button
            onClick={async () => {
              await apiSavePolicies(rows)
              toast({ title: "Policies saved" })
            }}
          >
            Save
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

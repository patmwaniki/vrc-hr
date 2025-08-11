"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  Cell,
} from "recharts"
import { type ManpowerSummary, type LeaveTrendPoint, fetchDashboard } from "@/lib/client-api"
import { useAuthGuard } from "@/lib/client-auth"
import { Skeleton } from "@/components/ui/skeleton"

const COLORS = ["#16a34a", "#f59e0b", "#ef4444", "#0ea5e9", "#a78bfa", "#22c55e"]

export default function DashboardPage() {
  useAuthGuard() // require login
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState<ManpowerSummary | null>(null)
  const [leaveTrend, setLeaveTrend] = useState<LeaveTrendPoint[]>([])

  useEffect(() => {
    fetchDashboard().then(({ summary, leaveTrend }) => {
      setSummary(summary)
      setLeaveTrend(leaveTrend)
      setLoading(false)
    })
  }, [])

  const pieData = useMemo(
    () =>
      (summary?.byDepartment ?? []).map((d) => ({
        name: d.department,
        value: d.active,
      })),
    [summary],
  )

  return (
    <div className="p-4">
      <div className="mb-4">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">At-a-glance leave and manpower overview</p>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-[240px]" />
          <Skeleton className="h-[240px]" />
          <Skeleton className="h-[240px]" />
          <Skeleton className="h-[360px] md:col-span-2" />
          <Skeleton className="h-[360px]" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Today&apos;s Manpower</CardTitle>
            </CardHeader>
            <CardContent className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie dataKey="value" data={pieData} innerRadius={50} outerRadius={80} paddingAngle={2} label>
                    {pieData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Leaves Today</CardTitle>
            </CardHeader>
            <CardContent className="flex h-[240px] items-center justify-center">
              <div className="text-center">
                <div className="text-4xl font-bold tabular-nums">{summary?.totalOnLeave ?? 0}</div>
                <div className="text-sm text-muted-foreground">Employees currently on leave</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Employees</CardTitle>
            </CardHeader>
            <CardContent className="flex h-[240px] items-center justify-center">
              <div className="text-center">
                <div className="text-4xl font-bold tabular-nums">{summary?.totalEmployees ?? 0}</div>
                <div className="text-sm text-muted-foreground">Across all departments</div>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Leave Trend (last 12 months)</CardTitle>
            </CardHeader>
            <CardContent className="h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={leaveTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="approvedDays" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="requests" stroke="#16a34a" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Department Activity</CardTitle>
            </CardHeader>
            <CardContent className="h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary?.byDepartment ?? []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="active" stackId="a" fill="#16a34a" />
                  <Bar dataKey="onLeave" stackId="a" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="mt-6">
        <Tabs defaultValue="notes">
          <TabsList>
            <TabsTrigger value="notes">Notes</TabsTrigger>
            <TabsTrigger value="help">Help</TabsTrigger>
          </TabsList>
          <TabsContent value="notes" className="text-sm text-muted-foreground">
            Configure leave policies under Settings. Managers can approve leave for their department; Admins have full
            access. CSV/PDF exports are in Reports.
          </TabsContent>
          <TabsContent value="help" className="text-sm text-muted-foreground">
            Tip: Keep employee departments accurate to ensure manpower calculations are correct.
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

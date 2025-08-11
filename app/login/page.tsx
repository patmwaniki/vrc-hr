"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/client-auth"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const { login, demoLogins } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const router = useRouter()

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button
            className="w-full"
            onClick={async () => {
              await login(email, password)
              router.push("/")
            }}
          >
            Sign in
          </Button>

          <div className="pt-2 text-xs text-muted-foreground">
            Demo users:
            <ul className="mt-2 space-y-1">
              {demoLogins.map((d) => (
                <li key={d.email}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await login(d.email, d.password)
                      router.push("/")
                    }}
                    className="w-full justify-start"
                  >
                    {d.email} — {d.role}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

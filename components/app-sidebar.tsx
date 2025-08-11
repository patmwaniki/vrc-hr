"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  LogOut,
  Users,
  CalendarCheck2,
  BarChart3,
  FileLineChartIcon as FileChartLine,
  Settings,
  PanelLeft,
} from "lucide-react"
import { useAuth } from "@/lib/client-auth"

const nav = [
  { title: "Dashboard", href: "/", icon: BarChart3 },
  { title: "Leave", href: "/leave", icon: CalendarCheck2 },
  { title: "Users", href: "/users", icon: Users, roles: ["admin", "manager"] as const },
  { title: "Reports", href: "/reports", icon: FileChartLine },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    // Collapsible + inset layout per shadcn Sidebar guidance [^1]
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="px-2 py-2">
        <div className="flex items-center gap-2 rounded-md bg-muted/60 px-2 py-2">
          <div className="flex size-8 items-center justify-center rounded-md bg-foreground text-background shadow-sm">
            <PanelLeft className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold">HR Console</span>
              <Badge variant="outline" className="text-[10px]">
                v1.0
              </Badge>
            </div>
            <span className="truncate text-xs text-muted-foreground">Leave & Manpower</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav
                .filter((n) => !n.roles || (user && n.roles.includes(user.role as any)))
                .map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={pathname === item.href}>
                      <Link href={item.href}>
                        <item.icon className="mr-2 size-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent className="px-2 text-sm">
            {user ? (
              <div className="space-y-2">
                <div className="rounded-md border p-2">
                  <div className="font-medium">{user.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">{user.role}</div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" asChild>
                    <Link href="/settings">
                      <Settings className="mr-2 size-4" />
                      Settings
                    </Link>
                  </Button>
                  <Button size="sm" variant="destructive" onClick={logout}>
                    <LogOut className="mr-2 size-4" />
                    Logout
                  </Button>
                </div>
              </div>
            ) : (
              <Button size="sm" asChild className="w-full">
                <Link href="/login">Login</Link>
              </Button>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-2">
        <SidebarTrigger aria-label="Toggle sidebar" />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}

"use client"

import {
  LayoutDashboard,
  Users,
  Mail,
  Globe,
  Activity,
  Key,
  Sliders,
  FileText,
  ShieldAlert,
  HeartPulse,
} from "lucide-react"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import Link from "next/link"
import { usePathname } from "next/navigation"

const coreItems = [
  {
    title: "Overview",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Users",
    url: "/dashboard#users",
    icon: Users,
  },
  {
    title: "Mailboxes",
    url: "/dashboard#mailboxes",
    icon: Mail,
  },
  {
    title: "Domains",
    url: "/dashboard#domains",
    icon: Globe,
  },
]

const operationsItems = [
  {
    title: "Delivery Monitoring",
    url: "/dashboard#delivery",
    icon: Activity,
  },
  {
    title: "API Usage",
    url: "/dashboard#api-usage",
    icon: Key,
  },
  {
    title: "Provider Config",
    url: "/dashboard#providers",
    icon: Sliders,
  },
  {
    title: "System Logs",
    url: "/dashboard#logs",
    icon: FileText,
  },
  {
    title: "Abuse Detection",
    url: "/dashboard#abuse",
    icon: ShieldAlert,
  },
  {
    title: "System Health",
    url: "/dashboard#health",
    icon: HeartPulse,
  },
]

export function NavMain() {
  const pathname = usePathname()

  return (
    <>
      <SidebarGroup>
        <SidebarGroupLabel>Platform</SidebarGroupLabel>
        <SidebarMenu>
          {coreItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild tooltip={item.title} isActive={pathname === item.url}>
                <Link href={item.url}>
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>

      <SidebarGroup>
        <SidebarGroupLabel>Operations & Security</SidebarGroupLabel>
        <SidebarMenu>
          {operationsItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild tooltip={item.title}>
                <Link href={item.url}>
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>
    </>
  )
}

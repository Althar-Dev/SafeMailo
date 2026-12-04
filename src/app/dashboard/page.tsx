"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Users,
  Mail,
  Globe,
  Activity,
  Key,
  Sliders,
  FileText,
  ShieldAlert,
  HeartPulse,
  Database,
} from "lucide-react"

const adminModules = [
  {
    id: "users",
    title: "User Management",
    description: "Manage Firebase Auth accounts and Firestore user profiles & roles.",
    source: "Firebase Auth + Firestore",
    icon: Users,
  },
  {
    id: "mailboxes",
    title: "Mailbox Management",
    description: "Manage domain sender identities, quotas, and mailbox isolation.",
    source: "PostgreSQL Neon",
    icon: Mail,
  },
  {
    id: "domains",
    title: "Domain Management",
    description: "Audit custom domains, TXT/MX/SPF/DKIM/DMARC DNS verification status.",
    source: "PostgreSQL Neon",
    icon: Globe,
  },
  {
    id: "delivery",
    title: "Email Delivery Monitoring",
    description: "Track queued, delivered, bounced, and failed inbound/outbound messages.",
    source: "Workers + Neon",
    icon: Activity,
  },
  {
    id: "api-usage",
    title: "API Usage Monitoring",
    description: "Inspect developer REST API request rates, active keys, and rate limits.",
    source: "Workers + Neon",
    icon: Key,
  },
  {
    id: "providers",
    title: "Provider Configuration",
    description: "Check outbound/inbound adapter health and required environment secrets.",
    source: "Cloudflare Workers",
    icon: Sliders,
  },
  {
    id: "logs",
    title: "System Logs",
    description: "Review immutable audit trails and worker execution logs.",
    source: "PostgreSQL Neon",
    icon: FileText,
  },
  {
    id: "abuse",
    title: "Abuse Detection",
    description: "Monitor spam complaints, bounce spikes, and suspicious sending patterns.",
    source: "Workers + Queues",
    icon: ShieldAlert,
  },
  {
    id: "health",
    title: "System Health",
    description: "Verify connectivity across Firestore, Neon PostgreSQL, R2, and email adapters.",
    source: "Infrastructure",
    icon: HeartPulse,
  },
]

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-headline text-2xl font-bold tracking-tight">Admin Overview</h1>
          <p className="text-sm text-muted-foreground">
            Centralized administration for SafeMailo infrastructure, mailboxes, and API operations.
          </p>
        </div>
        <Badge variant="outline" className="w-fit gap-1.5 text-xs">
          <Database className="h-3.5 w-3.5 text-primary" />
          Users: Firestore · Platform Data: PostgreSQL Neon
        </Badge>
      </div>

      <Card className="border-border bg-muted/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Backend Integration Required</CardTitle>
          <CardDescription className="text-xs">
            Live metrics and administrative actions will populate here once Cloudflare Workers and PostgreSQL Neon
            admin endpoints are connected with role-based access control.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {adminModules.map((mod) => (
          <Card key={mod.id} id={mod.id} className="border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <mod.icon className="h-4 w-4" />
                </div>
                <Badge variant="secondary" className="text-[10px] font-code">
                  {mod.source}
                </Badge>
              </div>
              <CardTitle className="text-base font-semibold pt-2">{mod.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground leading-relaxed">{mod.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

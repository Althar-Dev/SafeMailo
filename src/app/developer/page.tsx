
"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Code, Key, Globe, Activity, Terminal, ExternalLink, Copy } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function DeveloperPage() {
  return (
    <div className="max-w-6xl mx-auto py-10 px-4 space-y-10 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-headline font-bold mb-2">Developer Hub</h1>
          <p className="text-muted-foreground text-lg">Build, automate, and scale your email operations with the SafeMailo API.</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Terminal className="h-4 w-4" />
          View Documentation
          <ExternalLink className="h-3 w-3" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/5 border-primary/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-primary">
              <Activity className="h-4 w-4" />
              API Requests (24h)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">12,842</div>
            <p className="text-xs text-muted-foreground mt-1">+14% from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground">
              <Globe className="h-4 w-4" />
              Active Domains
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">4</div>
            <p className="text-xs text-muted-foreground mt-1">All systems verified</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground">
              <Key className="h-4 w-4" />
              Active Keys
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">2</div>
            <p className="text-xs text-muted-foreground mt-1">Last used 5 mins ago</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="keys" className="space-y-6">
        <TabsList className="bg-slate-100 dark:bg-slate-900 p-1">
          <TabsTrigger value="keys" className="gap-2"><Key className="h-4 w-4" /> API Keys</TabsTrigger>
          <TabsTrigger value="domains" className="gap-2"><Globe className="h-4 w-4" /> Domains</TabsTrigger>
          <TabsTrigger value="webhooks" className="gap-2"><Code className="h-4 w-4" /> Webhooks</TabsTrigger>
        </TabsList>

        <TabsContent value="keys" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>API Access Keys</CardTitle>
                  <CardDescription>Use these keys to authenticate your requests to the SafeMailo REST API.</CardDescription>
                </div>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Generate New Key
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "Production App", key: "sk_live_....4f21", created: "Oct 12, 2023", lastUsed: "5 mins ago" },
                  { name: "Staging Test", key: "sk_test_....a92k", created: "Nov 01, 2023", lastUsed: "2 days ago" },
                ].map((key) => (
                  <div key={key.name} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{key.name}</span>
                        <Badge variant="outline" className="text-[10px] uppercase">Active</Badge>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                        {key.key}
                        <Copy className="h-3 w-3 cursor-pointer hover:text-primary" />
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-xs text-muted-foreground">Created: {key.created}</div>
                      <div className="text-xs text-muted-foreground">Last used: {key.lastUsed}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="domains" className="space-y-4">
          <Card>
            <CardHeader>
               <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Connected Domains</CardTitle>
                  <CardDescription>Manage domains used for sending and receiving emails.</CardDescription>
                </div>
                <Button variant="outline" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Domain
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg bg-slate-50/50 dark:bg-slate-900/20">
                <Globe className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">No domains yet</h3>
                <p className="text-sm text-muted-foreground max-w-xs mt-2">Connect your first domain to start sending emails from your own identity.</p>
                <Button className="mt-6">Get Started</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function Plus({ className }: { className?: string }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
}

"use client"

import { useCallback, useEffect, useState } from "react"
import {
  Globe,
  Plus,
  Search,
  MoreVertical,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  Trash2,
  ExternalLink,
  ChevronRight,
  RefreshCcw,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useUser } from "@/firebase"
import { useToast } from "@/hooks/use-toast"
import {
  createDomain,
  deleteDomain,
  listDomains,
  type DomainDto,
} from "@/lib/safemailo-api"
import Link from "next/link"

export default function DomainsPage() {
  const { user, loading: authLoading } = useUser()
  const { toast } = useToast()
  const [domains, setDomains] = useState<DomainDto[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [isAdding, setIsAdding] = useState(false)
  const [newDomain, setNewDomain] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)

  const fetchDomains = useCallback(async () => {
    if (!user) {
      setDomains([])
      setLoading(false)
      return
    }

    setLoading(true)
    setLoadError(null)
    try {
      const res = await listDomains(user)
      setDomains(res.domains)
    } catch (err: any) {
      setLoadError(err?.message || "Failed to load domains from API.")
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!authLoading) {
      fetchDomains()
    }
  }, [authLoading, fetchDomains])

  const handleAddDomain = async () => {
    if (!user || !newDomain.trim()) return

    const normalized = newDomain.trim().toLowerCase()
    const domainRegex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/
    if (!domainRegex.test(normalized)) {
      toast({
        variant: "destructive",
        title: "Invalid Domain",
        description: "Please enter a valid domain name (e.g., example.com)",
      })
      return
    }

    setIsAdding(true)
    try {
      const res = await createDomain(user, normalized)
      setDomains((prev) => [res.domain, ...prev])
      setNewDomain("")
      setDialogOpen(false)
      toast({
        title: "Domain Added",
        description: `${res.domain.name} has been connected. Please complete DNS setup.`,
      })
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Could Not Add Domain",
        description: err?.message || "Failed to connect domain.",
      })
    } finally {
      setIsAdding(false)
    }
  }

  const handleDeleteDomain = async (domainId: string) => {
    if (!user) return

    try {
      await deleteDomain(user, domainId)
      setDomains((prev) => prev.filter((d) => d.id !== domainId))
      toast({
        title: "Domain Removed",
        description: "The domain and its sender identities were deleted.",
      })
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: err?.message || "Could not remove domain.",
      })
    }
  }

  const filteredDomains = domains.filter((d) =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex flex-col bg-background p-4 md:p-6 lg:p-8 space-y-6 font-body">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div className="space-y-1">
          <h1 className="text-xl md:text-2xl font-bold font-headline tracking-tight text-foreground">
            Connected Domains
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage your custom domains and sender identities powered by PostgreSQL Neon.
          </p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="h-9 gap-2 text-[10px] font-bold uppercase tracking-widest rounded-full px-6 shadow-lg shadow-primary/20"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Domain
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[90vw] sm:max-w-[425px] rounded-2xl p-0 overflow-hidden border-border shadow-2xl">
            <div className="bg-muted/40 px-6 py-8 border-b border-border">
              <DialogHeader className="space-y-3">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mx-auto sm:mx-0">
                  <Globe className="h-6 w-6" />
                </div>
                <DialogTitle className="text-xl font-bold font-headline text-center sm:text-left">
                  Connect Domain
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground leading-relaxed text-center sm:text-left">
                  Enter your domain. We&apos;ll generate the required TXT, MX, SPF, DKIM, and DMARC records.
                </DialogDescription>
              </DialogHeader>
            </div>
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">
                  Root Domain
                </label>
                <Input
                  placeholder="e.g., example.com"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  className="h-11 text-sm rounded-xl transition-all"
                  onKeyDown={(e) => e.key === "Enter" && handleAddDomain()}
                />
              </div>
            </div>
            <DialogFooter className="p-6 pt-0 flex flex-col-reverse sm:flex-row gap-3">
              <Button
                variant="ghost"
                onClick={() => setDialogOpen(false)}
                className="text-[10px] font-bold uppercase rounded-full h-10 px-6"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddDomain}
                disabled={isAdding || !newDomain.trim()}
                className="text-[10px] font-bold uppercase rounded-full h-10 px-8 shadow-md"
              >
                {isAdding ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : null}
                Connect
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative group max-w-md w-full shrink-0">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground group-focus-within:text-primary transition-colors" />
        <Input
          placeholder="Filter your domains..."
          className="pl-11 h-11 text-xs rounded-full transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        {loading || authLoading ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 py-24">
            <Loader2 className="h-6 w-6 animate-spin text-primary/40" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
              Fetching domains...
            </span>
          </div>
        ) : loadError ? (
          <div className="py-16 flex flex-col items-center justify-center text-center px-6 space-y-4">
            <ShieldAlert className="h-10 w-10 text-destructive/50" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold">Could not load domains</h3>
              <p className="text-xs text-muted-foreground max-w-md">{loadError}</p>
            </div>
            <Button variant="outline" size="sm" onClick={fetchDomains} className="gap-2 rounded-full">
              <RefreshCcw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        ) : filteredDomains.length > 0 ? (
          <div className="overflow-x-auto w-full scrollbar-thin">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground py-4 px-6 whitespace-nowrap">
                    Domain
                  </TableHead>
                  <TableHead className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground text-center py-4 whitespace-nowrap">
                    Status
                  </TableHead>
                  <TableHead className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground text-center py-4 whitespace-nowrap">
                    DNS & Mailboxes
                  </TableHead>
                  <TableHead className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground text-right py-4 px-6 whitespace-nowrap">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDomains.map((domain) => (
                  <TableRow
                    key={domain.id}
                    className="border-border hover:bg-muted/20 transition-colors group"
                  >
                    <TableCell className="py-4 px-6 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-105 transition-transform shrink-0">
                          <Globe className="h-4 w-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold truncate">{domain.name}</span>
                          <span className="text-[10px] text-muted-foreground font-code opacity-70">
                            ID: {domain.id.substring(0, 8)}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center py-4 whitespace-nowrap">
                      {domain.isVerified ? (
                        <Badge
                          variant="outline"
                          className="bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-900 text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full"
                        >
                          <ShieldCheck className="h-2.5 w-2.5 mr-1.5" /> Verified
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900 text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full"
                        >
                          <ShieldAlert className="h-2.5 w-2.5 mr-1.5" /> Pending Setup
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center py-4 whitespace-nowrap">
                      <Link href={`/app/domains/${domain.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary/10 hover:text-primary rounded-full px-4"
                        >
                          Configure DNS <ChevronRight className="h-3 w-3 ml-1" />
                        </Button>
                      </Link>
                    </TableCell>
                    <TableCell className="text-right py-4 px-6 whitespace-nowrap">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary rounded-full"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl shadow-xl">
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/app/domains/${domain.id}`}
                              className="gap-2.5 text-xs font-medium cursor-pointer py-2.5 px-3"
                            >
                              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" /> DNS & Identities
                            </Link>
                          </DropdownMenuItem>
                          <div className="h-px bg-border my-1 mx-1" />
                          <DropdownMenuItem
                            className="gap-2.5 text-xs font-medium text-destructive focus:text-destructive cursor-pointer py-2.5 px-3"
                            onClick={() => handleDeleteDomain(domain.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove Domain
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="py-24 flex flex-col items-center justify-center text-center px-6">
            <div className="h-20 w-20 rounded-3xl bg-muted/50 flex items-center justify-center mb-6">
              <Globe className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-sm font-bold tracking-tight">Connect your first domain</h3>
            <p className="text-[11px] text-muted-foreground mt-2 max-w-[280px] leading-relaxed">
              Add your domain to configure DNS records and create sender identities under your brand.
            </p>
            <Button
              size="sm"
              className="mt-8 h-9 px-8 text-[10px] font-bold uppercase tracking-widest rounded-full shadow-lg shadow-primary/20"
              onClick={() => setDialogOpen(true)}
            >
              Get Started
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

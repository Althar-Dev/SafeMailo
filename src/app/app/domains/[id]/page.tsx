"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Copy,
  Check,
  Globe,
  ShieldAlert,
  ShieldCheck,
  Loader2,
  RefreshCcw,
  ExternalLink,
  Info,
  Mail,
  Plus,
  Trash2,
  Star,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useUser } from "@/firebase"
import { useToast } from "@/hooks/use-toast"
import {
  createMailbox,
  deleteMailbox,
  getDomainDetail,
  setDefaultMailbox,
  verifyDomain,
  type DomainDnsRecordDto,
  type DomainDto,
  type MailboxDto,
} from "@/lib/safemailo-api"

const PURPOSE_LABELS: Record<DomainDnsRecordDto["purpose"], string> = {
  verification: "Ownership Verification",
  mx: "Inbound Mail (MX)",
  spf: "Sender Policy (SPF)",
  dkim: "Signing Key (DKIM)",
  dmarc: "Policy (DMARC)",
}

export default function DomainDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user, loading: authLoading } = useUser()
  const { toast } = useToast()
  const domainId = params.id as string

  const [domain, setDomain] = useState<DomainDto | null>(null)
  const [dnsRecords, setDnsRecords] = useState<DomainDnsRecordDto[]>([])
  const [mailboxes, setMailboxes] = useState<MailboxDto[]>([])
  const [smtpHost, setSmtpHost] = useState("smtp.safemailo.com")
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  const [localPart, setLocalPart] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [creatingMailbox, setCreatingMailbox] = useState(false)

  const fetchDetail = useCallback(async () => {
    if (!user || !domainId) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const res = await getDomainDetail(user, domainId)
      setDomain(res.domain)
      setDnsRecords(res.dnsRecords)
      setMailboxes(res.mailboxes)
      setSmtpHost(res.mailConfig.smtpHost)
    } catch {
      setDomain(null)
    } finally {
      setLoading(false)
    }
  }, [user, domainId])

  useEffect(() => {
    if (!authLoading) {
      fetchDetail()
    }
  }, [authLoading, fetchDetail])

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleVerify = async () => {
    if (!user || !domain) return
    setVerifying(true)
    try {
      const res = await verifyDomain(user, domain.id)
      setDomain(res.domain)
      setDnsRecords(res.dnsRecords)

      if (res.verified) {
        toast({
          title: "Domain Verified",
          description: `Ownership TXT record for ${domain.name} resolved successfully.`,
        })
      } else {
        toast({
          variant: "destructive",
          title: "Verification Pending",
          description:
            "TXT ownership record was not detected yet. Please verify your DNS settings and wait for propagation.",
        })
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Verification Failed",
        description: err?.message || "Could not run DNS check.",
      })
    } finally {
      setVerifying(false)
    }
  }

  const handleCreateMailbox = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !domain || !localPart.trim()) return

    setCreatingMailbox(true)
    try {
      const res = await createMailbox(user, {
        domainId: domain.id,
        localPart: localPart.trim().toLowerCase(),
        displayName: displayName.trim() || undefined,
      })
      setMailboxes((prev) => [res.mailbox, ...prev])
      setLocalPart("")
      setDisplayName("")
      toast({
        title: "Sender Identity Created",
        description: `${res.mailbox.address} is ready to manage.`,
      })
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Could Not Create Identity",
        description: err?.message || "Failed to create sender address.",
      })
    } finally {
      setCreatingMailbox(false)
    }
  }

  const handleSetDefault = async (mailboxId: string) => {
    if (!user) return
    try {
      await setDefaultMailbox(user, mailboxId)
      setMailboxes((prev) =>
        prev.map((m) => ({
          ...m,
          isDefault: m.id === mailboxId,
        }))
      )
      toast({
        title: "Default Identity Updated",
        description: "Your primary sender address has been updated.",
      })
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: err?.message || "Could not update default identity.",
      })
    }
  }

  const handleDeleteMailbox = async (mailboxId: string) => {
    if (!user) return
    try {
      await deleteMailbox(user, mailboxId)
      setMailboxes((prev) => prev.filter((m) => m.id !== mailboxId))
      toast({
        title: "Identity Removed",
        description: "Sender address deleted.",
      })
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: err?.message || "Could not delete sender address.",
      })
    }
  }

  if (loading || authLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-background py-24">
        <Loader2 className="h-8 w-8 animate-spin text-primary/30" />
      </div>
    )
  }

  if (!domain) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
        <ShieldAlert className="h-12 w-12 text-destructive/30" />
        <h2 className="text-xl font-bold">Domain not found</h2>
        <Button variant="outline" onClick={() => router.push("/app")}>
          Back to Domains
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col bg-background p-4 md:p-8 space-y-8 font-body max-w-5xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-muted-foreground hover:text-primary rounded-full px-4"
          onClick={() => router.push("/app")}
        >
          <ArrowLeft className="h-4 w-4" /> Back to List
        </Button>
        <div className="flex items-center gap-3">
          {domain.isVerified ? (
            <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 text-[10px] font-bold uppercase rounded-full">
              Verified
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 text-[10px] font-bold uppercase rounded-full"
            >
              Pending Setup
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
            <Globe className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{domain.name}</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              DNS verification records and sender email identities
            </p>
          </div>
        </div>

        <Button
          onClick={handleVerify}
          disabled={verifying}
          className="h-10 px-8 rounded-full shadow-lg shadow-primary/20 text-xs font-bold uppercase tracking-widest"
        >
          {verifying ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <RefreshCcw className="h-3.5 w-3.5 mr-2" />
          )}
          Verify DNS Status
        </Button>
      </div>

      {!domain.isVerified ? (
        <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900 rounded-2xl p-6 space-y-3">
          <div className="flex items-start gap-4">
            <div className="h-8 w-8 rounded-lg bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
              <Info className="h-4 w-4" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-blue-900 dark:text-blue-200 uppercase tracking-widest">
                DNS Setup Required
              </h3>
              <p className="text-xs text-blue-900/80 dark:text-blue-200/80 leading-relaxed max-w-2xl">
                Add the DNS records below at your DNS provider (e.g., Cloudflare DNS) for{" "}
                <strong>{domain.name}</strong>, then click <strong>Verify DNS Status</strong> to check live DNS propagation.
              </p>
              <a
                href="https://dash.cloudflare.com/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline gap-1 uppercase tracking-wider"
              >
                Open Cloudflare Dashboard <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-green-50/70 dark:bg-green-950/30 border border-green-200/70 dark:border-green-900 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-green-100 dark:bg-green-900/50 flex items-center justify-center text-green-600 dark:text-green-400 shrink-0">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-green-900 dark:text-green-200">
                Domain Ownership Verified
              </h3>
              <p className="text-xs text-green-800/80 dark:text-green-300/80">
                Verified on{" "}
                {new Date(domain.verifiedAt || domain.createdAt).toLocaleDateString()} · Outbound host:{" "}
                <span className="font-code">{smtpHost}</span>
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="font-code text-xs">
            {mailboxes.length} {mailboxes.length === 1 ? "Identity" : "Identities"}
          </Badge>
        </div>
      )}

      {/* DNS Configuration Table */}
      <Card className="rounded-2xl border-border overflow-hidden shadow-sm">
        <CardHeader className="bg-muted/30 py-4 px-6 border-b border-border">
          <CardTitle className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
            DNS Configuration (TXT, MX, SPF, DKIM, DMARC)
          </CardTitle>
          <CardDescription className="text-xs">
            All records are verified live against public DNS resolvers.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-border">
          {dnsRecords.map((rec) => (
            <div
              key={rec.id}
              className="grid grid-cols-1 md:grid-cols-12 p-5 gap-4 items-center"
            >
              <div className="md:col-span-3 space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">
                  {PURPOSE_LABELS[rec.purpose]}
                </span>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="font-code text-[10px]">
                    {rec.recordType}
                  </Badge>
                  {rec.priority !== null && (
                    <span className="text-[10px] text-muted-foreground font-code">
                      Priority: {rec.priority}
                    </span>
                  )}
                </div>
              </div>

              <div className="md:col-span-2 space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Host</span>
                <div
                  className="flex items-center gap-1.5 group cursor-pointer"
                  onClick={() => copyToClipboard(rec.host, `host-${rec.id}`)}
                >
                  <p className="text-xs font-bold font-code truncate">{rec.host}</p>
                  {copied === `host-${rec.id}` ? (
                    <Check className="h-3 w-3 text-green-500 shrink-0" />
                  ) : (
                    <Copy className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  )}
                </div>
              </div>

              <div className="md:col-span-5 space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Value</span>
                <div
                  className="flex items-center gap-2 group cursor-pointer bg-muted/40 px-3 py-2 rounded-lg border border-border"
                  onClick={() => copyToClipboard(rec.value, `val-${rec.id}`)}
                >
                  <p className="text-[11px] font-code truncate flex-1">{rec.value}</p>
                  {copied === `val-${rec.id}` ? (
                    <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                  )}
                </div>
              </div>

              <div className="md:col-span-2 flex md:justify-end">
                {rec.isVerified ? (
                  <Badge
                    variant="outline"
                    className="bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 text-[9px] font-bold uppercase rounded-full"
                  >
                    <Check className="h-2.5 w-2.5 mr-1" /> Verified
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 text-[9px] font-bold uppercase rounded-full"
                  >
                    Pending
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Sender Identities / Mailboxes */}
      <Card className="rounded-2xl border-border overflow-hidden shadow-sm">
        <CardHeader className="bg-muted/30 py-4 px-6 border-b border-border">
          <CardTitle className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-primary" />
            Sender Identities ({domain.name})
          </CardTitle>
          <CardDescription className="text-xs">
            Create email identities like admin@{domain.name}, support@{domain.name}, or hello@{domain.name}.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <form onSubmit={handleCreateMailbox} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 flex items-center">
              <Input
                placeholder="prefix (e.g. admin)"
                value={localPart}
                onChange={(e) => setLocalPart(e.target.value)}
                className="rounded-r-none h-10 text-xs"
              />
              <span className="h-10 px-3 flex items-center bg-muted border border-l-0 border-input rounded-r-md text-xs text-muted-foreground font-code shrink-0">
                @{domain.name}
              </span>
            </div>
            <div className="md:col-span-4">
              <Input
                placeholder="Display name (optional)"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="h-10 text-xs"
              />
            </div>
            <div className="md:col-span-3">
              <Button
                type="submit"
                disabled={creatingMailbox || !localPart.trim()}
                className="w-full h-10 rounded-full text-xs font-bold uppercase tracking-wider gap-1.5"
              >
                {creatingMailbox ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                Add Identity
              </Button>
            </div>
          </form>

          {mailboxes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              No sender identities yet for @{domain.name}. Add your first address above.
            </div>
          ) : (
            <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
              {mailboxes.map((mb) => (
                <div
                  key={mb.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-card"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold font-code">{mb.address}</span>
                      {mb.isDefault && (
                        <Badge className="text-[9px] uppercase rounded-full">Default</Badge>
                      )}
                    </div>
                    {mb.displayName && (
                      <p className="text-xs text-muted-foreground">{mb.displayName}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!mb.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 text-[10px] rounded-full gap-1"
                        onClick={() => handleSetDefault(mb.id)}
                      >
                        <Star className="h-3 w-3" /> Set Default
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteMailbox(mb.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

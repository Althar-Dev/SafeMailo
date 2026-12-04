"use client"

import { useParams } from "next/navigation"
import { useState } from "react"
import { 
  MoreVertical, 
  RotateCw, 
  ChevronLeft, 
  ChevronRight, 
  Square, 
  Star,
  Trash2,
  Archive,
  MailOpen,
  Tag,
  Search
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"

const mockEmails = [
  { id: "1", from: "Stripe", subject: "Your daily payment report", snippet: "You received 12 new payments today totaling $1,240.00...", time: "10:45 AM", unread: true, starred: false, labels: ["Work"] },
  { id: "2", from: "GitHub", subject: "[Security] High severity vulnerability", snippet: "We found a vulnerability in one of your repositories...", time: "9:12 AM", unread: false, starred: true, labels: ["Dev"] },
  { id: "3", from: "Airlines", subject: "Your flight to Tokyo is confirmed", snippet: "Booking Ref: JK293L. Please check your itinerary...", time: "Yesterday", unread: false, starred: false, labels: ["Travel"] },
  { id: "4", from: "SafeMailo System", subject: "Welcome to your new secure mailbox", snippet: "We're excited to have you on board. Here's how to get started...", time: "2 days ago", unread: false, starred: true, labels: ["System"] },
  { id: "5", from: "Netflix", subject: "New release for you", snippet: "Check out the latest movies added to your list...", time: "3 days ago", unread: false, starred: false, labels: ["Personal"] },
  { id: "6", from: "Amazon", subject: "Your order has shipped", snippet: "Good news! Your package is on its way to your address...", time: "4 days ago", unread: true, starred: false, labels: ["Personal"] },
  { id: "7", from: "LinkedIn", subject: "You have 5 new notifications", snippet: "See who viewed your profile and other updates...", time: "5 days ago", unread: false, starred: false, labels: ["Work"] },
]

export default function MailFolderPage() {
  const params = useParams()
  const folder = params.folder as string
  const [selected, setSelected] = useState<string[]>([])

  const toggleSelect = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  return (
    <div className="h-full flex flex-col bg-background font-body overflow-hidden">
      {/* Folder Action Bar - Now non-sticky to avoid confusion with the main Fixed Header */}
      <div className="flex items-center justify-between px-3 md:px-4 py-1.5 border-b border-border bg-background shrink-0">
        <div className="flex items-center gap-0.5 md:gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
            <Square className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hidden sm:flex">
            <RotateCw className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
          
          {selected.length > 0 ? (
            <>
              <div className="h-5 w-px bg-border mx-1 md:mx-2" />
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-primary">
                <Archive className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-primary">
                <MailOpen className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-primary hidden md:flex">
                <Tag className="h-3.5 w-3.5" />
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
              <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
          )}
        </div>
        
        <div className="flex items-center gap-1 md:gap-2 text-[10px] md:text-xs text-muted-foreground">
          <span className="hidden xs:inline">1-{mockEmails.length} of 4,289</span>
          <div className="flex items-center">
            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full">
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full">
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Email List */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin pb-4">
        {mockEmails.map((email) => (
          <div 
            key={email.id} 
            className={`mail-list-item flex flex-col sm:flex-row sm:items-center ${email.unread ? 'unread border-l-2 border-l-primary' : 'border-l-2 border-l-transparent'}`}
            onClick={() => {}}
          >
            <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto" onClick={(e) => e.stopPropagation()}>
               <div className="flex items-center gap-2">
                <Checkbox 
                  checked={selected.includes(email.id)} 
                  onCheckedChange={() => toggleSelect(email.id)}
                  className="h-3.5 w-3.5 rounded-sm" 
                />
                <Button variant="ghost" size="icon" className={`h-8 w-8 rounded-full ${email.starred ? 'text-yellow-500' : 'text-slate-300'} hidden xs:flex`}>
                  <Star className={`h-3.5 w-3.5 ${email.starred ? 'fill-current' : ''}`} />
                </Button>
                <div className={`w-28 sm:w-40 md:w-48 truncate text-xs md:text-sm font-semibold sm:font-medium ${email.unread ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {email.from}
                </div>
               </div>
               <div className="sm:hidden text-[10px] text-muted-foreground shrink-0">
                  {email.time}
               </div>
            </div>
            
            <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 truncate text-xs md:text-sm mt-1 sm:mt-0">
              <span className={`font-semibold sm:font-medium whitespace-nowrap truncate ${email.unread ? 'text-foreground' : 'text-slate-600'}`}>{email.subject}</span>
              <span className="text-muted-foreground truncate opacity-80 sm:opacity-100">- {email.snippet}</span>
            </div>

            <div className="flex items-center gap-2 mt-2 sm:mt-0 ml-auto sm:ml-0">
              <div className="hidden lg:flex items-center gap-1.5">
                {email.labels.map(l => (
                  <Badge key={l} variant="secondary" className="text-[9px] py-0 px-1.5 font-normal rounded-full bg-slate-100 text-slate-600 border-none">
                    {l}
                  </Badge>
                ))}
              </div>
              <div className="hidden sm:block w-16 md:w-20 text-right text-[10px] md:text-xs text-muted-foreground font-medium">
                {email.time}
              </div>
            </div>
          </div>
        ))}

        {mockEmails.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center p-12 text-center text-muted-foreground opacity-60">
            <Search className="h-12 w-12 mb-4" />
            <p className="text-sm">No emails found in this folder.</p>
          </div>
        )}
      </div>
    </div>
  )
}

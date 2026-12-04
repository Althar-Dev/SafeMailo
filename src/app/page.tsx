'use client';

import Link from "next/link"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ShieldCheck, Code, Globe, ArrowRight, CheckCircle2, ChevronRight, Lock, Zap, Server, Search, Inbox, Star, Send } from "lucide-react"
import { cn } from "@/lib/utils"
import { AppIcon } from "@/components/app-icon"

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div className="flex flex-col min-h-screen bg-white font-body selection:bg-primary/10 selection:text-primary">
      <header className={cn(
        "fixed top-0 left-0 right-0 h-16 flex items-center px-4 md:px-12 z-50 transition-all duration-300",
        scrolled 
          ? "bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm" 
          : "bg-transparent border-b border-transparent"
      )}>
        <Link className="flex items-center justify-center gap-2" href="/">
          <AppIcon size={28} className="rounded-lg shadow-sm" />
          <span className="font-headline text-base md:text-lg font-bold tracking-tight text-slate-900">
            Safe<span className="text-primary">Mailo</span>
          </span>
        </Link>
        <nav className="ml-auto flex gap-4 md:gap-8 items-center">
          <Link className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.15em] text-slate-600 hover:text-primary transition-colors hidden sm:block" href="#features">
            Features
          </Link>
          <Link className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.15em] text-slate-900 hover:text-primary transition-colors" href="/login">
            Sign In
          </Link>
          <Button asChild size="sm" className="h-8 md:h-9 px-4 md:px-5 text-[10px] md:text-[11px] font-bold uppercase tracking-[0.1em] rounded-full shadow-lg shadow-primary/20">
            <Link href="/register">Get Started</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1">
        <section className="relative w-full h-screen flex items-center justify-center overflow-hidden bg-slate-50">
          <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
          
          <div className="container mx-auto px-6 relative z-10 flex flex-col items-center text-center">
            <div className="inline-flex items-center rounded-full border border-primary/20 px-3 py-1 text-[9px] md:text-[10px] font-bold bg-primary/5 text-primary mb-6 md:mb-8 uppercase tracking-[0.2em] animate-in fade-in slide-in-from-bottom-2 duration-500">
              New: Enterprise API v2.0
            </div>
            <h1 className="font-headline text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 max-w-4xl leading-[1.1] mb-6 md:mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              Modern Email Infrastructure for <span className="text-primary italic">Next-Gen</span> Teams.
            </h1>
            <p className="mx-auto max-w-xl text-slate-600 text-[12px] md:text-base lg:text-lg leading-relaxed mb-8 md:mb-10 animate-in fade-in slide-in-from-bottom-6 duration-1000">
              SafeMailo delivers a high-performance webmail experience combined with a robust developer API. Secure, scalable, and built for privacy.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto animate-in fade-in slide-in-from-bottom-8 duration-1000">
              <Button size="lg" className="h-10 md:h-11 px-8 md:px-10 text-[10px] md:text-xs font-bold uppercase tracking-widest rounded-full shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all active:scale-95" asChild>
                <Link href="/register">Start for free <ArrowRight className="ml-2 h-3 w-3 md:h-4 md:w-4" /></Link>
              </Button>
              <Button size="lg" variant="outline" className="h-10 md:h-11 px-8 md:px-10 text-[10px] md:text-xs font-bold uppercase tracking-widest rounded-full bg-white/50 backdrop-blur-sm border-slate-200 text-slate-600 hover:bg-slate-50 transition-all active:scale-95" asChild>
                <Link href="/login">Explore Demo</Link>
              </Button>
            </div>
            
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce opacity-20 hidden md:block">
              <ChevronRight className="h-5 w-5 rotate-90" />
            </div>
          </div>
        </section>

        <section id="features" className="py-16 md:py-32 bg-white">
          <div className="container mx-auto px-6">
            <div className="max-w-2xl mb-12 md:mb-20">
              <h2 className="text-primary text-[10px] font-bold uppercase tracking-[0.3em] mb-4">Core Capabilities</h2>
              <h3 className="text-2xl md:text-4xl font-bold font-headline text-slate-900 tracking-tight">Built for the demands of modern communication.</h3>
            </div>
            <div className="grid gap-6 md:gap-10 md:grid-cols-3">
              {[
                { 
                  icon: ShieldCheck, 
                  title: "E2E Encryption", 
                  desc: "Military-grade encryption for every message stored and sent. Your data belongs to you, always.",
                },
                { 
                  icon: Code, 
                  title: "Developer API", 
                  desc: "Integrate email capabilities into your applications with our sub-50ms latency REST API.",
                },
                { 
                  icon: Globe, 
                  title: "Custom Domains", 
                  desc: "Bring your own identity. Professional email addresses with simplified DNS verification.",
                }
              ].map((feat, i) => (
                <div key={i} className="group p-6 md:p-8 rounded-2xl border border-slate-100 hover:border-primary/20 hover:shadow-xl hover:shadow-slate-200/40 transition-all duration-500">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 mb-6 group-hover:bg-primary group-hover:text-white transition-colors duration-500">
                    <feat.icon className="h-5 w-5 md:h-6 md:w-6" />
                  </div>
                  <h4 className="text-base md:text-lg font-bold font-headline mb-3 text-slate-900">{feat.title}</h4>
                  <p className="text-slate-500 text-[12px] md:text-sm leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-32 bg-slate-50 relative overflow-hidden">
          <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="space-y-6 md:space-y-8 relative z-10">
              <div className="space-y-4">
                <h2 className="text-2xl md:text-4xl font-bold font-headline text-slate-900 tracking-tight leading-tight">A faster, smarter way to handle your inbox.</h2>
                <p className="text-slate-600 text-[12px] md:text-base leading-relaxed max-w-lg">
                  Stop fighting your inbox and start using it. Our webmail client is designed for focus, speed, and efficiency.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                {[
                  { icon: Zap, text: "Zero Lag Interface" },
                  { icon: Lock, text: "Privacy Focused" },
                  { icon: Server, text: "99.9% Uptime SLA" },
                  { icon: CheckCircle2, text: "Smart Threading" }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 md:gap-3 text-[10px] md:text-xs font-bold text-slate-700">
                    <div className="p-1 rounded bg-white border border-slate-200 text-primary">
                      <item.icon className="h-3 w-3" />
                    </div>
                    {item.text}
                  </div>
                ))}
              </div>
              <Button asChild className="h-10 md:h-11 px-6 md:px-8 text-[10px] md:text-xs font-bold uppercase tracking-widest rounded-full">
                <Link href="/app/inbox">Try Webmail Free</Link>
              </Button>
            </div>
            
            <div className="relative group">
              <div className="absolute -inset-4 bg-primary/10 rounded-[2.5rem] blur-3xl opacity-50 group-hover:opacity-80 transition-opacity duration-700" />
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-white bg-white flex flex-col">
                <div className="h-8 bg-slate-100 border-b border-slate-200 flex items-center px-4 gap-2">
                  <div className="flex gap-1.5">
                    <div className="h-2 w-2 rounded-full bg-slate-300" />
                    <div className="h-2 w-2 rounded-full bg-slate-300" />
                    <div className="h-2 w-2 rounded-full bg-slate-300" />
                  </div>
                  <div className="h-3 w-32 bg-slate-200 rounded-full mx-auto" />
                </div>
                <div className="flex-1 flex overflow-hidden">
                  <div className="w-16 md:w-20 border-r border-slate-100 p-2 space-y-4 hidden sm:block">
                    <div className="h-6 w-6 bg-primary/10 rounded-lg mx-auto" />
                    <div className="space-y-2">
                      {[Inbox, Star, Send].map((Icon, i) => (
                        <Icon key={i} className="h-4 w-4 text-slate-300 mx-auto" />
                      ))}
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col">
                    <div className="h-12 border-b border-slate-50 flex items-center px-4 gap-3">
                      <Search className="h-3 w-3 text-slate-300" />
                      <div className="h-3 flex-1 bg-slate-50 rounded-full" />
                    </div>
                    <div className="flex-1 p-4 space-y-3">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex items-center gap-3 border-b border-slate-50 pb-2">
                          <div className="h-2 w-2 rounded-full bg-primary/20" />
                          <div className="h-2 w-20 bg-slate-200 rounded-full" />
                          <div className="h-2 flex-1 bg-slate-100 rounded-full" />
                          <div className="h-2 w-8 bg-slate-50 rounded-full" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="developers" className="py-16 md:py-32 bg-white">
          <div className="container mx-auto px-6 text-center max-w-3xl">
            <h2 className="text-primary text-[10px] font-bold uppercase tracking-[0.3em] mb-4 md:mb-6">For Developers</h2>
            <h3 className="text-2xl md:text-4xl lg:text-5xl font-bold font-headline text-slate-900 tracking-tight mb-6 md:mb-8">Built by engineers, for engineers.</h3>
            <p className="text-slate-500 text-[12px] md:text-base leading-relaxed mb-8 md:mb-12">
              Automate your workflows, send transactional emails, and handle inbound events with our developer-first API and real-time webhooks.
            </p>
            <div className="p-1 border border-slate-200 rounded-2xl bg-slate-50 mb-8 md:mb-12">
              <div className="bg-slate-900 rounded-xl p-4 md:p-6 text-left overflow-x-auto">
                <code className="text-[10px] md:text-xs font-mono text-slate-300">
                  <span className="text-blue-400">curl</span> -X POST https://api.safemailo.com/v1/emails/send \<br/>
                  &nbsp;&nbsp;-H <span className="text-green-400">"Authorization: Bearer YOUR_API_KEY"</span> \<br/>
                  &nbsp;&nbsp;-d '<span className="text-orange-400">{"{"} "to": "hello@world.com", "subject": "Hi!" {"}"}</span>'
                </code>
              </div>
            </div>
            <Button variant="outline" size="lg" className="h-10 md:h-12 px-8 md:px-10 text-[10px] md:text-xs font-bold uppercase tracking-widest rounded-full border-slate-200 hover:bg-slate-50" asChild>
              <Link href="/developer">Explore API Docs</Link>
            </Button>
          </div>
        </section>

        <section className="py-16 md:py-32 bg-slate-900 text-white relative overflow-hidden">
          <div className="container mx-auto px-6 text-center relative z-10">
            <h2 className="text-2xl md:text-4xl lg:text-6xl font-bold font-headline tracking-tight mb-6 md:mb-8">Take back your <span className="text-primary">inbox</span> today.</h2>
            <p className="mx-auto max-w-xl opacity-60 text-[12px] md:text-base mb-8 md:mb-12">
              Join thousands of professionals and developers who trust SafeMailo for their most critical communication.
            </p>
            <Button size="lg" className="h-10 md:h-12 px-8 md:px-10 text-[10px] md:text-xs font-bold uppercase tracking-widest rounded-full shadow-2xl shadow-primary/40 bg-primary text-white hover:bg-primary/90" asChild>
              <Link href="/register">Create Your Account</Link>
            </Button>
          </div>
          <div className="absolute top-0 right-0 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-primary/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-primary/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2" />
        </section>
      </main>

      <footer className="py-12 md:py-24 bg-white border-t border-slate-100">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 md:gap-12 mb-16 md:mb-20">
            <div className="col-span-2">
              <Link className="flex items-center gap-2 mb-6" href="/">
                <AppIcon size={24} className="rounded" />
                <span className="font-headline text-lg font-bold tracking-tight text-slate-900">SafeMailo</span>
              </Link>
              <p className="text-slate-500 text-[12px] md:text-sm leading-relaxed max-w-[240px]">
                The secure, developer-first email platform for the modern web. Built with privacy at its core.
              </p>
            </div>
            <div>
              <h5 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900 mb-5 md:mb-6">Product</h5>
              <ul className="space-y-3 md:space-y-4 text-[11px] md:text-xs font-semibold text-slate-500">
                <li><Link href="/app/inbox" className="hover:text-primary transition-colors">Webmail</Link></li>
                <li><Link href="#features" className="hover:text-primary transition-colors">Features</Link></li>
                <li><Link href="/developer" className="hover:text-primary transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900 mb-5 md:mb-6">Developer</h5>
              <ul className="space-y-3 md:space-y-4 text-[11px] md:text-xs font-semibold text-slate-500">
                <li><Link href="/developer" className="hover:text-primary transition-colors">API Docs</Link></li>
                <li><Link href="/developer" className="hover:text-primary transition-colors">Status</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900 mb-5 md:mb-6">Company</h5>
              <ul className="space-y-3 md:space-y-4 text-[11px] md:text-xs font-semibold text-slate-500">
                <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-primary transition-colors">Terms</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">© 2024 SafeMailo Inc. All rights reserved.</p>
            <div className="flex gap-6 md:gap-8 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <Link href="#" className="hover:text-primary transition-colors">Twitter</Link>
              <Link href="#" className="hover:text-primary transition-colors">Discord</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

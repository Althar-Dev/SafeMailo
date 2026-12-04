'use client';

import Link from "next/link"
import { Mail, ArrowLeft, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white font-body text-slate-900 selection:bg-primary/10 selection:text-primary">
      {/* Simple Header */}
      <header className="h-14 flex items-center px-4 md:px-12 border-b border-slate-100 sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="container mx-auto flex items-center justify-between">
          <Link className="flex items-center gap-2" href="/">
            <div className="bg-primary p-1 rounded-lg text-primary-foreground">
              <Mail className="h-4 w-4" />
            </div>
            <span className="font-headline text-base font-bold tracking-tight">
              Safe<span className="text-primary">Mailo</span>
            </span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-primary transition-colors">
              <ArrowLeft className="h-3 w-3" /> Back
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto py-10 md:py-16 px-6">
        <div className="flex items-center gap-2.5 mb-5 text-primary">
          <FileText className="h-6 w-6" />
          <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight">Terms of Service</h1>
        </div>
        
        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-10">Last Updated: October 24, 2023</p>

        <div className="space-y-8 text-slate-600 leading-relaxed text-sm">
          <section className="space-y-3">
            <h2 className="font-headline text-lg font-bold text-slate-900">1. Acceptance of Terms</h2>
            <p>
              By accessing or using SafeMailo, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline text-lg font-bold text-slate-900">2. Account Responsibility</h2>
            <p>
              You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must notify us immediately of any unauthorized use.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline text-lg font-bold text-slate-900">3. Acceptable Use</h2>
            <p>
              You agree not to use SafeMailo for:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-slate-500">
              <li>Sending spam or unsolicited commercial emails.</li>
              <li>Distributing malware, viruses, or other harmful code.</li>
              <li>Impersonating any person or entity.</li>
              <li>Interfering with the integrity or performance of the service.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline text-lg font-bold text-slate-900">4. Developer API</h2>
            <p>
              Our API is provided to enable programmatic access to email functions. You agree to follow our rate limits. We reserve the right to suspend access if usage is deemed abusive to our infrastructure.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline text-lg font-bold text-slate-900">5. Limitation of Liability</h2>
            <p>
              SafeMailo shall not be liable for any indirect, incidental, special, or consequential damages resulting from your use of or inability to use the service.
            </p>
          </section>

          <section className="pt-8 border-t border-slate-100">
            <h2 className="font-headline text-base font-bold text-slate-900 mb-2">Termination</h2>
            <p className="text-slate-500 text-xs text-balance">
              We may terminate or suspend your account immediately, without prior notice, for any reason whatsoever, including breach of these Terms.
            </p>
          </section>
        </div>
      </main>

      <footer className="py-8 bg-slate-50 border-t border-slate-100 text-center">
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
          © 2024 SafeMailo Inc. Terms are subject to change.
        </p>
      </footer>
    </div>
  )
}

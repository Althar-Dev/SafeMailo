'use client';

import Link from "next/link"
import { Mail, ArrowLeft, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function PrivacyPage() {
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
          <Shield className="h-6 w-6" />
          <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight">Privacy Policy</h1>
        </div>
        
        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-10">Last Updated: October 24, 2023</p>

        <div className="space-y-8 text-slate-600 leading-relaxed text-sm">
          <section className="space-y-3">
            <h2 className="font-headline text-lg font-bold text-slate-900">1. Introduction</h2>
            <p>
              At SafeMailo, your privacy is our core priority. This Privacy Policy explains how we collect, use, and safeguard your personal information when you use our secure email platform and developer API. We are committed to transparency and ensuring your data remains yours.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline text-lg font-bold text-slate-900">2. Data We Collect</h2>
            <p>
              We collect minimal information required to provide our services:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-slate-500">
              <li><strong>Account Information:</strong> Name, work email, and hashed credentials.</li>
              <li><strong>Usage Data:</strong> Log data including IP addresses and interaction timestamps for security.</li>
              <li><strong>Communication Metadata:</strong> Sender/recipient info required for email delivery.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline text-lg font-bold text-slate-900">3. Encryption</h2>
            <p>
              All message content stored on our servers is encrypted at rest. We do not have access to your private keys or the ability to read the body of your emails. Your private communications are mathematically protected.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline text-lg font-bold text-slate-900">4. Data Retention</h2>
            <p>
              We retain your information only as long as your account is active. When you delete your account, we initiate a process to permanently purge all your data from our active systems within 30 days.
            </p>
          </section>

          <section className="pt-8 border-t border-slate-100">
            <h2 className="font-headline text-base font-bold text-slate-900 mb-2">Contact Us</h2>
            <p className="text-slate-500 text-xs">
              If you have any questions, please contact our Data Protection Officer at <span className="text-primary font-bold">privacy@safemailo.com</span>.
            </p>
          </section>
        </div>
      </main>

      <footer className="py-8 bg-slate-50 border-t border-slate-100 text-center">
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
          © 2024 SafeMailo Inc. Secure by default.
        </p>
      </footer>
    </div>
  )
}

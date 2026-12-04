"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Eye, EyeOff } from "lucide-react"
import { useAuth, useFirestore } from "@/firebase"
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithCredential } from "firebase/auth"
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import { AppIcon } from "@/components/app-icon"

declare global {
  interface Window {
    google: any;
  }
}

export default function LoginPage() {
  const router = useRouter()
  const auth = useAuth()
  const db = useFirestore()
  const { toast } = useToast()

  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const gsiInitialized = useRef(false)

  useEffect(() => {
    const script = document.createElement("script")
    script.src = "https://accounts.google.com/gsi/client"
    script.async = true
    script.defer = true
    document.body.appendChild(script)

    script.onload = () => {
      if (window.google && auth && !gsiInitialized.current) {
        window.google.accounts.id.initialize({
          client_id: "396962350664-j5eouo17nvo7a40l6f8u7hmuua1a3qlb.apps.googleusercontent.com",
          callback: handleGsiResponse,
          auto_select: false,
          itp_support: true
        })
        
        window.google.accounts.id.renderButton(
          document.getElementById("google-button-container"),
          { 
            theme: "outline", 
            size: "large", 
            width: 320,
            text: "signin_with",
            shape: "rectangular"
          }
        )
        
        gsiInitialized.current = true
      }
    }

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script)
      }
    }
  }, [auth])

  const handleGsiResponse = async (response: any) => {
    if (!auth || !db) return
    setGoogleLoading(true)
    
    try {
      const credential = GoogleAuthProvider.credential(response.credential)
      const result = await signInWithCredential(auth, credential)
      const user = result.user

      const userRef = doc(db, "users", user.uid)
      
      getDoc(userRef)
        .then((userSnap) => {
          if (!userSnap.exists()) {
            const userData = {
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              role: "user",
              createdAt: serverTimestamp(),
              preferences: { theme: "light", signature: "" }
            }
            
            setDoc(userRef, userData)
              .catch(async () => {
                errorEmitter.emit('permission-error', new FirestorePermissionError({
                  path: userRef.path,
                  operation: 'create',
                  requestResourceData: userData
                }));
              });
          }
          router.push("/app")
        })
        .catch(async () => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: userRef.path,
            operation: 'get'
          }));
          setGoogleLoading(false)
        });

    } catch (error: any) {
      setGoogleLoading(false)
      toast({
        variant: "destructive",
        title: "Authentication Failed",
        description: error.message || "Failed to sign in with Google."
      })
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth) return
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      router.push("/app")
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message || "Invalid email or password."
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-white px-6 overflow-hidden font-body text-slate-900">
      <div className="w-full max-w-[320px] space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <Link href="/" className="mb-1">
            <AppIcon size={40} className="rounded-xl shadow-sm" />
          </Link>
          <div className="space-y-1">
            <h1 className="font-headline text-xl font-bold tracking-tight">Welcome Back</h1>
            <p className="text-[11px] text-muted-foreground">Sign in to your professional workspace</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">Email Address</Label>
              <Input 
                id="email" 
                type="email"
                placeholder="name@example.com" 
                className="h-9 text-xs border-slate-200 focus:border-primary transition-colors bg-slate-50/50" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">Password</Label>
                <Link href="#" className="text-[10px] text-primary font-bold hover:underline">Forgot?</Link>
              </div>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  className="h-9 text-xs border-slate-200 focus:border-primary transition-colors bg-slate-50/50 pr-10"
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <Button className="w-full h-9 text-xs font-bold shadow-sm" type="submit" disabled={loading || googleLoading}>
            {loading ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : "Sign In"}
          </Button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-100" />
            </div>
            <div className="relative flex justify-center text-[9px] uppercase">
              <span className="bg-white px-2 text-muted-foreground font-bold tracking-widest">OR</span>
            </div>
          </div>

          <div id="google-button-container" className="flex justify-center min-h-[40px]">
            {googleLoading && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
          </div>
        </form>

        <p className="text-center text-[11px] text-muted-foreground pt-2">
          New to SafeMailo? <Link href="/register" className="text-primary font-bold hover:underline">Create Account</Link>
        </p>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, CheckCircle, Eye, EyeOff, XCircle } from "lucide-react"
import { useAuth, useFirestore } from "@/firebase"
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithCredential } from "firebase/auth"
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import { AppIcon } from "@/components/app-icon"

function RequirementItem({ met, label }: { met: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      {met ? (
        <CheckCircle className="h-2.5 w-2.5 text-green-500" />
      ) : (
        <XCircle className="h-2.5 w-2.5 text-slate-300" />
      )}
      <span className={`text-[9px] ${met ? 'text-green-700 font-bold' : 'text-muted-foreground'}`}>
        {label}
      </span>
    </div>
  )
}

export default function RegisterPage() {
  const router = useRouter()
  const auth = useAuth()
  const db = useFirestore()
  const { toast } = useToast()

  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const gsiInitialized = useRef(false)
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: ""
  })

  const [requirements, setRequirements] = useState({
    length: false,
    uppercase: false,
    number: false,
    special: false,
  })

  useEffect(() => {
    setRequirements({
      length: formData.password.length >= 8,
      uppercase: /[A-Z]/.test(formData.password),
      number: /[0-9]/.test(formData.password),
      special: /[^A-Za-z0-9]/.test(formData.password),
    })
  }, [formData.password])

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
          document.getElementById("google-register-container"),
          { 
            theme: "outline", 
            size: "large", 
            width: 340,
            text: "signup_with",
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
        description: error.message || "Failed to register with Google."
      })
    }
  }

  const strength = Object.values(requirements).filter(Boolean).length

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (strength < 4) {
      toast({ variant: "destructive", title: "Weak Password", description: "Password must meet all security criteria." })
      return
    }
    if (formData.password !== formData.confirmPassword) {
      toast({ variant: "destructive", title: "Mismatch", description: "Passwords do not match!" })
      return
    }

    if (!auth || !db) return
    setLoading(true)
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password)
      const user = userCredential.user
      const displayName = `${formData.firstName} ${formData.lastName}`.trim()
      await updateProfile(user, { displayName })

      const userRef = doc(db, "users", user.uid)
      const userData = {
        email: formData.email,
        displayName,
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

      router.push("/app")
    } catch (error: any) {
      toast({ variant: "destructive", title: "Registration Failed", description: error.message || "An error occurred during registration." })
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="h-screen w-full flex flex-col lg:flex-row font-body bg-white overflow-hidden text-slate-900">
      <div className="hidden lg:flex lg:w-5/12 bg-slate-50 items-center justify-center p-12 border-r border-slate-100 h-full">
        <div className="max-w-xs space-y-6">
          <Link className="flex items-center gap-2" href="/">
            <AppIcon size={32} className="rounded-lg shadow-sm" />
            <span className="font-headline text-xl font-bold tracking-tight">SafeMailo</span>
          </Link>
          <h2 className="text-2xl font-bold font-headline leading-tight">Secure email infrastructure for high-growth teams.</h2>
          <ul className="space-y-3">
            {[
              "End-to-end encrypted storage",
              "Custom domain identity",
              "Powerful developer REST API",
              "Smart folder organization"
            ].map((text) => (
              <li key={text} className="flex items-center gap-3 text-muted-foreground">
                <CheckCircle className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="text-[11px] font-semibold">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 lg:px-12 h-full overflow-y-auto scrollbar-none">
        <div className="w-full max-w-[340px] space-y-5">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left space-y-1.5">
            <h1 className="font-headline text-lg lg:text-xl font-bold tracking-tight">Create Workspace</h1>
            <p className="text-[11px] text-muted-foreground">Start your secure communication journey today.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="first-name" className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/70">First Name</Label>
                <Input 
                  id="first-name" placeholder="Jane" required 
                  className="h-9 text-xs border-slate-200 bg-slate-50/50" 
                  value={formData.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="last-name" className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/70">Last Name</Label>
                <Input 
                  id="last-name" placeholder="Doe" required 
                  className="h-9 text-xs border-slate-200 bg-slate-50/50" 
                  value={formData.lastName}
                  onChange={(e) => updateField("lastName", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/70">Work Email</Label>
              <Input 
                id="email" type="email" placeholder="jane@example.com" required 
                className="h-9 text-xs border-slate-200 bg-slate-50/50"
                value={formData.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/70 flex items-center justify-between">
                Password
                {strength > 0 && (
                  <span className={`text-[8px] px-1.5 py-0.5 rounded-full ${strength === 4 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {strength === 4 ? 'Secure' : 'Weak'}
                  </span>
                )}
              </Label>
              <div className="relative">
                <Input 
                  id="password" type={showPassword ? "text" : "password"} placeholder="Min. 8 characters" 
                  value={formData.password} onChange={(e) => updateField("password", e.target.value)}
                  required className="h-9 text-xs border-slate-200 bg-slate-50/50 pr-10"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-primary">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              
              <div className="flex gap-1 mt-1">
                {[1, 2, 3, 4].map((step) => (
                  <div key={step} className={`h-0.5 flex-1 rounded-full transition-colors ${strength >= step ? (strength === 4 ? 'bg-green-500' : 'bg-orange-500') : 'bg-slate-100'}`} />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-2 p-2 bg-slate-50 rounded border border-slate-100">
                <RequirementItem met={requirements.length} label="8+ characters" />
                <RequirementItem met={requirements.uppercase} label="Uppercase" />
                <RequirementItem met={requirements.number} label="Numbers" />
                <RequirementItem met={requirements.special} label="Symbols (#@$!)" />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="confirm-password" className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/70">Confirm Password</Label>
              <div className="relative">
                <Input 
                  id="confirm-password" type={showConfirm ? "text" : "password"} placeholder="Repeat password" 
                  value={formData.confirmPassword} onChange={(e) => updateField("confirmPassword", e.target.value)}
                  required className="h-9 text-xs border-slate-200 bg-slate-50/50 pr-10"
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-primary">
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button className="w-full h-9 text-xs font-bold shadow-sm mt-2" type="submit" disabled={loading || googleLoading}>
              {loading ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : "Create Account"}
            </Button>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-100" />
              </div>
              <div className="relative flex justify-center text-[9px] uppercase">
                <span className="bg-white px-2 text-muted-foreground font-bold tracking-widest">OR</span>
              </div>
            </div>

            <div id="google-register-container" className="flex justify-center min-h-[40px]">
              {googleLoading && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
            </div>
          </form>

          <p className="text-center text-[11px] text-muted-foreground pt-2">
            Already have an account? <Link href="/login" className="text-primary font-bold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

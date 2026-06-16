"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Mail, Lock, User, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { api } from "@/lib/api-client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const isSignup = mode === "signup";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (isSignup) {
        await api.signup(name, email, password);
      } else {
        await api.login(email, password);
      }
      router.push("/dashboard");
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl bg-rose-soft p-3.5 text-sm font-medium text-rose">
          {error}
        </div>
      )}

      {isSignup && (
        <div>
          <Label htmlFor="name">Full name</Label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="name"
              placeholder="Ada Lovelace"
              className="pl-10"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>
      )}

      <div>
        <Label htmlFor="email">Email</Label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="email"
            type="email"
            placeholder="you@university.edu"
            className="pl-10"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          {!isSignup && (
            <a href="#" className="mb-1.5 text-xs font-medium text-primary hover:underline">
              Forgot password?
            </a>
          )}
        </div>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="password"
            type={showPw ? "text" : "password"}
            placeholder="••••••••"
            className="px-10"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPw((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label={showPw ? "Hide password" : "Show password"}
          >
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            {isSignup ? "Create account" : "Log in"} <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

      <div className="relative py-1 text-center">
        <span className="relative z-10 bg-surface px-3 text-xs text-muted-foreground">or continue with</span>
        <span className="absolute left-0 top-1/2 h-px w-full bg-border" />
      </div>

      <div className="grid grid-cols-1 gap-3">
        <Button type="button" variant="outline" className="w-full">
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
            />
          </svg>
          Google
        </Button>
      </div>

      {!isSignup && (
        <div className="rounded-xl border border-dashed border-primary/20 bg-primary/5 p-3.5 text-center text-xs transition-all hover:border-primary/40">
          <p className="font-semibold text-primary mb-1.5">Quick Demo Access</p>
          <button
            type="button"
            onClick={() => {
              setEmail("demo@learnsphere.ai");
              setPassword("DemoPass123");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 font-medium text-primary-foreground hover:bg-primary/95 transition-all shadow-sm cursor-pointer"
          >
            Autofill Demo Credentials
          </button>
          <p className="mt-2 text-muted-foreground">
            Email: <code className="bg-muted px-1 py-0.5 rounded text-foreground font-mono">demo@learnsphere.ai</code> / Pass: <code className="bg-muted px-1 py-0.5 rounded text-foreground font-mono">DemoPass123</code>
          </p>
        </div>
      )}

      <p className="pt-2 text-center text-sm text-muted">
        {isSignup ? "Already have an account? " : "New to LearnSphere? "}
        <Link href={isSignup ? "/login" : "/signup"} className="font-semibold text-primary hover:underline">
          {isSignup ? "Log in" : "Create one"}
        </Link>
      </p>
    </form>
  );
}

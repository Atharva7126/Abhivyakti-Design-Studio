"use client";

import { Eye, EyeOff, Loader2, Lock, Mail, MoveRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';

const GENERIC_LOGIN_ERROR =
  "Unable to sign in with those credentials. Please try again.";

export default function LoginPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result?.error) {
        setError(result.error.message ?? GENERIC_LOGIN_ERROR);
        return;
      }

      router.push("/studio");
    } catch {
      setError(GENERIC_LOGIN_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-brand-primary/70 px-4 py-12 text-brand-secondary selection:bg-brand-secondary selection:text-brand-primary">
      <section className="w-full max-w-md rounded-2xl border border-brand-secondary/10 bg-brand-primary/40 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
        <div className="mb-8 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-brand-hover">
            ADMIN LOGIN
          </div>
          <h1 className="mt-4 font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-brand-secondary/60">
            Sign in to access your administrative workspace
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="email"
                className="text-xs font-semibold tracking-[0.14em] text-brand-secondary/80 uppercase"
              >
                Email Address
              </label>
            </div>

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-secondary/40 transition-colors peer-focus:text-brand-hover" />
              <Input
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="admin@example.com"
                className="peer h-11 border-brand-secondary/20 bg-brand-primary/20 pl-10 text-sm text-brand-secondary placeholder:text-brand-secondary/35 focus-visible:border-brand-hover focus-visible:ring-1 focus-visible:ring-brand-hover"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-semibold tracking-[0.14em] text-brand-secondary/80 uppercase"
              >
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-secondary/40 transition-colors peer-focus:text-brand-hover" />
              <Input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                name="password"
                required
                minLength={8}
                placeholder="••••••••••••"
                className="peer h-11 border-brand-secondary/20 bg-brand-primary/20 pl-10 pr-10 text-sm text-brand-secondary placeholder:text-brand-secondary/35 focus-visible:border-brand-hover focus-visible:ring-1 focus-visible:ring-brand-hover"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute cursor-pointer right-3 top-1/2 -translate-y-1/2 rounded p-1 text-brand-secondary/40 transition-colors hover:text-brand-secondary focus:outline-none focus-visible:ring-1 focus-visible:ring-brand-hover"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-400"
            >
              <span className="h-1.5 w-1.5 mb-0.5 shrink-0 rounded-full bg-red-400" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="group mt-2 h-11 w-full gap-2 rounded-lg bg-brand-secondary text-xs font-semibold tracking-[0.2em] text-brand-primary transition-all duration-200 hover:bg-brand-secondary/90 hover:shadow-lg hover:shadow-brand-secondary/10 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <span>SIGNING IN...</span>
                <Loader2 className="h-4 w-4 animate-spin" />
              </>
            ) : (
              <>
                <span>SIGN IN</span>
                <MoveRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              </>
            )}
          </Button>
        </form>
      </section>
    </main>
  );
}

"use client";

import { useActionState, useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { loginAction } from "./actions";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [state, action, isPending] = useActionState(async (_prevState: unknown, formData: FormData) => {
    try {
      return await loginAction(formData);
    } catch {
      return { success: false, error: "Unable to sign in. Please try again." };
    }
  }, { success: false, error: "" });

  useEffect(() => {
    if (state?.success) {
      if (state.role === "school_admin" || state.role === "branch_admin") router.replace("/admin/dashboard");
      else if (state.role === "teacher") router.replace("/teacher/dashboard");
      else if (state.role === "student") router.replace("/student/dashboard");
      else if (state.role === "accountant") router.replace("/accountant/dashboard");
    }
  }, [state, router]);

  const inputClass = "w-full rounded border border-stone-200 bg-stone-50 py-3 pl-11 pr-4 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-blue-700 focus:bg-white focus:ring-2 focus:ring-blue-700/10";

  return (
    <main className="flex min-h-dvh flex-col bg-stone-100 px-4 py-3 sm:px-8 sm:py-6">
      <div className="flex flex-1 items-center justify-center py-3 sm:py-14">
        <section className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-5 sm:p-9" aria-labelledby="login-heading">
          <div className="mb-5 sm:mb-8">
            <span className="mb-3 flex h-10 w-10 sm:mb-5 sm:h-12 sm:w-12 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-700">
              <LockKeyhole className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 id="login-heading" className="text-2xl font-semibold tracking-tight text-stone-800">Welcome back</h1>
            <p className="mt-2 text-sm leading-6 text-stone-500">Sign in to access your school portal.</p>
          </div>

          <form action={action} className="space-y-4 sm:space-y-5" aria-busy={isPending}>
            <div>
              <label htmlFor="identifier" className="mb-2 block text-xs font-semibold text-stone-700">Email or Admission Number</label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
                <input id="identifier" name="email" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="Enter email or admission number" className={inputClass} required />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-xs font-semibold text-stone-700">Password</label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
                <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" className={`${inputClass} pr-12`} required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded text-stone-500 transition hover:bg-stone-200/50 focus-visible:outline-2 focus-visible:outline-blue-700">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="text-right">
              <button
                type="button"
                className="rounded text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Forgot password?
              </button>
            </div>
            {state?.error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs leading-5 text-rose-700">{state.error}</p>}
            <button type="submit" disabled={isPending || state.success} className="flex w-full items-center justify-center gap-2 rounded bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-70">
              {isPending || state.success ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Signing in...</> : <>Sign in<ArrowRight className="h-4 w-4" aria-hidden="true" /></>}
            </button>
          </form>
          <p className="mt-4 border-t border-stone-100 pt-3 sm:mt-7 sm:pt-5 text-center text-xs leading-5 text-stone-500">Need help signing in? Contact your school administrator.</p>
        </section>
      </div>
      <footer className="shrink-0 space-y-1 text-center text-[10px] sm:text-xs text-stone-500">
        <p>© 2026 Deep Light International School. All rights reserved.</p>
        <p>Powered by Anavya Infotech</p>
      </footer>
    </main>
  );
}

"use client";

import { useActionState, useEffect } from "react";
import { loginAction } from "./actions";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [state, action, isPending] = useActionState(async (_prevState: unknown, formData: FormData) => {
    return await loginAction(formData);
  }, { success: false, error: "" });

  useEffect(() => {
    if (state?.success) {
      if (state.role === "school_admin") router.push("/admin/dashboard");
      else if (state.role === "teacher") router.push("/teacher/dashboard");
      else if (state.role === "student") router.push("/student/dashboard");
      else if (state.role === "accountant") router.push("/accountant/dashboard");
    }
  }, [state, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="flex w-full h-screen md:h-[600px] md:max-w-5xl bg-white md:border md:border-stone-200 md:rounded-md overflow-hidden md:shadow-lg">
        {/* Left Side: Branding & Illustration */}
        <div className="hidden md:flex w-1/2 bg-gradient-to-br from-blue-500 to-blue-700 p-8 flex-col justify-between text-white">
          <div>
            <h2 className="text-4xl font-light leading-tight">Deep Light International School</h2>
            <p className="mt-4 text-blue-100 text-lg opacity-90">
              Streamlining academic excellence with our advanced, integrated school management ecosystem.
            </p>
          </div>
          <img src="/login-illustration.svg" alt="Education" className="w-2/3 h-auto mx-auto mt-auto mb-8" />
        </div>

        {/* Right Side: Login Form */}
        <div className="w-full md:w-1/2 p-12 flex flex-col justify-center">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-center">Welcome back</h1>
          </div>
          
          <form action={action} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Email or Admission Number</label>
              <input
                name="email"
                type="text"
                placeholder="name@email.com"
                className="w-full p-2 border border-stone-300"
                required
              />
            </div>
            <div className="relative">
              <label className="block text-sm font-semibold mb-1">Password</label>
              <input
                name="password"
                type="password"
                id="password"
                placeholder="Enter your password"
                className="w-full p-2 border border-stone-300"
                required
              />
              <button
                type="button"
                className="absolute right-2 top-9 text-stone-500 cursor-pointer"
                onClick={() => {
                  const input = document.getElementById('password') as HTMLInputElement;
                  input.type = input.type === 'password' ? 'text' : 'password';
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
            <div className="text-right">
              <a href="#" className="text-sm text-blue-600 hover:underline cursor-pointer">Forgot password?</a>
            </div>
            {state?.error && <p className="text-red-500 text-sm">{state.error}</p>}
            <button
              type="submit"
              disabled={isPending}
              className="w-full p-2 text-white bg-blue-700 hover:bg-blue-800 font-semibold cursor-pointer"
            >
              {isPending ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-stone-500">OR</span>
            </div>
          </div>

          <button
            type="button"
            className="w-full p-2 border border-stone-300 hover:bg-stone-50 flex items-center justify-center gap-2 font-medium cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Sign in with Google
          </button>
        </div>
      </div>
    </div>
  );
}

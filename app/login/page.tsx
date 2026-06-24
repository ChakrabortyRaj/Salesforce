"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  // Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        email: email.toLowerCase(),
        password,
        redirect: false,
        callbackUrl,
      });

      if (res?.error) {
        setError("Invalid email address or password. Please try again.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "An unexpected sign-in error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-3xl border border-gray-100 shadow-xl">
        {/* Header Logo */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center space-x-2">
            <span className="text-[#007A33] text-4xl font-black tracking-tighter italic">
              ASDA
            </span>
            <span className="bg-[#FFCD00] text-[#007A33] text-[11px] font-bold px-2 py-0.5 rounded leading-none">
              GROCERIES
            </span>
          </Link>
          <h2 className="mt-6 text-xl font-black text-gray-900 tracking-tight">Sign In to Your Account</h2>
          <p className="mt-1.5 text-xs text-gray-550">
            Access your orders, saved addresses, and secure checkout slot.
          </p>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-550 uppercase tracking-wider block">Email Address</label>
            <input
              type="email"
              placeholder="e.g. customer@store.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full text-xs bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              required
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-gray-550 uppercase tracking-wider block">Password</label>
              <a href="#" className="text-[10px] font-bold text-[#007A33] hover:underline">Forgot password?</a>
            </div>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full text-xs bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              required
            />
          </div>

          {error && <p className="text-xs font-bold text-red-600 pt-1">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#007A33] hover:bg-[#005e26] text-white font-extrabold py-3.5 rounded-full block transition-all shadow-md text-xs scale-100 active:scale-95 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? "Authenticating..." : "Sign In"}
          </button>
        </form>

        {/* OAuth divider */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-gray-150"></div>
          <span className="flex-shrink mx-4 text-gray-400 text-[10px] font-bold uppercase tracking-wider">Or continue with</span>
          <div className="flex-grow border-t border-gray-150"></div>
        </div>

        {/* Social auth */}
        <button
          onClick={() => signIn("google", { callbackUrl })}
          className="w-full bg-white border border-gray-200 hover:border-gray-300 text-gray-700 font-bold py-3.5 rounded-full flex items-center justify-center space-x-2 transition-all shadow-sm text-xs"
        >
          <span>Google Account Login</span>
        </button>

        {/* Sign up link */}
        <p className="text-center text-xs text-gray-500 font-semibold pt-2">
          New to ASDA Groceries?{" "}
          <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-[#007A33] hover:underline font-extrabold">
            Register Here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#007A33]" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}

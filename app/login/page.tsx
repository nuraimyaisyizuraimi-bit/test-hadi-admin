"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loginAdmin, isLoggedIn } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("admin@hadi.com");
  const [password, setPassword] = useState("123456");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoggedIn()) {
      router.push("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await loginAdmin(email, password);
      router.push("/dashboard");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-200 px-4">
      <div className="w-full max-w-xl rounded-[28px] bg-white p-10 shadow-xl">
        <h1 className="text-center text-5xl font-bold text-slate-950">
          HADI Admin Login
        </h1>
        <p className="mt-4 text-center text-2xl text-slate-500">
          Sign in to access the admin dashboard
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          <div>
            <label className="mb-2 block text-xl text-slate-800">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@hadi.com"
              className="w-full rounded-2xl border border-slate-300 px-5 py-4 text-lg outline-none focus:border-slate-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-xl text-slate-800">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-2xl border border-slate-300 px-5 py-4 text-lg outline-none focus:border-slate-500"
            />
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 px-5 py-4 text-lg text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-slate-950 px-5 py-4 text-xl font-medium text-white transition hover:bg-slate-900 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-8 rounded-2xl bg-slate-100 p-5 text-slate-700">
          <p className="font-semibold">Demo account</p>
          <p>Email: admin@hadi.com</p>
          <p>Password: 123456</p>
        </div>
      </div>
    </div>
  );
}
"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { authService } from "@/features/auth/services";
import { authKeys } from "@/features/auth/hooks/keys";
import { ApiError } from "@/api/core/apiError";

export default function SignInView() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [form, setForm] = useState({ identifier: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const searchParams = useSearchParams();
    const handleSubmit = async () => {
        if (!form.identifier || !form.password) {
            setError("Please fill in all fields.");
            return;
        }
        setLoading(true);
        setError("");
        try {
            await authService.signIn(form);
            await queryClient.invalidateQueries({ queryKey: authKeys.me() });
            const returnTo = searchParams.get("returnTo");
            router.replace(returnTo && returnTo.startsWith("/") ? returnTo : "/dashboard");
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";

    return (
        <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--background)" }}>
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">🏠 TorontoDivar</h1>
                    <p className="text-gray-500 mt-2">Sign in to your account</p>
                </div>
                <div className="bg-white rounded-2xl border shadow-sm p-8" style={{ borderColor: "var(--border)" }}>
                    <div className="flex flex-col gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Username or Phone Number</label>
                            <input
                                className={inputClass}
                                style={{ borderColor: "var(--border)" }}
                                value={form.identifier}
                                onChange={e => setForm(f => ({ ...f, identifier: e.target.value }))}
                                placeholder="your_username"
                                autoComplete="username"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                            <input
                                className={inputClass}
                                style={{ borderColor: "var(--border)" }}
                                type="password"
                                value={form.password}
                                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                placeholder="••••••••"
                                autoComplete="current-password"
                                onKeyDown={e => e.key === "Enter" && handleSubmit()}
                            />
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                                {error}
                            </div>
                        )}

                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50 mt-1">
                            {loading ? "Signing in..." : "Sign In"}
                        </button>

                        <p className="text-center text-sm text-gray-500">
                            No account?{" "}
                            <Link href="/auth/sign-up" className="text-blue-600 font-medium hover:underline">
                                Create one
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

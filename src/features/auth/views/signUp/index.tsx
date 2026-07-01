"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignUpView() {
    const router = useRouter();
    const [form, setForm] = useState({
        username: "",
        phoneNumber: "",
        password: "",
        confirmPassword: "",
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!form.username || !form.phoneNumber || !form.password) {
            setError("Please fill in all fields.");
            return;
        }
        if (form.password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }
        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/auth/signUp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: form.username,
                    phoneNumber: form.phoneNumber,
                    password: form.password,
                }),
            });
            const data = await res.json();
            if (data.success) {
                router.push("/dashboard");
            } else {
                setError(data.message || "Registration failed");
            }
        } catch {
            setError("Network error. Please try again.");
        }
        setLoading(false);
    };

    const inputClass = "w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";

    return (
        <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--background)" }}>
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">🏠 DivarAds</h1>
                    <p className="text-gray-500 mt-2">Create your free account</p>
                </div>
                <div className="bg-white rounded-2xl border shadow-sm p-8" style={{ borderColor: "var(--border)" }}>
                    <div className="flex flex-col gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
                            <input className={inputClass} style={{ borderColor: "var(--border)" }}
                                value={form.username}
                                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                                placeholder="john_doe" autoComplete="username" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                            <input className={inputClass} style={{ borderColor: "var(--border)" }}
                                value={form.phoneNumber}
                                onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))}
                                placeholder="+14165551234" autoComplete="tel" />
                            <p className="text-xs text-gray-400 mt-1">Shown on your listings for contact</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                            <input className={inputClass} style={{ borderColor: "var(--border)" }}
                                type="password" value={form.password}
                                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                placeholder="At least 6 characters" autoComplete="new-password" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
                            <input className={inputClass} style={{ borderColor: "var(--border)" }}
                                type="password" value={form.confirmPassword}
                                onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                                placeholder="Repeat password" autoComplete="new-password"
                                onKeyDown={e => e.key === "Enter" && handleSubmit()} />
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                                {error}
                            </div>
                        )}

                        <button onClick={handleSubmit} disabled={loading}
                            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50 mt-1">
                            {loading ? "Creating account..." : "Create Account"}
                        </button>

                        <p className="text-center text-sm text-gray-500">
                            Already have an account?{" "}
                            <Link href="/auth/sign-in" className="text-blue-600 font-medium hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

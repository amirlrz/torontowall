"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type Listing = {
    _id: string;
    title: string;
    type: "job" | "house";
    location: string;
    phoneNumber: string;
    price?: number;
    likes: string[];
    createdAt: string;
};

export default function MyListingsView() {
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/listings/mine")
            .then(r => r.json())
            .then(d => { if (d.success) setListings(d.data); })
            .finally(() => setLoading(false));
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this listing?")) return;
        const res = await fetch(`/api/listings/${id}`, { method: "DELETE" });
        const d = await res.json();
        if (d.success) setListings(prev => prev.filter(l => l._id !== id));
    };

    const typeColor = (t: string) => t === "job" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700";

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold text-gray-900">آگهی‌های من</h1>
                <Link href="/dashboard/listings/new"
                    className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition">
                    + آگهی جدید
                </Link>
            </div>

            {loading ? (
                <div className="text-center py-20 text-gray-400">در حال بارگذاری...</div>
            ) : listings.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border" style={{ borderColor: "var(--border)" }}>
                    <div className="text-5xl mb-4">📋</div>
                    <p className="text-gray-500 mb-4">هنوز آگهی‌ای ثبت نکرده‌اید.</p>
                    <Link href="/dashboard/listings/new"
                        className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition">
                        ثبت اولین آگهی
                    </Link>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {listings.map(l => (
                        <div key={l._id} className="bg-white rounded-xl border p-5 flex flex-wrap items-center gap-4"
                            style={{ borderColor: "var(--border)" }}>
                            <div className="flex-1 min-w-48">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${typeColor(l.type)}`}>
                                        {l.type === "job" ? "💼 شغلی" : "🏠 مسکونی"}
                                    </span>
                                    <span className="text-xs text-gray-400">{new Date(l.createdAt).toLocaleDateString()}</span>
                                </div>
                                <h3 className="font-bold text-gray-900">{l.title}</h3>
                                <p className="text-sm text-gray-500">📍 {l.location}</p>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <span>❤️ {l.likes?.length || 0}</span>
                            </div>
                            <div className="flex gap-2">
                                <Link href={`/listing/${l._id}`}
                                    className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50 transition"
                                    style={{ borderColor: "var(--border)" }}>
                                    مشاهده
                                </Link>
                                <Link href={`/dashboard/listings/${l._id}/edit`}
                                    className="px-4 py-2 border rounded-lg text-sm hover:bg-blue-50 text-blue-700 transition"
                                    style={{ borderColor: "var(--border)" }}>
                                    ویرایش
                                </Link>
                                <button onClick={() => handleDelete(l._id)}
                                    className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm hover:bg-red-100 transition">
                                    حذف
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

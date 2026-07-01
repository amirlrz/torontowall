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
    description: string;
    likes: string[];
    user?: { _id: string; username: string };
    createdAt: string;
};

type Comment = {
    _id: string;
    text: string;
    userName?: string;
    guestName?: string;
    user?: string;
    createdAt: string;
};

type Message = { text: string };

export default function ListingDetailPage({ params }: { params: Promise<{ listingId: string }> }) {
    const [listingId, setListingId] = useState<string>("");
    const [listing, setListing] = useState<Listing | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [commentText, setCommentText] = useState("");
    const [guestName, setGuestName] = useState("");
    const [messageText, setMessageText] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [msgSent, setMsgSent] = useState(false);
    const [error, setError] = useState("");
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        params.then(p => setListingId(p.listingId));
    }, [params]);

    useEffect(() => {
        if (!listingId) return;
        fetch(`/api/listings/${listingId}`)
            .then(r => r.json())
            .then(d => {
                if (d.success) {
                    setListing(d.data);
                    setLikeCount(d.data.likes?.length || 0);
                }
            });
        fetch(`/api/comments?listingId=${listingId}`)
            .then(r => r.json())
            .then(d => { if (d.success) setComments(d.data); });
        fetch("/api/auth/userInfo")
            .then(r => r.json())
            .then(d => { if (d.success) setIsLoggedIn(true); })
            .catch(() => {});
    }, [listingId]);

    const handleLike = async () => {
        const res = await fetch(`/api/listings/${listingId}/like`, { method: "POST" });
        const d = await res.json();
        if (d.success) { setLiked(d.data.liked); setLikeCount(d.data.count); }
    };

    const handleComment = async () => {
        if (!commentText.trim()) return;
        setSubmitting(true);
        const res = await fetch("/api/comments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ listingId, text: commentText, guestName: guestName || undefined }),
        });
        const d = await res.json();
        if (d.success) {
            setComments(prev => [d.data, ...prev]);
            setCommentText("");
            setGuestName("");
        } else {
            setError(d.message || "Error");
        }
        setSubmitting(false);
    };

    const handleMessage = async () => {
        if (!messageText.trim()) return;
        setSubmitting(true);
        const res = await fetch("/api/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ listingId, text: messageText }),
        });
        const d = await res.json();
        if (d.success) { setMsgSent(true); setMessageText(""); }
        else setError(d.message || "Error sending message");
        setSubmitting(false);
    };

    if (!listing) return (
        <div className="flex items-center justify-center min-h-96">
            <div className="text-center text-gray-400">
                <div className="text-4xl animate-pulse mb-4">⏳</div>
                <p>Loading listing...</p>
            </div>
        </div>
    );

    const typeLabel = listing.type === "job" ? "💼 Job" : "🏠 House";
    const typeColor = listing.type === "job" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800";

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <Link href="/" className="text-blue-600 hover:underline text-sm mb-6 inline-block">← Back to listings</Link>

            <div className="bg-white rounded-2xl border shadow-sm p-6 mb-6" style={{ borderColor: "var(--border)" }}>
                <div className="flex flex-wrap items-start gap-3 mb-4">
                    <span className={`text-sm font-semibold px-3 py-1 rounded-full ${typeColor}`}>{typeLabel}</span>
                    <span className="text-sm text-gray-400">{new Date(listing.createdAt).toLocaleDateString()}</span>
                </div>

                <h1 className="text-3xl font-bold text-gray-900 mb-4">{listing.title}</h1>
                <p className="text-gray-600 text-lg leading-relaxed mb-6">{listing.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-xl mb-6">
                    <div className="text-center">
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Location</p>
                        <p className="font-semibold text-gray-800">📍 {listing.location}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Phone</p>
                        <a href={`tel:${listing.phoneNumber}`} className="font-semibold text-blue-600 hover:underline">
                            📞 {listing.phoneNumber}
                        </a>
                    </div>
                    {listing.price && (
                        <div className="text-center">
                            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Price</p>
                            <p className="font-semibold text-green-600">💰 {listing.price.toLocaleString()}</p>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    <button onClick={handleLike}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-full border font-medium text-sm transition ${liked ? "bg-red-50 border-red-300 text-red-600" : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                        {liked ? "❤️" : "🤍"} {likeCount} {liked ? "Liked" : "Like"}
                    </button>
                    <span className="text-gray-400 text-sm">Posted by {listing.user?.username || "Anonymous"}</span>
                </div>
            </div>

            {/* Send Message */}
            <div className="bg-white rounded-2xl border shadow-sm p-6 mb-6" style={{ borderColor: "var(--border)" }}>
                <h2 className="text-lg font-bold text-gray-900 mb-4">📨 Send a Message</h2>
                {!isLoggedIn ? (
                    <div className="text-center py-4">
                        <p className="text-gray-500 mb-3">You need to be logged in to send messages.</p>
                        <Link href="/auth/sign-in" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition">
                            Sign In
                        </Link>
                    </div>
                ) : msgSent ? (
                    <div className="text-center py-4 text-green-600">
                        ✅ Message sent! The owner will reply in your dashboard.
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        <textarea
                            value={messageText}
                            onChange={e => setMessageText(e.target.value)}
                            placeholder="Write your message to the listing owner..."
                            rows={4}
                            className="w-full px-4 py-3 border rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                            style={{ borderColor: "var(--border)" }}
                        />
                        {error && <p className="text-red-500 text-sm">{error}</p>}
                        <button onClick={handleMessage} disabled={submitting}
                            className="self-end px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50">
                            {submitting ? "Sending..." : "Send Message"}
                        </button>
                    </div>
                )}
            </div>

            {/* Comments */}
            <div className="bg-white rounded-2xl border shadow-sm p-6" style={{ borderColor: "var(--border)" }}>
                <h2 className="text-lg font-bold text-gray-900 mb-6">💬 Comments ({comments.length})</h2>

                <div className="flex flex-col gap-3 mb-6">
                    {!isLoggedIn && (
                        <input
                            value={guestName}
                            onChange={e => setGuestName(e.target.value)}
                            placeholder="Your name (required if not logged in)"
                            className="w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            style={{ borderColor: "var(--border)" }}
                        />
                    )}
                    <textarea
                        value={commentText}
                        onChange={e => setCommentText(e.target.value)}
                        placeholder="Write a comment..."
                        rows={3}
                        className="w-full px-4 py-3 border rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                        style={{ borderColor: "var(--border)" }}
                    />
                    <button onClick={handleComment} disabled={submitting}
                        className="self-end px-6 py-2.5 bg-gray-800 text-white rounded-xl text-sm font-medium hover:bg-gray-700 transition disabled:opacity-50">
                        {submitting ? "Posting..." : "Post Comment"}
                    </button>
                </div>

                <div className="flex flex-col gap-4">
                    {comments.length === 0 && (
                        <p className="text-center text-gray-400 py-6">No comments yet. Be the first!</p>
                    )}
                    {comments.map(c => (
                        <div key={c._id} className="flex gap-3 p-4 bg-gray-50 rounded-xl">
                            <div className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                {(c.userName || c.guestName || "?")[0].toUpperCase()}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-semibold text-sm text-gray-800">
                                        {c.userName || c.guestName || "Guest"}
                                    </span>
                                    {!c.user && <span className="text-xs bg-gray-200 text-gray-500 px-1.5 py-0.5 rounded">guest</span>}
                                    <span className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-sm text-gray-700">{c.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

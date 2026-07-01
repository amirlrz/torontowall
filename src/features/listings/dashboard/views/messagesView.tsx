"use client";
import { useEffect, useState } from "react";

type Message = {
    _id: string;
    text: string;
    read: boolean;
    from?: { _id: string; username: string };
    to?: { _id: string; username: string };
    listing?: { _id: string; title: string; type: string };
    createdAt: string;
};

export default function MessagesView() {
    const [tab, setTab] = useState<"inbox" | "sent">("inbox");
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [replies, setReplies] = useState<Record<string, string>>({});
    const [sending, setSending] = useState<string | null>(null);

    const fetchMessages = (type: "inbox" | "sent") => {
        setLoading(true);
        fetch(`/api/messages?type=${type}`)
            .then(r => r.json())
            .then(d => { if (d.success) setMessages(d.data); })
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchMessages(tab); }, [tab]);

    const markRead = async (id: string) => {
        await fetch(`/api/messages/${id}/read`, { method: "PATCH" });
        setMessages(prev => prev.map(m => m._id === id ? { ...m, read: true } : m));
    };

    const sendReply = async (msg: Message) => {
        const text = replies[msg._id];
        if (!text?.trim()) return;
        setSending(msg._id);
        await fetch("/api/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ listingId: msg.listing?._id, text }),
        });
        setReplies(prev => ({ ...prev, [msg._id]: "" }));
        setSending(null);
        alert("Reply sent!");
    };

    const unread = messages.filter(m => !m.read).length;

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Messages</h1>

            <div className="flex gap-2 mb-6 border-b" style={{ borderColor: "var(--border)" }}>
                <button onClick={() => setTab("inbox")}
                    className={`px-5 py-3 text-sm font-medium border-b-2 transition ${tab === "inbox" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
                    Inbox {unread > 0 && tab === "inbox" && (
                        <span className="ml-1.5 px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">{unread}</span>
                    )}
                </button>
                <button onClick={() => setTab("sent")}
                    className={`px-5 py-3 text-sm font-medium border-b-2 transition ${tab === "sent" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
                    Sent
                </button>
            </div>

            {loading ? (
                <div className="text-center py-20 text-gray-400">Loading messages...</div>
            ) : messages.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border" style={{ borderColor: "var(--border)" }}>
                    <div className="text-5xl mb-4">📭</div>
                    <p className="text-gray-400">No messages in {tab}</p>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {messages.map(msg => (
                        <div key={msg._id}
                            className={`bg-white rounded-xl border p-5 transition ${!msg.read && tab === "inbox" ? "border-l-4 border-l-blue-500" : ""}`}
                            style={{ borderColor: msg.read || tab === "sent" ? "var(--border)" : undefined }}>
                            <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                                <div>
                                    <span className="font-semibold text-gray-900 text-sm">
                                        {tab === "inbox" ? `From: ${msg.from?.username || "Unknown"}` : `To: ${msg.to?.username || "Unknown"}`}
                                    </span>
                                    {msg.listing && (
                                        <span className="ml-2 text-xs text-gray-400">
                                            re: {msg.listing.title}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-gray-400">{new Date(msg.createdAt).toLocaleString()}</span>
                                    {!msg.read && tab === "inbox" && (
                                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">New</span>
                                    )}
                                </div>
                            </div>

                            <p className="text-gray-700 text-sm mb-4 leading-relaxed">{msg.text}</p>

                            {tab === "inbox" && (
                                <div className="flex flex-col gap-2">
                                    <div className="flex gap-2">
                                        <input
                                            value={replies[msg._id] || ""}
                                            onChange={e => setReplies(prev => ({ ...prev, [msg._id]: e.target.value }))}
                                            placeholder="Write a reply..."
                                            className="flex-1 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            style={{ borderColor: "var(--border)" }}
                                        />
                                        <button onClick={() => sendReply(msg)}
                                            disabled={sending === msg._id}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition disabled:opacity-50">
                                            Reply
                                        </button>
                                    </div>
                                    {!msg.read && (
                                        <button onClick={() => markRead(msg._id)}
                                            className="self-start text-xs text-gray-400 hover:text-gray-600 underline">
                                            Mark as read
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

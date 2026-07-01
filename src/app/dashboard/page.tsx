import Link from "next/link";

export default function DashboardMainPage() {
    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-500 mb-8">Manage your listings and messages</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Link href="/dashboard/listings"
                    className="bg-white rounded-2xl border p-6 hover:shadow-md transition flex flex-col gap-3"
                    style={{ borderColor: "var(--border)" }}>
                    <div className="text-3xl">📋</div>
                    <h2 className="font-bold text-gray-900">My Listings</h2>
                    <p className="text-sm text-gray-500">View and manage your job or house ads</p>
                </Link>
                <Link href="/dashboard/listings/new"
                    className="bg-blue-600 rounded-2xl p-6 hover:bg-blue-700 transition flex flex-col gap-3 text-white">
                    <div className="text-3xl">➕</div>
                    <h2 className="font-bold">Post New Ad</h2>
                    <p className="text-sm text-blue-100">Create a new job or house listing</p>
                </Link>
                <Link href="/dashboard/messages"
                    className="bg-white rounded-2xl border p-6 hover:shadow-md transition flex flex-col gap-3"
                    style={{ borderColor: "var(--border)" }}>
                    <div className="text-3xl">💬</div>
                    <h2 className="font-bold text-gray-900">Messages</h2>
                    <p className="text-sm text-gray-500">Check inbox and reply to inquiries</p>
                </Link>
            </div>
        </div>
    );
}

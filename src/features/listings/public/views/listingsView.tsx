import Link from "next/link";
import Image from "next/image";
import { headers } from "next/headers";

type Listing = {
    _id: string;
    title: string;
    type: "job" | "house";
    location: string;
    phoneNumber: string;
    price?: number;
    description: string;
    images?: string[];
    likes: string[];
    commentsCount?: number;
    user?: { username: string };
    createdAt: string;
};

async function getBaseUrl() {
    const configuredBaseUrl = process.env.NEXT_PUBLIC_BASE_URL?.trim();
    if (configuredBaseUrl) return configuredBaseUrl.replace(/\/$/, "");

    const headersList = await headers();
    const host = headersList.get("x-forwarded-host") || headersList.get("host") || "localhost:3000";
    const proto = headersList.get("x-forwarded-proto") || "http";

    return `${proto}://${host}`;
}

async function getListings(params: Record<string, string>) {
    const qs = new URLSearchParams(params).toString();

    try {
        const baseUrl = await getBaseUrl();
        const res = await fetch(`${baseUrl}/api/listings${qs ? `?${qs}` : ""}`, { cache: "no-store" });
        return await res.json();
    } catch {
        return { success: false, data: [] };
    }
}

type Props = { searchParams: Promise<Record<string, string>> };

export default async function ListingsView({ searchParams }: Props) {
    const params = await searchParams;
    const result = await getListings(params);
    const listings: Listing[] = result.data || [];

    const typeLabel = (type: string) => (type === "job" ? "Job" : "House");
    const typeColor = (type: string) =>
        type === "job" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800";

    return (
        <div className="min-h-screen" style={{ background: "var(--background)" }}>
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-14 px-4 text-center">
                <h1 className="text-4xl font-bold mb-3">Find Jobs & Houses</h1>
                <p className="text-blue-100 text-lg mb-8">Browse thousands of real listings from real people</p>
                <div className="flex flex-wrap gap-3 justify-center">
                    <Link href="?type=job"
                        className="px-6 py-3 bg-white text-blue-700 font-semibold rounded-full hover:bg-blue-50 transition">
                        Job Listings
                    </Link>
                    <Link href="?type=house"
                        className="px-6 py-3 bg-blue-700 border border-white text-white font-semibold rounded-full hover:bg-blue-600 transition">
                        House Listings
                    </Link>
                    <Link href="?"
                        className="px-6 py-3 bg-transparent border border-white text-white font-semibold rounded-full hover:bg-blue-700 transition">
                        All
                    </Link>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-10">
                <form method="GET" className="flex flex-wrap gap-3 mb-8">
                    <input
                        name="location"
                        defaultValue={params.location || ""}
                        placeholder="Filter by city / location..."
                        className="flex-1 min-w-48 px-4 py-2 rounded-lg border text-sm"
                        style={{ borderColor: "var(--border)", background: "white" }}
                    />
                    <select name="type" defaultValue={params.type || ""}
                        className="px-4 py-2 rounded-lg border text-sm"
                        style={{ borderColor: "var(--border)", background: "white" }}>
                        <option value="">All Types</option>
                        <option value="job">Job</option>
                        <option value="house">House</option>
                    </select>
                    <button type="submit"
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
                        Search
                    </button>
                    {(params.type || params.location) && (
                        <Link href="/"
                            className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50 transition"
                            style={{ borderColor: "var(--border)" }}>
                            Clear
                        </Link>
                    )}
                </form>

                {listings.length === 0 ? (
                    <div className="text-center py-20 text-gray-400">
                        <div className="text-5xl mb-4">Listings</div>
                        <p className="text-lg">No listings found</p>
                        <Link href="/dashboard/listings/new"
                            className="mt-4 inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition">
                            Post the first one
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {listings.map((listing) => {
                            const thumbnail = listing.images?.[0];
                            return (
                            <Link key={listing._id} href={`/listing/${listing._id}`}
                                className="group block bg-white rounded-xl border hover:shadow-lg transition-all duration-200 overflow-hidden"
                                style={{ borderColor: "var(--border)" }}>
                                {thumbnail ? (
                                    <div className="relative w-full aspect-video bg-gray-100">
                                        <Image
                                            src={thumbnail}
                                            alt={listing.title}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        />
                                    </div>
                                ) : null}
                                <div className="p-5">
                                    <div className="flex items-start justify-between mb-3">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${typeColor(listing.type)}`}>
                                            {typeLabel(listing.type)}
                                        </span>
                                        <span className="text-xs text-gray-400">
                                            {new Date(listing.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-blue-600 transition line-clamp-2">
                                        {listing.title}
                                    </h3>
                                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                                        {listing.description}
                                    </p>
                                    <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                                        <span className="flex items-center gap-1">Location: {listing.location}</span>
                                        {listing.price && (
                                            <span className="flex items-center gap-1 text-green-600 font-medium">
                                                Price: {listing.price.toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-4 pt-4 border-t flex items-center justify-between"
                                        style={{ borderColor: "var(--border)" }}>
                                        <span className="text-xs text-gray-400">
                                            by {listing.user?.username || "Anonymous"}
                                        </span>
                                        <span className="text-xs text-gray-400 flex items-center gap-2">
                                            <span>{listing.likes?.length || 0} likes</span>
                                            <span>{listing.commentsCount || 0} comments</span>
                                        </span>
                                    </div>
                                </div>
                            </Link>
                            );
                        })}
                    </div>
                )}

                {result.meta && result.meta.totalPage > 1 && (
                    <div className="flex justify-center gap-2 mt-10">
                        {Array.from({ length: result.meta.totalPage }, (_, i) => i + 1).map(p => (
                            <Link key={p}
                                href={{ query: { ...params, page: p } }}
                                className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-medium border transition ${
                                    (result.meta.page || 1) === p
                                        ? "bg-blue-600 text-white border-blue-600"
                                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                                }`}>
                                {p}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

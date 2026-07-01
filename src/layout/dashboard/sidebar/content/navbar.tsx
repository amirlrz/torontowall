import Link from "next/link";

const items = [
    { name: "Browse Listings", href: "/", icon: "🔍" },
    { name: "My Listings", href: "/dashboard/listings", icon: "📋" },
    { name: "Post New Listing", href: "/dashboard/listings/new", icon: "➕" },
    { name: "Messages", href: "/dashboard/messages", icon: "💬" },
];

export default function DashboardNavbar() {
    return (
        <nav className="flex flex-col gap-1 p-4">
            {items.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-200 hover:bg-white/10 hover:text-white transition">
                    <span>{item.icon}</span>
                    <span>{item.name}</span>
                </Link>
            ))}
        </nav>
    );
}

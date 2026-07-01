import PublicHeader from "./header";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex flex-col">
            <PublicHeader />
            <main className="flex-1">
                {children}
            </main>
            <footer className="border-t py-6 text-center text-sm text-[var(--muted-foreground)] bg-[var(--card)]" style={{ borderColor: "var(--border)" }}>
                © ۱۴۰۳ دیوار آگهی — فرصت‌های شغلی و مسکن نزدیک شما
            </footer>
        </div>
    );
}

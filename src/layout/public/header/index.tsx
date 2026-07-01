"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Locale } from "@/i18n/translations";

const LANGUAGE_OPTIONS = [
    { code: "fa", label: "فارسی", flag: "ir" },
    { code: "en", label: "English", flag: "gb" },
] as const;

function useClickOutside(onOutside: () => void) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                onOutside();
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [onOutside]);
    return ref;
}

// Standalone component (not defined inside PublicHeader) so each render
// location (desktop / mobile) gets its OWN ref + open-state instead of
// sharing one — sharing was the bug that swallowed the language clicks.
function LanguageMenu({ className = "" }: { className?: string }) {
    const { locale, setLocale, t } = useLanguage();
    const [langMenuOpen, setLangMenuOpen] = useState(false);
    const langMenuRef = useClickOutside(() => setLangMenuOpen(false));

    const currentLanguage =
        LANGUAGE_OPTIONS.find((l) => l.code === locale) ?? LANGUAGE_OPTIONS[0];

    return (
        <div className={`relative ${className}`} ref={langMenuRef}>
            <button
                onClick={() => setLangMenuOpen((o) => !o)}
                title={t("switchLanguage")}
                aria-label={t("switchLanguage")}
                aria-haspopup="menu"
                aria-expanded={langMenuOpen}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium text-[var(--foreground)]/80 hover:bg-[var(--muted)] transition"
                style={{ borderColor: "var(--border)" }}
            >
                <span className={`fi fi-${currentLanguage.flag}`}></span>
                <span>{currentLanguage.label}</span>
                <span className={`text-xs transition-transform ${langMenuOpen ? "rotate-180" : ""}`}>▾</span>
            </button>

            {langMenuOpen && (
                <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 w-40 bg-[var(--card)] border rounded-xl shadow-lg py-1 z-50"
                    style={{ borderColor: "var(--border)" }}
                >
                    {LANGUAGE_OPTIONS.map((option) => (
                        <button
                            key={option.code}
                            onClick={() => {
                                setLocale(option.code as Locale);
                                setLangMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 text-left px-4 py-2 text-sm transition hover:bg-[var(--muted)] ${
                                option.code === locale ? "font-semibold" : ""
                            }`}
                        >
                            <span className={`fi fi-${option.flag}`}></span>
                            <span>{option.label}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function PublicHeader() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState("");
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const { locale, t } = useLanguage();

    const userMenuRef = useClickOutside(() => setUserMenuOpen(false));

    useEffect(() => {
        fetch("/api/auth/userInfo")
            .then(r => r.json())
            .then(d => {
                if (d.success) {
                    setIsLoggedIn(true);
                    setUsername(d.data?.username || "");
                }
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        setMobileOpen(false);
    }, [locale]);

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        setIsLoggedIn(false);
        window.location.href = "/";
    };

    return (
        <header className="sticky top-0 z-50 bg-[var(--card)]/95 backdrop-blur border-b shadow-sm" style={{ borderColor: "var(--border)" }}>
            <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight" style={{ color: "var(--primary)" }}>
                    🏠 {t("brand")}
                </Link>

                {/* Desktop nav */}
                <nav className="hidden md:flex items-center gap-3">
                    <Link href="/" className="text-sm text-[var(--foreground)]/70 hover:text-[var(--foreground)] transition">{t("browse")}</Link>
                    {isLoggedIn ? (
                        <>
                            <Link href="/dashboard/listings/new"
                                className="px-4 py-2 text-white rounded-lg text-sm font-medium transition shadow-sm hover:opacity-90"
                                style={{ backgroundColor: "var(--primary)" }}>
                                {t("postAd")}
                            </Link>
                            <Link href="/dashboard/messages"
                                className="text-sm text-[var(--foreground)]/70 hover:text-[var(--foreground)] transition">
                                💬 {t("messages")}
                            </Link>
                            <div className="relative" ref={userMenuRef}>
                                <button
                                    onClick={() => setUserMenuOpen(o => !o)}
                                    aria-haspopup="menu"
                                    aria-expanded={userMenuOpen}
                                    className="flex items-center gap-2 text-sm text-[var(--foreground)]/80 font-medium hover:text-[var(--foreground)] px-2 py-2 rounded-lg hover:bg-[var(--muted)] transition"
                                >
                                    👤 {username}
                                    <span className={`text-xs transition-transform ${userMenuOpen ? "rotate-180" : ""}`}>▾</span>
                                </button>
                                {userMenuOpen && (
                                    <div
                                        role="menu"
                                        className="absolute right-0 top-full mt-2 w-44 bg-[var(--card)] border rounded-xl shadow-lg py-1 z-50"
                                        style={{ borderColor: "var(--border)" }}
                                    >
                                        <Link href="/dashboard/listings"
                                            onClick={() => setUserMenuOpen(false)}
                                            className="block px-4 py-2 text-sm text-[var(--foreground)]/80 hover:bg-[var(--muted)]">{t("myListings")}</Link>
                                        <Link href="/dashboard/messages"
                                            onClick={() => setUserMenuOpen(false)}
                                            className="block px-4 py-2 text-sm text-[var(--foreground)]/80 hover:bg-[var(--muted)]">{t("messages")}</Link>
                                        <button onClick={handleLogout}
                                            className="w-full text-left px-4 py-2 text-sm hover:bg-red-50"
                                            style={{ color: "var(--destructive)" }}>
                                            {t("signOut")}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <Link href="/auth/sign-in"
                                className="text-sm text-[var(--foreground)]/70 hover:text-[var(--foreground)] transition">{t("signIn")}</Link>
                            <Link href="/auth/sign-up"
                                className="px-4 py-2 text-white rounded-lg text-sm font-medium transition shadow-sm hover:opacity-90"
                                style={{ backgroundColor: "var(--primary)" }}>
                                {t("signUp")}
                            </Link>
                        </>
                    )}
                    <LanguageMenu />
                </nav>

                {/* Mobile controls */}
                <div className="flex items-center gap-2 md:hidden">
                    <LanguageMenu />
                    <button
                        onClick={() => setMobileOpen(o => !o)}
                        aria-label="Menu"
                        aria-expanded={mobileOpen}
                        className="w-10 h-10 flex items-center justify-center rounded-lg border text-lg"
                        style={{ borderColor: "var(--border)" }}
                    >
                        {mobileOpen ? "✕" : "☰"}
                    </button>
                </div>
            </div>

            {/* Mobile drawer */}
            {mobileOpen && (
                <div className="md:hidden border-t bg-[var(--card)] px-4 py-4 flex flex-col gap-1"
                    style={{ borderColor: "var(--border)" }}>
                    <Link href="/" onClick={() => setMobileOpen(false)}
                        className="px-3 py-2.5 rounded-lg text-sm text-[var(--foreground)]/80 hover:bg-[var(--muted)]">{t("browse")}</Link>
                    {isLoggedIn ? (
                        <>
                            <Link href="/dashboard/listings/new" onClick={() => setMobileOpen(false)}
                                className="px-3 py-2.5 rounded-lg text-sm font-medium text-white"
                                style={{ backgroundColor: "var(--primary)" }}>
                                {t("postAd")}
                            </Link>
                            <Link href="/dashboard/listings" onClick={() => setMobileOpen(false)}
                                className="px-3 py-2.5 rounded-lg text-sm text-[var(--foreground)]/80 hover:bg-[var(--muted)]">{t("myListings")}</Link>
                            <Link href="/dashboard/messages" onClick={() => setMobileOpen(false)}
                                className="px-3 py-2.5 rounded-lg text-sm text-[var(--foreground)]/80 hover:bg-[var(--muted)]">💬 {t("messages")}</Link>
                            <button onClick={handleLogout}
                                className="text-left px-3 py-2.5 rounded-lg text-sm"
                                style={{ color: "var(--destructive)" }}>
                                {t("signOut")}
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/auth/sign-in" onClick={() => setMobileOpen(false)}
                                className="px-3 py-2.5 rounded-lg text-sm text-[var(--foreground)]/80 hover:bg-[var(--muted)]">{t("signIn")}</Link>
                            <Link href="/auth/sign-up" onClick={() => setMobileOpen(false)}
                                className="px-3 py-2.5 rounded-lg text-sm font-medium text-white"
                                style={{ backgroundColor: "var(--primary)" }}>
                                {t("signUp")}
                            </Link>
                        </>
                    )}
                </div>
            )}
        </header>
    );
}

"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Locale, defaultLocale, translations, TranslationKey } from "@/i18n/translations";

type LanguageContextValue = {
    locale: Locale;
    dir: "rtl" | "ltr";
    setLocale: (locale: Locale) => void;
    toggleLocale: () => void;
    t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const STORAGE_KEY = "divarads-locale";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>(defaultLocale);

    useEffect(() => {
        const stored = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
        if (stored === "fa" || stored === "en") {
            setLocaleState(stored);
        }
    }, []);

    useEffect(() => {
        const dir = locale === "fa" ? "rtl" : "ltr";
        document.documentElement.lang = locale;
        document.documentElement.dir = dir;
    }, [locale]);

    const setLocale = (next: Locale) => {
        setLocaleState(next);
        window.localStorage.setItem(STORAGE_KEY, next);
    };

    const toggleLocale = () => setLocale(locale === "fa" ? "en" : "fa");

    const value = useMemo<LanguageContextValue>(() => ({
        locale,
        dir: locale === "fa" ? "rtl" : "ltr",
        setLocale,
        toggleLocale,
        t: (key: TranslationKey) => translations[locale][key],
    }), [locale]);

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const ctx = useContext(LanguageContext);
    if (!ctx) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return ctx;
}

import type { Metadata } from "next";
import { Vazirmatn, Inter } from "next/font/google";
import "./globals.css";
import "flag-icons/css/flag-icons.min.css";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { ConfirmProvider } from "@/providers/confirmProvider";
import { ModalProvider } from "@/providers/modalProvider";
import { LanguageProvider } from "@/contexts/LanguageContext";

const vazirmatn = Vazirmatn({
    subsets: ["arabic", "latin"],
    variable: "--font-fa",
    display: "swap",
});

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-en",
    display: "swap",
});

export const metadata: Metadata = {
    title: "Toronto — Jobs & Houses",
    description: "Classified listings for jobs and real estate",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="fa" dir="rtl">
            <body className={`${vazirmatn.variable} ${inter.variable}`}>
                <LanguageProvider>
                    <ReactQueryProvider>
                        <ConfirmProvider>
                            <ModalProvider>
                                {children}
                            </ModalProvider>
                        </ConfirmProvider>
                    </ReactQueryProvider>
                </LanguageProvider>
            </body>
        </html>
    );
}

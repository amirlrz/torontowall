import type { Metadata } from "next";
import PublicLayout from "@/layout/public";

export const metadata: Metadata = {
    title: "TorontoAds",
    description: "Classified ads platform for jobs and real estate",
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return <PublicLayout>{children}</PublicLayout>;
}

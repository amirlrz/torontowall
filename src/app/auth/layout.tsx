import { Suspense } from "react";
import GuestGuard from "@/guard/guestGuard";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <Suspense fallback={null}>
            <GuestGuard>
                {children}
            </GuestGuard>
        </Suspense>
    );
}

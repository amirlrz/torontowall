"use client"

import { authService } from "@/features/auth/services";
import { AllRoutes } from "@/routes";
import { useAuth } from "@features/auth/hooks";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

export default function DashboardSidebarUser() {

    const { data, isLoading } = useAuth();
    const queryClient = useQueryClient();
    const router = useRouter();

    const logout = async () => {
        try {
            await authService.logout();
        } catch (err) {
            console.error("Logout error:", err);
        } finally {
            queryClient.removeQueries({ queryKey: ["me"] });
            router.replace("/");
        }
    };

    return (
        <div className="border-t border-white/10 p-4">

            <div className="flex items-center gap-3 mb-4">
                <img
                    src="https://i.pravatar.cc/100"
                    className="w-10 h-10 rounded-full border border-white/20"
                />

                <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                        {isLoading ? "..." : data?.data?.username}
                    </p>
                    <p className="text-xs text-blue-200 truncate">
                        {data?.data?.phoneNumber}
                    </p>
                </div>
            </div>

            <button
                onClick={logout}
                className="w-full cursor-pointer flex items-center justify-center gap-2 rounded-lg bg-white/10 text-white text-sm font-medium py-2.5 hover:bg-white/20 transition"
            >
                <span aria-hidden="true">🚪</span>
                خروج
            </button>

        </div>
    )
}

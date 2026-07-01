"use client";
import React from "react";
import DashboardSidebarContent from "./content";

export default function DashboardSidebar() {
    const [open, setOpen] = React.useState(false);

    return (
        <>
            {/* Desktop */}
            <div className="hidden lg:flex w-60 min-w-60 min-h-screen bg-[var(--primary)] flex-col">
                <DashboardSidebarContent />
            </div>

            {/* Mobile toggle */}
            <div className="lg:hidden">
                {open && (
                    <div className="fixed inset-0 z-40 flex">
                        <div className="w-60 bg-[var(--primary)] flex flex-col">
                            <DashboardSidebarContent />
                        </div>
                        <div className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
                    </div>
                )}
                {!open && (
                    <button onClick={() => setOpen(true)}
                        className="fixed top-3 left-3 z-50 w-10 h-10 bg-[var(--primary)]/80 text-white rounded-full flex items-center justify-center shadow-lg text-lg">
                        ☰
                    </button>
                )}
            </div>
        </>
    );
}

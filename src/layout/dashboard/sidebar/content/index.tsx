import DashboardNavbar from "./navbar";
import DashboardSidebarUser from "./user";

export default function SidebarContent() {
    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b border-white/10">
                <a href="/" className="flex items-center gap-2 font-bold text-lg text-white">
                    🏠 DivarAds
                </a>
                <p className="text-xs text-blue-200 mt-0.5">داشبورد</p>
            </div>
            <div className="flex-1 overflow-y-auto">
                <DashboardNavbar />
            </div>
            <DashboardSidebarUser />
        </div>
    );
}

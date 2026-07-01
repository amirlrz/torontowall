import DashboardSidebar from "./sidebar";
import DashboardContent from "./content";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen">
            <DashboardSidebar />
            <DashboardContent>{children}</DashboardContent>
        </div>
    );
}

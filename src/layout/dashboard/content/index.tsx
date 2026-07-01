export default function DashboardContent({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex-1 min-h-screen overflow-y-auto bg-gray-50 p-6 lg:p-8">
            {children}
        </div>
    );
}

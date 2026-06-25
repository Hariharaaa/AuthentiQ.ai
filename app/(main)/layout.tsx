import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import ClientLiveBackground from "@/components/ClientLiveBackground";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    console.log("Dashboard Layout Rendered");
    return (
        <div className="flex h-screen overflow-hidden">
            {/* Background System */}
            <ClientLiveBackground />

            {/* Sidebar */}
            <Sidebar />

            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">

                {/* Header */}
                <Header />

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto p-6 relative z-10 scroll-smooth">
                    {children}
                </main>
            </div>
        </div>
    );
}

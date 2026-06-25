'use client';

import Link from 'next/link';
import { LayoutDashboard, FileText, History, ShieldAlert, Settings, LogOut, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import FloatingStatCard from './FloatingStatCard';

const menuItems = [
    { name: 'Dashboard', icon: FileText, href: '/dashboard' },
    { name: 'Verification History', icon: History, href: '/history' },
    { name: 'Fraud Trends', icon: ShieldAlert, href: '/trends' },
    { name: 'Settings', icon: Settings, href: '/settings' },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-72 h-full flex flex-col z-50 relative p-4">
            {/* Glass Container */}
            <div className="glass-panel-heavy h-full flex flex-col overflow-hidden relative">

                {/* Logo Area */}
                <div className="p-6 flex items-center gap-4 relative z-10">
                    <motion.div
                        whileHover={{ rotate: 360, scale: 1.1 }}
                        transition={{ duration: 0.8 }}
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(0,217,255,0.3)] cursor-pointer"
                    >
                        <ShieldCheck className="text-white w-6 h-6" />
                    </motion.div>
                    <div>
                        <h1 className="text-xl font-bold text-white tracking-wide text-glow">
                            AuthentIQ X
                        </h1>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-6 space-y-3 relative z-10">
                    {menuItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 group relative overflow-hidden",
                                    isActive
                                        ? "text-white bg-accent/10 border border-accent/20 shadow-[0_0_20px_rgba(0,217,255,0.15)]"
                                        : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
                                )}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute inset-0 bg-gradient-to-r from-accent/10 to-transparent"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    />
                                )}
                                <item.icon
                                    className={cn(
                                        "w-5 h-5 relative z-10 transition-all duration-300",
                                        isActive ? "text-accent drop-shadow-[0_0_5px_rgba(0,217,255,0.8)]" : "text-gray-500 group-hover:text-white"
                                    )}
                                />
                                <span className={cn("font-medium relative z-10 tracking-wide", isActive && "text-shadow-sm")}>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom Stats */}
                <div className="p-5 mt-auto relative z-10 space-y-4">
                    <FloatingStatCard
                        label="Fraud Caught"
                        value="78"
                        icon={ShieldCheck}
                        color="#ff3b30"
                        trend="+12%"
                    />
                    <FloatingStatCard
                        label="Avg Trust Score"
                        value="74"
                        icon={ShieldCheck}
                        color="#00d9ff"
                    />
                </div>

                {/* Gradient Overlay at bottom */}
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 to-transparent pointer-events-none z-0" />
            </div>
        </aside>
    );
}

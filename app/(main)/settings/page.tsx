'use client';

import { User, Lock, Bell, Globe, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SettingsPage() {
    return (
        <div className="space-y-8 max-w-[800px] mx-auto pb-10">
            <div>
                <h2 className="text-2xl font-bold text-white">Settings</h2>
                <p className="text-gray-400 text-sm">Manage your account preferences and API configurations.</p>
            </div>

            {/* Profile Section */}
            <motion.div
                className="glass-panel-heavy rounded-2xl border border-white/5 overflow-hidden"
                whileHover={{ scale: 1.01, borderColor: "rgba(0, 217, 255, 0.3)" }}
                transition={{ duration: 0.3 }}
            >
                <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <User className="w-5 h-5 text-accent" /> Profile Settings
                    </h3>
                </div>
                <div className="p-6 space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 border-2 border-white/10" />
                        <div>
                            <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm border border-white/10 transition-colors">Change Avatar</button>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Full Name</label>
                            <input type="text" defaultValue="John Doe" className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-accent/50" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Email Address</label>
                            <input type="email" defaultValue="admin@authentiq.x" className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-accent/50" />
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Security Section */}
            <motion.div
                className="glass-panel-heavy rounded-2xl border border-white/5 overflow-hidden"
                whileHover={{ scale: 1.01, borderColor: "rgba(189, 0, 255, 0.4)" }}
                transition={{ duration: 0.3 }}
            >
                <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Lock className="w-5 h-5 text-accent" /> Security & API
                    </h3>
                </div>
                <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-white/5">
                        <div>
                            <p className="text-white font-medium">Two-Factor Authentication</p>
                            <p className="text-sm text-gray-400">Add an extra layer of security to your account.</p>
                        </div>
                        <div className="w-12 h-6 bg-accent rounded-full relative cursor-pointer">
                            <div className="absolute right-1 top-1 w-4 h-4 bg-black rounded-full shadow" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-white/5">
                        <div>
                            <p className="text-white font-medium">API Keys</p>
                            <p className="text-sm text-gray-400">Manage keys for external integrations.</p>
                        </div>
                        <button className="text-accent text-sm flex items-center gap-1 hover:underline">Manage <ChevronRight className="w-4 h-4" /></button>
                    </div>
                </div>
            </motion.div>

            {/* Notifications */}
            <motion.div
                className="glass-panel-heavy rounded-2xl border border-white/5 overflow-hidden"
                whileHover={{ scale: 1.01, borderColor: "rgba(0, 217, 255, 0.3)" }}
                transition={{ duration: 0.3 }}
            >
                <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Bell className="w-5 h-5 text-accent" /> Notifications
                    </h3>
                </div>
                <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-gray-300">Email Alerts for High Risk Fraud</span>
                        <input type="checkbox" defaultChecked className="accent-accent w-4 h-4" />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-gray-300">Weekly Summary Reports</span>
                        <input type="checkbox" defaultChecked className="accent-accent w-4 h-4" />
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

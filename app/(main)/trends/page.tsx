'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ArrowUpRight, TrendingUp, Users, ShieldAlert } from 'lucide-react';
import FloatingStatCard from '@/components/FloatingStatCard';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function TrendsPage() {
    const [data, setData] = useState<any[]>([]);
    const [stats, setStats] = useState({ totalVerified: 0, fraudCaught: 0, avgScore: 0 });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [trendsRes, statsRes] = await Promise.all([
                    fetch('/api/trends'),
                    fetch('/api/stats')
                ]);

                const trendsData = await trendsRes.json();
                const statsData = await statsRes.json();

                setData(trendsData);
                setStats(statsData);
            } catch (error) {
                console.error('Failed to load trends:', error);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10">
            <div>
                <h2 className="text-2xl font-bold text-white">Fraud Analytics</h2>
                <p className="text-gray-400 text-sm">Real-time insights on verification patterns and risk detection.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FloatingStatCard
                    label="Total Scans"
                    value={stats.totalVerified.toString()}
                    icon={TrendingUp}
                    color="#00d9ff"
                    trend="+12.5% this week"
                />
                <FloatingStatCard
                    label="Fraud Detected"
                    value={stats.fraudCaught.toString()}
                    icon={ShieldAlert}
                    color="#ff3b30"
                    trend="+5% vs last week"
                />
                <FloatingStatCard
                    label="Avg Trust Score"
                    value={stats.avgScore.toString()}
                    icon={Users}
                    color="#3b82f6"
                    trend="-2% improved efficiency"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <motion.div
                    className="glass-panel-heavy p-6 relative overflow-hidden h-[400px]"
                    whileHover={{ scale: 1.01, borderColor: "rgba(0, 217, 255, 0.3)" }}
                    transition={{ duration: 0.3 }}
                >
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <ArrowUpRight className="w-4 h-4 text-accent" />
                        Verification Activity
                    </h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="colorVerified" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00d9ff" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#00d9ff" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} opacity={0.3} />
                            <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(5, 5, 17, 0.8)',
                                    borderColor: 'rgba(255, 255, 255, 0.1)',
                                    borderRadius: '12px',
                                    backdropFilter: 'blur(10px)',
                                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)'
                                }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Area type="monotone" dataKey="verified" stroke="#00d9ff" strokeWidth={3} fillOpacity={1} fill="url(#colorVerified)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>

                <motion.div
                    className="glass-panel-heavy p-6 relative overflow-hidden h-[400px]"
                    whileHover={{ scale: 1.01, borderColor: "rgba(255, 59, 48, 0.3)" }}
                    transition={{ duration: 0.3 }}
                >
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-status-danger" />
                        Fraud vs Clean Scans
                    </h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} opacity={0.3} />
                            <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(5, 5, 17, 0.8)',
                                    borderColor: 'rgba(255, 255, 255, 0.1)',
                                    borderRadius: '12px',
                                    backdropFilter: 'blur(10px)',
                                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)'
                                }}
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            />
                            <Bar dataKey="verified" stackId="a" fill="#00d9ff" radius={[0, 0, 4, 4]} />
                            <Bar dataKey="fraud" stackId="a" fill="#ff3b30" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>
        </div>
    );
}

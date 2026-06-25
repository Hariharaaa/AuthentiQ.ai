'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import BlurText from './reactbits/BlurText';

interface FloatingStatCardProps {
    label: string;
    value: string | number;
    icon?: LucideIcon;
    color?: string; // Hex color for glow
    trend?: string;
    className?: string;
}

export default function FloatingStatCard({
    label,
    value,
    icon: Icon,
    color = '#00d9ff', // Default Cyan
    trend,
    className
}: FloatingStatCardProps) {
    return (
        <motion.div
            className={cn(
                "relative p-5 overflow-hidden group cursor-pointer",
                className
            )}
            style={{
                background: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(22px) saturate(160%)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                borderRadius: '18px',
                boxShadow: '0 20px 45px rgba(0, 0, 0, 0.45)',
            }}
            whileHover={{
                y: -6,
                boxShadow: '0 28px 60px rgba(0, 0, 0, 0.55)',
            }}
            transition={{
                duration: 0.4,
                ease: "easeOut"
            }}
        >
            {/* Top Edge Highlight */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-50" />

            {/* Edge Glow (Subtle) */}
            <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                    boxShadow: `inset 0 0 20px ${color}20`
                }}
            />

            <div className="relative z-10 flex flex-col h-full justify-between">
                <div className="flex justify-between items-start mb-2">
                    {Icon && (
                        <div
                            className="p-2 rounded-lg bg-white/5 border border-white/10"
                            style={{ color: color, boxShadow: `0 0 10px ${color}30` }}
                        >
                            <Icon className="w-4 h-4" />
                        </div>
                    )}
                    {trend && (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-300">
                            {trend}
                        </span>
                    )}
                </div>

                <div>
                    <motion.div
                        className="text-3xl font-bold text-white tracking-tight"
                        style={{ textShadow: `0 0 15px ${color}50` }}
                    >
                        {value}
                    </motion.div>
                    <p className="text-sm text-gray-400 font-medium mt-1">{label}</p>
                </div>

                {/* Progress/Indicator Line */}
                <div className="w-full h-1 bg-white/5 rounded-full mt-4 overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '60%' }} // Static for now, could be prop
                        transition={{ duration: 1.5, delay: 0.2 }} // Slower, smoother
                        className="h-full rounded-full"
                        style={{
                            background: `linear-gradient(90deg, ${color}40, ${color})`,
                            boxShadow: `0 0 10px ${color}`
                        }}
                    />
                </div>
            </div>
        </motion.div>
    );
}

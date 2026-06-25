'use client';

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Info } from 'lucide-react';
import { motion, useSpring, useTransform, animate } from 'framer-motion';
import { useEffect, useState } from 'react';
import BlurText from './reactbits/BlurText';

interface TrustGaugeProps {
    score?: number | null;
}

export default function TrustGauge({ score }: TrustGaugeProps) {
    const isUninitialized = score === undefined;
    const actualScore = score === undefined || score === null ? 0 : score;
    const [displayScore, setDisplayScore] = useState(0);

    useEffect(() => {
        if (isUninitialized) {
            setDisplayScore(0);
            return;
        }

        let startValue = displayScore;
        const duration = 1500;
        const startTime = performance.now();
        let frameId: number;

        const animateScore = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOutQuad = progress * (2 - progress);

            setDisplayScore(Math.round(startValue + (actualScore - startValue) * easeOutQuad));

            if (progress < 1) {
                frameId = requestAnimationFrame(animateScore);
            }
        };

        frameId = requestAnimationFrame(animateScore);
        return () => cancelAnimationFrame(frameId);
    }, [actualScore, isUninitialized]);

    // Dynamic color based on score
    const getScoreColor = (s: number) => {
        if (s < 80) return '#ff3b30'; // Red
        return '#00d9ff'; // Cyan/Green
    };

    const scoreColor = isUninitialized ? '#6b7280' : getScoreColor(actualScore);
    const activeData = [
        { name: 'Score', value: isUninitialized ? 100 : displayScore },
        { name: 'Remaining', value: isUninitialized ? 0 : 100 - displayScore }
    ];

    const getTrustLabel = (s: number | null | undefined) => {
        if (s === undefined) return 'WAITING...';
        const numScore = s === null ? 0 : s;
        if (numScore < 80) return 'WARNING';
        return 'VERIFIED';
    };

    return (
        <motion.div
            className="glass-panel-heavy p-6 relative overflow-hidden h-full flex flex-col"
            whileHover={{ scale: 1.02, borderColor: "rgba(0, 217, 255, 0.3)" }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl -z-10" />

            <div className="flex justify-between items-start mb-2">
                <div>
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <BlurText text="Trust Score" delay={0.2} />
                        <motion.div whileHover={{ scale: 1.1 }}>
                            <Info className="w-4 h-4 text-gray-500 cursor-help" />
                        </motion.div>
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">AI Confidence Level</p>
                </div>

            </div>

            <div className="flex-1 flex flex-col items-center justify-center relative min-h-[200px]">
                <ResponsiveContainer width="100%" height={200} minHeight={200}>
                    <PieChart>
                        <Pie
                            data={activeData}
                            cx="50%"
                            cy="60%"
                            startAngle={180}
                            endAngle={0}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                            cornerRadius={10}
                        >
                            <Cell key="cell-0" fill={scoreColor} style={{ filter: `drop-shadow(0 0 10px ${scoreColor}40)`, transition: 'fill 0.3s ease' }} />
                            <Cell key="cell-1" fill="#152033" />
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>

                <div className="absolute top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                    <motion.div
                        className="text-5xl font-bold text-white tracking-tighter"
                        style={{ textShadow: `0 0 20px ${scoreColor}40` }}
                    >
                        {isUninitialized ? '--' : displayScore}
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1 }}
                        className="text-sm font-medium mt-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/5 inline-block"
                        style={{ color: scoreColor }}
                    >
                        {getTrustLabel(score)}
                    </motion.div>
                </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">ID: 203874</span>
                    <span className="text-xs font-mono text-gray-500">0xe66f...adf8</span>
                </div>
            </div>
        </motion.div>
    );
}

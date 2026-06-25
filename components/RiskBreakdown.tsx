'use client';

import { AlertTriangle, Eye, Database, FileX, ArrowRight, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface RiskBreakdownProps {
    data?: string | any[];
}

export default function RiskBreakdown({ data }: RiskBreakdownProps) {
    let risks: any[] = [];

    if (typeof data === 'string') {
        try {
            const parsed = JSON.parse(data);
            if (Array.isArray(parsed)) {
                risks = parsed.map((r, i) => {
                    // Handle new format with issue, evidence, severity
                    if (typeof r === 'object' && r.issue) {
                        return {
                            id: i,
                            category: r.issue,
                            details: r.evidence || 'No evidence provided',
                            severity: r.severity || 'medium',
                            score: r.severity === 'high' ? 90 : r.severity === 'medium' ? 75 : 60
                        };
                    }
                    // Handle old format (string or simple object)
                    return {
                        id: i,
                        category: 'AI Detected Issue',
                        details: typeof r === 'string' ? r : r.details || r.reason || 'Unknown issue',
                        severity: r.severity || 'high',
                        score: r.score || (85 - (i * 5))
                    };
                });
            }
        } catch (e) {
            risks = [];
        }
    } else if (Array.isArray(data)) {
        risks = data.map((r, i) => {
            // Handle new format with issue, evidence, severity
            if (typeof r === 'object' && r.issue) {
                return {
                    id: i,
                    category: r.issue,
                    details: r.evidence || 'No evidence provided',
                    severity: r.severity || 'medium',
                    score: r.severity === 'high' ? 90 : r.severity === 'medium' ? 75 : 60
                };
            }
            // Handle old format
            return {
                id: i,
                category: 'AI Detected Issue',
                details: typeof r === 'string' ? r : r.details || r.reason || 'Unknown issue',
                severity: r.severity || 'high',
                score: r.score || (85 - (i * 5))
            };
        });
    }

    // Default mock data if empty (only for visuals if needed, or show empty state)
    // For now, if empty, we show a "Secure" state
    const isEmpty = risks.length === 0;

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, x: -20 },
        show: { opacity: 1, x: 0 }
    };

    return (
        <motion.div
            className="glass-panel-heavy border border-white/5 rounded-2xl p-6 relative overflow-hidden h-full flex flex-col"
            whileHover={{ scale: 1.01, borderColor: "rgba(255, 255, 255, 0.1)" }}
            transition={{ duration: 0.3 }}
        >
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-status-warning" />
                    Risk Breakdown
                </h3>
                <motion.button
                    whileHover={{ x: 3, color: "white" }}
                    className="text-xs text-accent transition-colors flex items-center gap-1"
                >
                    Full Report <ArrowRight className="w-3 h-3" />
                </motion.button>
            </div>

            <motion.div
                className="space-y-4 flex-1"
                variants={container}
                initial="hidden"
                animate="show"
            >
                {isEmpty ? (
                    <motion.div variants={item} className="flex flex-col items-center justify-center h-40 text-gray-500">
                        <CheckCircle className="w-10 h-10 text-green-500/50 mb-3" />
                        <p>No anomalies detected yet.</p>
                        <p className="text-xs">Upload a document to scan.</p>
                    </motion.div>
                ) : (
                    risks.map((risk) => (
                        <motion.div
                            key={risk.id}
                            variants={item}
                            whileHover={{
                                scale: 1.03,
                                backgroundColor: "rgba(255,255,255,0.08)",
                                boxShadow: `0 8px 32px -4px rgba(255, 59, 48, 0.4)`
                            }}
                            className="p-4 bg-white/5 rounded-xl border border-white/5 transition-all duration-300 group cursor-pointer relative overflow-hidden"
                            style={{ borderColor: 'rgba(255, 59, 48, 0.3)' }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 translate-x-[-200%] group-hover:animate-shimmer" />

                            <div className="flex justify-between items-start mb-2 relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg text-status-danger bg-status-danger/10 border-status-danger/20 shadow-lg">
                                        <AlertTriangle className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-white text-shadow-sm">{risk.category}</h4>
                                        <p className="text-[11px] text-gray-400 mt-0.5">{risk.details}</p>
                                    </div>
                                </div>
                                <span className="text-sm font-bold text-status-danger drop-shadow-md">
                                    {risk.score}%
                                </span>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full h-1.5 bg-gray-900/50 rounded-full overflow-hidden mt-3 shadow-inner">
                                <motion.div
                                    className="h-full rounded-full bg-status-danger"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${risk.score}%` }}
                                    transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                                    style={{ boxShadow: `0 0 10px rgba(255, 59, 48, 0.4)` }}
                                />
                            </div>
                        </motion.div>
                    ))
                )}
            </motion.div>
        </motion.div>
    );
}

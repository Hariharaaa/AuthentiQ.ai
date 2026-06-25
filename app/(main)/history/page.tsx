'use client';

import { Search, Filter, Download, ExternalLink, Calendar, MinusCircle, X, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Simple Confirmation Modal Component
const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message }: any) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 max-w-sm w-full shadow-2xl relative"
            >
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white">
                    <X className="w-5 h-5" />
                </button>

                <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                        <p className="text-sm text-gray-400">{message}</p>
                    </div>

                    <div className="flex gap-3 w-full mt-2">
                        <button
                            onClick={onClose}
                            className="flex-1 py-2.5 rounded-lg bg-gray-800 text-white font-medium hover:bg-gray-700 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onConfirm}
                            className="flex-1 py-2.5 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors shadow-[0_0_15px_rgba(220,38,38,0.4)]"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default function HistoryPage() {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Delete Dialog State
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<string | null>(null);

    const fetchHistory = async () => {
        try {
            const res = await fetch('/api/history');
            const data = await res.json();
            setHistory(data);
        } catch (error) {
            console.error('Failed to fetch history:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    // Delete Handler
    const confirmDelete = (id: string) => {
        setItemToDelete(id);
        setShowDeleteConfirm(true);
    };

    const executeDelete = async () => {
        if (!itemToDelete) return;

        try {
            const res = await fetch('/api/history/delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: itemToDelete }),
            });

            if (res.ok) {
                setHistory(prev => prev.filter(item => item.verificationId !== itemToDelete));
            }
        } catch (err) {
            console.error('Failed to delete', err);
        } finally {
            setShowDeleteConfirm(false);
            setItemToDelete(null);
        }
    };

    const getStatusParams = (score: number | null) => {
        if (score === null || score === undefined) return { label: 'Pending', color: 'bg-gray-500/10 text-gray-400 border-gray-500/20' };
        if (score >= 80) return { label: 'Verified', color: 'bg-green-500/10 text-green-400 border-green-500/20' };
        if (score >= 50) return { label: 'Warning', color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' };
        return { label: 'Suspicious', color: 'bg-red-500/10 text-red-400 border-red-500/20' };
    };

    const getMatchColor = (score: number | null) => {
        if (score === null || score === undefined) return 'bg-gray-500';
        if (score >= 80) return 'bg-green-500';
        if (score >= 50) return 'bg-orange-500';
        return 'bg-red-500';
    };

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10">
            <ConfirmDialog
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={executeDelete}
                title="Delete Record"
                message="Are you sure you want to delete this verification record? This action cannot be undone."
            />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">Verification History</h2>
                    <p className="text-gray-400 text-sm">Audit trail of all document verifications on blockchain.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search Hash or ID..."
                            className="bg-black/20 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-accent/50 w-64"
                        />
                    </div>
                    <button className="p-2 bg-background-secondary border border-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                        <Filter className="w-4 h-4" />
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-accent/10 border border-accent/20 text-accent rounded-lg text-sm hover:bg-accent/20 transition-colors">
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                </div>
            </div>

            <div className="glass-panel-heavy border border-white/5 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-400 uppercase bg-white/5 border-b border-white/5">
                            <tr>
                                <th className="pl-14 pr-6 py-4 font-medium">Document ID</th>
                                <th className="px-6 py-4 font-medium">Timestamp</th>
                                <th className="px-6 py-4 font-medium">Type</th>
                                <th className="px-6 py-4 font-medium">Blockchain Hash</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">Trust Score</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-10 text-center text-gray-500">Loading blockchain history...</td>
                                </tr>
                            ) : history.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-10 text-center text-gray-500">No verifications found.</td>
                                </tr>
                            ) : (
                                history.map((item) => {
                                    const rawScore = item.verification?.trustScore;
                                    const score: number | null = typeof rawScore === 'number' ? rawScore : null;
                                    const status = getStatusParams(score);
                                    const dateObj = new Date(item.timestamp);

                                    return (
                                        <tr key={item.id} className="hover:bg-white/10 transition-colors group border-b border-white/5 last:border-0 relative">
                                            <td className="pl-14 pr-6 py-4 font-medium text-white relative">
                                                {/* Floating Delete Button */}
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        confirmDelete(item.verificationId);
                                                    }}
                                                    className="absolute top-1/2 -translate-y-1/2 left-3 p-1 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 border border-red-500/20 shadow-lg z-10"
                                                    title="Delete Record"
                                                >
                                                    <MinusCircle className="w-4 h-4" />
                                                </button>
                                                {item.document?.id ? item.document.id.substring(0, 8) : 'UNK'}
                                            </td>
                                            <td className="px-6 py-4 text-gray-400">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="w-3 h-3 text-gray-600" />
                                                    {dateObj.toLocaleDateString()} <span className="text-gray-600">|</span> {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-300">
                                                {item.document?.type || 'Document'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-accent/80 font-mono text-xs bg-accent/5 px-2 py-1 rounded w-fit border border-accent/10">
                                                    {item.hash.substring(0, 10)}...
                                                    <ExternalLink className="w-3 h-3 hover:text-white cursor-pointer" />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs font-medium border ${status.color}`}>
                                                    {status.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${getMatchColor(score)}`}
                                                            style={{ width: score !== null ? `${score}%` : '0%' }}
                                                        />
                                                    </div>
                                                    <span className="text-xs font-bold text-gray-300">
                                                        {score !== null ? `${score}%` : 'N/A'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="text-gray-400 hover:text-white transition-colors mr-2">Details</button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

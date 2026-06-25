'use client';

import { Bell, Search, Settings, ChevronDown, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import DecryptedText from './reactbits/DecryptedText';
import BlurText from './reactbits/BlurText';
import { useEffect, useState } from 'react';

interface HeaderProps {
    onGenerateBlockchainProof?: () => void;
    isBlockchainProofDisabled?: boolean;
}

export default function Header({ onGenerateBlockchainProof, isBlockchainProofDisabled = true }: HeaderProps) {
    const [isDisabled, setIsDisabled] = useState(true);

    useEffect(() => {
        // Listen for blockchain proof availability
        const handleAvailability = (e: any) => {
            setIsDisabled(!e.detail.available);
        };

        window.addEventListener('blockchainProofAvailable', handleAvailability);
        return () => window.removeEventListener('blockchainProofAvailable', handleAvailability);
    }, []);
    return (
        <header className="px-6 py-4 z-40 sticky top-0 pointer-events-none">
            <div className="glass-panel w-full h-16 flex items-center justify-between px-6 pointer-events-auto">
                <div className="flex items-center gap-4">
                    <h2 className="text-lg font-semibold text-white tracking-wide">
                        <DecryptedText
                            text="Verification Report"
                            speed={100}
                            animateOn="hover"
                            className="cursor-pointer"
                        />
                    </h2>
                    <div className="h-4 w-[1px] bg-white/10 mx-2" />
                    <span className="text-sm text-gray-400 flex items-center gap-2">
                        <motion.span
                            animate={{ opacity: [1, 0.5, 1], boxShadow: ["0 0 0px #00ff88", "0 0 10px #00ff88", "0 0 0px #00ff88"] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            className="w-2 h-2 rounded-full bg-status-success"
                        />
                        <BlurText text="System Online" delay={0.5} className="text-status-success text-shadow-sm" />
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <motion.button
                        whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-2 bg-white/5 text-sm text-gray-300 rounded-lg transition-all border border-white/5 flex items-center gap-2 hover:border-white/20 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                    >
                        <FileText className="w-4 h-4" />
                        API Docs
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.05, boxShadow: "0 0 20px -5px rgba(0, 217, 255, 0.5)" }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                            // Dispatch custom event to trigger blockchain modal
                            window.dispatchEvent(new CustomEvent('openBlockchainProof'));
                        }}
                        disabled={isDisabled}
                        className="px-4 py-2 bg-accent/10 text-sm text-accent rounded-lg transition-all border border-accent/20 shadow-[0_0_15px_-3px_rgba(0,217,255,0.3)] hover:bg-accent/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Generate Blockchain Proof
                    </motion.button>

                    <div className="h-8 w-[1px] bg-white/10 mx-2" />

                    <div className="flex items-center gap-3">
                        <motion.button
                            whileHover={{ scale: 1.1, rotate: 10 }}
                            className="p-2 text-gray-400 hover:text-white transition-colors relative"
                        >
                            <Bell className="w-5 h-5 drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-status-danger rounded-full border border-background shadow-[0_0_8px_#ff3b30]" />
                        </motion.button>
                        <motion.button
                            whileHover={{ rotate: 90 }}
                            transition={{ duration: 0.2 }}
                            className="p-2 text-gray-400 hover:text-white transition-colors"
                        >
                            <Settings className="w-5 h-5 drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]" />
                        </motion.button>

                        <motion.div
                            whileHover={{ backgroundColor: "rgba(255,255,255,0.05)" }}
                            className="flex items-center gap-3 pl-2 pr-2 py-1 rounded-lg border-l border-white/10 ml-2 cursor-pointer transition-colors"
                        >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 border border-white/20 shadow-[0_0_10px_rgba(189,0,255,0.3)]" />
                            <div className="text-sm hidden md:block">
                                <p className="text-white font-medium leading-none text-glow">John Doe</p>
                                <p className="text-xs text-gray-400 mt-1">Admin</p>
                            </div>
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                        </motion.div>
                    </div>
                </div>
            </div>
        </header>
    );
}

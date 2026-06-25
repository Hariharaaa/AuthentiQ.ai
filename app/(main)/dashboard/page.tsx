'use client';

import { useState, useEffect } from 'react';

import FileUpload from "@/components/FileUpload";
import TrustGauge from "@/components/TrustGauge";
import RiskBreakdown from "@/components/RiskBreakdown";
import BlockchainProofModal from "@/components/BlockchainProofModal";
import { MessageSquare, ExternalLink, RefreshCw, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import SplitText from "@/components/reactbits/SplitText";
import BlurText from "@/components/reactbits/BlurText";
import FloatingStatCard from "@/components/FloatingStatCard";



import { MinusCircle, X, AlertTriangle } from "lucide-react";

// ... existing imports ...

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

export default function Home() {
  const [stats, setStats] = useState({ totalVerified: 0, fraudCaught: 0, avgScore: 0 });
  const [history, setHistory] = useState<any[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<any>(null);
  const [currentBlock, setCurrentBlock] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showBlockchainModal, setShowBlockchainModal] = useState(false);
  const [chatQuestion, setChatQuestion] = useState('');
  const [chatAnswer, setChatAnswer] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Delete Dialog State
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [statsRes, historyRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/history')
      ]);

      const statsData = await statsRes.json();
      const historyData = await historyRes.json();

      setStats(statsData);
      setHistory(historyData);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ... existing useEffects ...

  const handleAnalysisComplete = (result: any) => {
    setCurrentAnalysis(result.verification);
    setCurrentBlock(result.block);
    setChatAnswer('');

  };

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
        // Remove from local state immediately
        setHistory(prev => prev.filter(item => item.verificationId !== itemToDelete));
        // Refresh stats
        fetch('/api/stats').then(r => r.json()).then(setStats);

        // If the deleted item is currently viewed, clear it
        if (currentAnalysis?.id === itemToDelete) {
          setCurrentAnalysis(null);
          setCurrentBlock(null);
          setChatAnswer('');
        }
      }
    } catch (err) {
      console.error('Failed to delete', err);
    } finally {
      setShowDeleteConfirm(false);
      setItemToDelete(null);
    }
  };

  const handleAskAI = async () => {
    if (!chatQuestion.trim() || !currentAnalysis) return;

    setChatLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: chatQuestion,
          documentText: currentAnalysis.documentText || '',
          verificationData: {
            trustScore: currentAnalysis.trustScore,
            riskFactors: JSON.parse(currentAnalysis.riskFactors || '[]'),
            aiSummary: currentAnalysis.aiSummary,
          },
        }),
      });

      const data = await response.json();
      if (data.success) {
        setChatAnswer(data.answer);
      } else {
        setChatAnswer('Sorry, I could not process your question. Please try again.');
      }
    } catch (error) {
      console.error('Chat error:', error);
      setChatAnswer('An error occurred. Please try again.');
    } finally {
      setChatLoading(false);
    }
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

      {/* ... Top Stats Row ... */}
      <div className="grid grid-cols-2 gap-4 md:hidden">
        <FloatingStatCard
          label="Fraud Caught"
          value={stats.fraudCaught.toString()}
          color="#ff3b30"
          trend="+5"
        />
        <FloatingStatCard
          label="Avg Score"
          value={stats.avgScore.toString()}
          color="#00d9ff"
        />
      </div>

      {/* ... Main Grid ... */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">

        {/* ... Main Upload Zone ... */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="lg:col-span-6 glass-panel-heavy p-1 relative overflow-hidden group"
          whileHover={{ borderColor: "rgba(0, 217, 255, 0.3)" }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent pointer-events-none transition-opacity duration-500 group-hover:opacity-100 opacity-50" />
          <div className="h-full w-full rounded-xl p-4 relative z-10">
            <FileUpload onAnalysisComplete={handleAnalysisComplete} />
          </div>
        </motion.div>

        {/* ... Right Panel ... */}
        <div className="lg:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* ... Risk Breakdown ... */}
          <motion.div
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="md:col-span-1"
          >
            <RiskBreakdown data={currentAnalysis?.riskFactors} />
          </motion.div>

          {/* ... Trust Gauge ... */}
          <motion.div
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="md:col-span-1"
          >
            <TrustGauge score={currentAnalysis ? currentAnalysis.trustScore : undefined} />
          </motion.div>

          {/* ... AI Highlights Panel ... */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
            whileHover={{ scale: 1.01, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.5)" }}
            className="md:col-span-2 glass-panel p-6 relative overflow-hidden shadow-lg transition-all"
          >
            {/* ... AI Panel Content ... */}
            <motion.div
              animate={{ rotate: [0, 5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 right-0 p-8 opacity-10"
            >
              <MessageSquare className="w-32 h-32 text-accent transform code-rotate-12" />
            </motion.div>

            <div className="relative z-10">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-accent" />
                </span>
                <SplitText text="AI Highlights" />
                <span className="ml-2 text-[10px] px-2 py-0.5 bg-accent/10 text-accent rounded-full border border-accent/20">GENERATED</span>
              </h3>

              <div className="bg-black/20 rounded-xl p-4 border border-white/5 backdrop-blur-md hover:bg-black/30 transition-colors">
                <p className="text-sm text-gray-300 leading-relaxed max-w-lg mb-4">
                  {chatAnswer || (currentAnalysis
                    ? currentAnalysis.aiSummary
                    : "Upload a document to generate AI insights and detect potential fraud.")}
                </p>
                {currentAnalysis && currentAnalysis.trustScore < 90 && (
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs px-2 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-md flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Issues Detected
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex gap-3">
                <input
                  type="text"
                  placeholder="Ask AI about this document..."
                  value={chatQuestion}
                  onChange={(e) => setChatQuestion(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAskAI()}
                  disabled={!currentAnalysis || chatLoading}
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-accent/50 focus:bg-black/60 transition-all placeholder:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  onClick={handleAskAI}
                  disabled={!currentAnalysis || chatLoading || !chatQuestion.trim()}
                  className="bg-accent text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-accent/90 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {chatLoading ? 'Thinking...' : 'Ask'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ... Bottom Section ... */}
      <div className="w-full">
        {/* ... Blockchain History ... */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 }}
          className="glass-panel p-6 min-h-[300px] flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">Blockchain History</h3>
            <button className="text-xs text-gray-500 hover:text-white">Filter</button>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {history.length === 0 ? (
              <p className="text-center text-gray-500 text-sm py-10">No verifications yet.</p>
            ) : (
              history.map((record) => (
                <div key={record.id} className="relative group">
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.02, backgroundColor: "rgba(0,0,0,0.3)" }}
                    className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-white/5 text-sm transition-colors cursor-pointer"
                    onClick={() => {
                      // Prevent navigation if clicking delete (handled by bubbling check or layout)
                      window.open(`/verify/${record.hash}`, '_blank');
                    }}
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-300 font-mono text-xs text-accent/80 group-hover:text-accent">
                          {record.hash.substring(0, 10)}...
                        </span>
                        <ExternalLink className="w-3 h-3 text-gray-600 group-hover:text-gray-400" />
                      </div>
                      <span className="text-[10px] text-gray-500 mt-1">
                        {new Date(record.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-right mr-6">
                      {(() => {
                        const rawScore = record.verification?.trustScore;
                        const score = typeof rawScore === 'number' ? rawScore : 0;
                        const isVerified = score >= 80;

                        return (
                          <>
                            <div className={cn(
                              "font-bold text-xs px-2 py-0.5 rounded border",
                              isVerified
                                ? "text-status-success bg-status-success/10 border-status-success/20"
                                : "text-status-danger bg-status-danger/10 border-status-danger/20"
                            )}>
                              {score}% Match
                            </div>
                            <span className="text-[10px] text-gray-600 block mt-1">
                              {isVerified ? "Verified" : "Warning"}
                            </span>
                          </>
                        );
                      })()}
                    </div>
                  </motion.div>

                  {/* Floating Delete Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      confirmDelete(record.verificationId);
                    }}
                    className="absolute -top-2 -right-2 p-1 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 border border-red-500/20 shadow-lg z-10"
                    title="Delete Record"
                  >
                    <MinusCircle className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      {/* Blockchain Proof Modal */}
      <BlockchainProofModal
        isOpen={showBlockchainModal}
        onClose={() => setShowBlockchainModal(false)}
        blockData={currentBlock}
      />
    </div>
  );
}

// Helper to keep imports clean
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

'use client';

import { useState, useEffect } from 'react';
import { X, Copy, Check, ExternalLink, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';

interface BlockchainProofModalProps {
  isOpen: boolean;
  onClose: () => void;
  blockData: {
    hash: string;
    timestamp: number;
    nonce: number;
    previousHash: string;
    verificationId: string;
  } | null;
}

export default function BlockchainProofModal({ isOpen, onClose, blockData }: BlockchainProofModalProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  useEffect(() => {
    if (blockData && isOpen) {
      const verifyUrl = `${window.location.origin}/verify/${blockData.hash}`;
      QRCode.toDataURL(verifyUrl, { width: 256, margin: 2 })
        .then(setQrCodeUrl)
        .catch(console.error);
    }
  }, [blockData, isOpen]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  if (!blockData) return null;

  const verifyUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/verify/${blockData.hash}`;
  const blockNumber = Math.floor(blockData.timestamp / 1000); // Simulated block number

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl z-50 p-4"
          >
            <div className="glass-panel-heavy p-6 relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-accent/10 rounded-xl">
                  <Shield className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Blockchain Proof</h2>
                  <p className="text-sm text-gray-400">Immutable verification record</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column - Details */}
                <div className="space-y-4">
                  {/* Transaction ID */}
                  <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                    <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                      Transaction ID
                    </label>
                    <div className="flex items-center gap-2">
                      <code className="text-sm text-accent font-mono flex-1 truncate">
                        {blockData.hash.substring(0, 32)}...
                      </code>
                      <button
                        onClick={() => copyToClipboard(blockData.hash, 'hash')}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                      >
                        {copied === 'hash' ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Block Number */}
                  <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                    <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                      Block Number
                    </label>
                    <div className="text-2xl font-bold text-white">
                      #{blockNumber.toLocaleString()}
                    </div>
                  </div>

                  {/* Timestamp */}
                  <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                    <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                      Timestamp
                    </label>
                    <div className="text-white">
                      {new Date(blockData.timestamp).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(blockData.timestamp).toISOString()}
                    </div>
                  </div>

                  {/* Nonce */}
                  <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                    <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                      Proof of Work (Nonce)
                    </label>
                    <div className="text-white font-mono">
                      {blockData.nonce}
                    </div>
                  </div>
                </div>

                {/* Right Column - QR Code */}
                <div className="flex flex-col items-center justify-center">
                  <div className="bg-white p-4 rounded-2xl mb-4">
                    {qrCodeUrl && (
                      <img src={qrCodeUrl} alt="Verification QR Code" className="w-64 h-64" />
                    )}
                  </div>
                  <p className="text-sm text-gray-400 text-center mb-4">
                    Scan to verify on any device
                  </p>
                  <a
                    href={verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-accent hover:text-white transition-colors text-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open verification page
                  </a>
                </div>
              </div>

              {/* Verification URL */}
              <div className="mt-6 bg-black/30 rounded-xl p-4 border border-white/5">
                <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                  Public Verification URL
                </label>
                <div className="flex items-center gap-2">
                  <code className="text-sm text-gray-300 font-mono flex-1 truncate">
                    {verifyUrl}
                  </code>
                  <button
                    onClick={() => copyToClipboard(verifyUrl, 'url')}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    {copied === 'url' ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  Verified on blockchain
                </div>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-accent text-black rounded-lg font-medium hover:bg-accent/90 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

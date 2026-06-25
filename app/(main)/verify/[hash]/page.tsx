'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Shield, CheckCircle, XCircle, Clock, AlertTriangle, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

interface VerificationData {
  block: {
    hash: string;
    timestamp: number;
    nonce: number;
    previousHash: string;
  };
  verification: {
    trustScore: number;
    riskFactors: any[];
    aiSummary: string;
    verifiedAt: number;
  };
  document: {
    filename: string;
    type: string;
    size: number;
  };
  status: 'valid' | 'invalid' | 'tampered';
  tamperDetails?: string;
}

export default function VerifyPage() {
  const params = useParams();
  const hash = params.hash as string;
  const [data, setData] = useState<VerificationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hash) {
      fetch(`/api/verify/${hash}`)
        .then(res => res.json())
        .then(result => {
          if (result.error) {
            setError(result.error);
          } else {
            setData(result);
          }
          setLoading(false);
        })
        .catch(err => {
          setError('Failed to fetch verification data');
          setLoading(false);
        });
    }
  }, [hash]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#050511] to-[#0a0a1a]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Verifying blockchain record...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#050511] to-[#0a0a1a] p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel-heavy p-8 max-w-md w-full text-center"
        >
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Verification Not Found</h1>
          <p className="text-gray-400 mb-6">
            {error || 'The requested verification record does not exist on the blockchain.'}
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-accent text-black rounded-lg font-medium hover:bg-accent/90 transition-colors"
          >
            Return Home
          </a>
        </motion.div>
      </div>
    );
  }

  const isValid = data.status === 'valid';
  const isTampered = data.status === 'tampered';
  const blockNumber = Math.floor(data.block.timestamp / 1000);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050511] to-[#0a0a1a] p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full mb-4">
            <Shield className="w-4 h-4 text-accent" />
            <span className="text-sm text-gray-400">Public Blockchain Verification</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Document Verification</h1>
          <p className="text-gray-400">Immutable proof stored on blockchain</p>
        </motion.div>

        {/* Status Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className={`glass-panel-heavy p-8 mb-6 border-2 ${isTampered
              ? 'border-red-500/50 bg-red-500/5'
              : isValid
                ? 'border-green-500/50 bg-green-500/5'
                : 'border-yellow-500/50 bg-yellow-500/5'
            }`}
        >
          <div className="flex items-center gap-4 mb-4">
            {isTampered ? (
              <AlertTriangle className="w-12 h-12 text-red-500" />
            ) : isValid ? (
              <CheckCircle className="w-12 h-12 text-green-500" />
            ) : (
              <XCircle className="w-12 h-12 text-yellow-500" />
            )}
            <div>
              <h2 className="text-2xl font-bold text-white">
                {isTampered ? 'Document Tampered' : isValid ? 'Verification Valid' : 'Verification Invalid'}
              </h2>
              <p className="text-gray-400">
                {isTampered
                  ? 'This document has been altered since verification'
                  : isValid
                    ? 'Document authenticity confirmed'
                    : 'Document failed verification checks'}
              </p>
            </div>
          </div>

          {isTampered && data.tamperDetails && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mt-4">
              <p className="text-red-400 text-sm">
                <strong>⚠️ Hash Mismatch Detected:</strong> {data.tamperDetails}
              </p>
            </div>
          )}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Trust Score */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel p-6"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-accent" />
              Trust Score
            </h3>
            <div className="text-center">
              <div
                className={`text-6xl font-bold mb-2 ${data.verification.trustScore >= 80
                    ? 'text-green-500'
                    : data.verification.trustScore >= 60
                      ? 'text-yellow-500'
                      : 'text-red-500'
                  }`}
              >
                {data.verification.trustScore}
              </div>
              <div className="text-sm text-gray-400">
                {data.verification.trustScore >= 80
                  ? 'High Trust'
                  : data.verification.trustScore >= 60
                    ? 'Moderate Trust'
                    : 'Low Trust'}
              </div>
            </div>
          </motion.div>

          {/* Timestamp */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel p-6"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-accent" />
              Verification Time
            </h3>
            <div className="space-y-2">
              <div className="text-white">
                {new Date(data.verification.verifiedAt).toLocaleString()}
              </div>
              <div className="text-xs text-gray-500">
                {new Date(data.verification.verifiedAt).toISOString()}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Blockchain Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-panel p-6 mb-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Blockchain Details</h3>
          <div className="space-y-4">
            <div className="bg-black/30 rounded-lg p-4">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-1 block">
                Transaction Hash
              </label>
              <code className="text-sm text-accent font-mono break-all">{data.block.hash}</code>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black/30 rounded-lg p-4">
                <label className="text-xs text-gray-400 uppercase tracking-wider mb-1 block">
                  Block Number
                </label>
                <div className="text-white font-semibold">#{blockNumber.toLocaleString()}</div>
              </div>
              <div className="bg-black/30 rounded-lg p-4">
                <label className="text-xs text-gray-400 uppercase tracking-wider mb-1 block">
                  Nonce
                </label>
                <div className="text-white font-mono">{data.block.nonce}</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Document Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-panel p-6 mb-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Document Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-black/30 rounded-lg p-4">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-1 block">
                Filename
              </label>
              <div className="text-white truncate">{data.document.filename}</div>
            </div>
            <div className="bg-black/30 rounded-lg p-4">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-1 block">
                File Type
              </label>
              <div className="text-white">{data.document.type}</div>
            </div>
            <div className="bg-black/30 rounded-lg p-4">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-1 block">
                File Size
              </label>
              <div className="text-white">{(data.document.size / 1024).toFixed(2)} KB</div>
            </div>
          </div>
        </motion.div>

        {/* AI Analysis */}
        {data.verification.riskFactors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-panel p-6 mb-6"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Risk Factors Detected</h3>
            <div className="space-y-2">
              {data.verification.riskFactors.map((risk: any, idx: number) => (
                <div key={idx} className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-sm text-gray-300">
                      {typeof risk === 'string' ? risk : risk.issue || 'Unknown issue'}
                    </span>
                    {typeof risk === 'object' && risk.evidence && (
                      <span className="text-xs text-red-400 mt-1">{risk.evidence}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center"
        >
          <a
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-black rounded-lg font-medium hover:bg-accent/90 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Verify Your Own Document
          </a>
        </motion.div>
      </div>
    </div>
  );
}

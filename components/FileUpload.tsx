'use client';

import { useState } from 'react';
import { Upload, FileText, X, CheckCircle, Scan, Shield, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface FileUploadProps {
    onAnalysisComplete?: (results: any) => void;
}

export default function FileUpload({ onAnalysisComplete }: FileUploadProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processStep, setProcessStep] = useState<string>('');
    const [preview, setPreview] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [analysisResult, setAnalysisResult] = useState<any>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleFile = async (selectedFile: File) => {
        setFile(selectedFile);
        const objectUrl = URL.createObjectURL(selectedFile);
        setPreview(objectUrl);
        setError(null);
        setIsProcessing(true);
        setAnalysisResult(null);

        try {
            // 1. Upload File
            setProcessStep('Uploading document...');
            const formData = new FormData();
            formData.append('file', selectedFile);

            const uploadRes = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            if (!uploadRes.ok) throw new Error('Upload failed');
            const uploadData = await uploadRes.json();
            const documentId = uploadData.document.id;

            // 2. Trigger Analysis
            setProcessStep('Analyzing content & metadata...');
            // Artificial delay for UX
            await new Promise(resolve => setTimeout(resolve, 1500));

            const analyzeRes = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ documentId }),
            });

            if (!analyzeRes.ok) throw new Error('Analysis failed');
            const analysisData = await analyzeRes.json();

            setAnalysisResult(analysisData);
            setProcessStep('Verification Complete');

            if (onAnalysisComplete) {
                onAnalysisComplete(analysisData);
            }

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Something went wrong');
        } finally {
            setIsProcessing(false);
        }
    };

    const clearFile = () => {
        setFile(null);
        setPreview(null);
        setIsProcessing(false);
        setError(null);
        setAnalysisResult(null);
    };

    return (
        <div className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <FileText className="text-accent w-5 h-5" />
                    Document Upload
                </h3>
                <span className="text-xs text-gray-400 bg-white/5 px-2 py-1 rounded">Supported: PDF, JPG, PNG</span>
            </div>

            <div
                className={cn(
                    "flex-1 border-2 border-dashed rounded-xl transition-all duration-300 relative overflow-hidden group backdrop-blur-sm",
                    isDragging ? "border-accent bg-accent/10 scale-[0.99] shadow-[0_0_30px_rgba(0,217,255,0.2)]" : "border-accent/30 bg-accent/5 hover:border-accent/50 hover:bg-accent/10 hover:shadow-[0_0_20px_rgba(0,217,255,0.15)]",
                    preview ? "border-none p-0" : "p-8 flex flex-col items-center justify-center gap-4 text-center"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent skew-x-12 translate-x-[-150%] group-hover:animate-shimmer pointer-events-none" />


                {!preview ? (
                    <div
                        className="flex flex-col items-center pointer-events-none relative z-10"
                    >
                        <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(0,217,255,0.2)] border border-accent/20">
                            <Upload className="w-8 h-8 text-accent/70 group-hover:text-accent transition-colors drop-shadow-[0_0_5px_rgba(0,217,255,0.5)]" />
                        </div>
                        <p className="text-gray-300 font-medium text-lg text-glow">Drag & drop your file here</p>
                        <p className="text-gray-500 text-sm mt-1">or click to browse</p>
                        {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
                    </div>
                ) : (
                    <div
                        className="relative w-full h-full bg-black/40 rounded-xl overflow-hidden group/preview"
                    >
                        {/* Image Preview */}
                        <div className="relative w-full h-full p-4">
                            <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg shadow-2xl opacity-80" />

                            {/* Risk Highlights Overlay */}
                            {analysisResult?.verification?.riskFactors && (() => {
                                try {
                                    const risks = JSON.parse(analysisResult.verification.riskFactors);
                                    const highRisks = Array.isArray(risks) ? risks.filter((r: any) =>
                                        (typeof r === 'object' && r.severity === 'high') ||
                                        (typeof r === 'string' && analysisResult.verification.trustScore < 70)
                                    ) : [];

                                    if (highRisks.length > 0) {
                                        return (
                                            <div className="absolute top-4 left-4 right-4 max-h-32 overflow-y-auto bg-black/90 backdrop-blur-md rounded-lg p-3 border border-red-500/30 space-y-2">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <AlertTriangle className="w-4 h-4 text-red-400" />
                                                    <span className="text-xs font-semibold text-red-400">High Risk Issues Detected</span>
                                                </div>
                                                {highRisks.map((risk: any, idx: number) => (
                                                    <div key={idx} className="text-xs bg-red-500/10 border border-red-500/20 rounded p-2">
                                                        <p className="text-red-300 font-medium mb-1">
                                                            {typeof risk === 'object' ? risk.issue : risk}
                                                        </p>
                                                        {typeof risk === 'object' && risk.evidence && (
                                                            <p className="text-gray-400 text-[10px]">Evidence: {risk.evidence}</p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        );
                                    }
                                } catch (e) {
                                    return null;
                                }
                                return null;
                            })()}

                            {/* Overlay Scanning Effect */}
                            {isProcessing && (
                                <div className="absolute inset-0 z-10 overflow-hidden pointer-events-none">
                                    <motion.div
                                        className="w-full h-[2px] bg-accent shadow-[0_0_20px_2px_rgba(0,217,255,0.7)]"
                                        animate={{ top: ['0%', '100%', '0%'] }}
                                        transition={{ duration: 2, ease: "linear", repeat: Infinity }}
                                    />
                                    <div className="absolute inset-0 bg-accent/5" />
                                </div>
                            )}
                        </div>

                        {/* Actions Overlay */}
                        <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
                            <button onClick={clearFile} className="p-2 bg-black/60 hover:bg-red-500/20 text-white/70 hover:text-red-400 rounded-lg backdrop-blur-md transition-colors border border-white/10">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Status Badge */}
                        <div className="absolute bottom-4 left-4 right-4 z-20">
                            <div className="bg-black/90 backdrop-blur-md rounded-xl p-3 border border-white/10 flex items-center justify-between shadow-xl">
                                <div className="flex items-center gap-3">
                                    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                                        isProcessing ? "bg-blue-500/20 text-blue-400" :
                                            error ? "bg-red-500/20 text-red-400" :
                                                "bg-green-500/20 text-green-400"
                                    )}>
                                        {isProcessing ? <Scan className="w-5 h-5 animate-spin-slow" /> :
                                            error ? <AlertTriangle className="w-5 h-5" /> :
                                                <Shield className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm text-white">{file?.name}</p>
                                        <p className="text-xs text-gray-400">
                                            {error ? "Error Uploading" : isProcessing ? processStep : "Detailed Analysis Ready"}
                                        </p>
                                    </div>
                                </div>
                                {!isProcessing && !error && analysisResult && (() => {
                                    const score = analysisResult.verification?.trustScore || 0;
                                    const isVerified = score >= 80;
                                    return (
                                        <div className={cn("flex items-center gap-2 px-3 py-1 rounded-full border",
                                            isVerified ? "bg-green-500/10 border-green-500/20" : "bg-red-500/10 border-red-500/20"
                                        )}>
                                            {isVerified ? (
                                                <CheckCircle className={cn("w-3 h-3", isVerified ? "text-green-500" : "text-red-500")} />
                                            ) : (
                                                <AlertTriangle className="w-3 h-3 text-red-500" />
                                            )}
                                            <span className={cn("text-xs font-medium",
                                                isVerified ? "text-green-500" : "text-red-500"
                                            )}>
                                                {score}% {isVerified ? "Verified" : "Warning"}
                                            </span>
                                        </div>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>
                )}

                <input
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:pointer-events-none"
                    disabled={!!preview}
                    onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                            handleFile(e.target.files[0]);
                        }
                    }}
                />
            </div>
        </div >
    );
}

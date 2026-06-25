import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { generateHash } from '@/lib/blockchain';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ hash: string }> }
) {
  try {
    const { hash } = await params;

    if (!hash) {
      return NextResponse.json({ error: 'Hash parameter is required' }, { status: 400 });
    }

    const db = storage.readDB();

    // Find the block with this hash
    const block = db.blocks.find(b => b.hash === hash);

    if (!block) {
      return NextResponse.json({ error: 'Verification record not found' }, { status: 404 });
    }

    // Get associated verification and document
    const verification = db.verifications.find(v => v.id === block.verificationId);
    const document = verification ? db.documents.find(d => d.id === verification.documentId) : null;

    if (!verification || !document) {
      return NextResponse.json({ error: 'Associated data not found' }, { status: 404 });
    }

    // Verify blockchain integrity (tamper detection)
    const recalculatedHash = generateHash({
      previousHash: block.previousHash,
      timestamp: block.timestamp,
      data: {
        verificationId: verification.id,
        score: verification.trustScore,
        timestamp: block.timestamp
      },
      nonce: block.nonce
    });

    const isTampered = recalculatedHash !== block.hash;
    const score = verification.trustScore === null ? 0 : verification.trustScore;
    const status = isTampered ? 'tampered' : score >= 50 ? 'valid' : 'invalid';

    // Parse risk factors
    let riskFactors: string[] = [];
    try {
      riskFactors = JSON.parse(verification.riskFactors);
    } catch (e) {
      riskFactors = [];
    }

    return NextResponse.json({
      block: {
        hash: block.hash,
        timestamp: block.timestamp,
        nonce: block.nonce,
        previousHash: block.previousHash
      },
      verification: {
        trustScore: verification.trustScore,
        riskFactors,
        aiSummary: verification.aiSummary,
        verifiedAt: verification.verifiedAt
      },
      document: {
        filename: document.filename,
        type: document.type,
        size: document.size
      },
      status,
      tamperDetails: isTampered
        ? `Expected hash: ${recalculatedHash.substring(0, 16)}... but got: ${block.hash.substring(0, 16)}...`
        : undefined
    });

  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json({ error: 'Failed to verify record' }, { status: 500 });
  }
}

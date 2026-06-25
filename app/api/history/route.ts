import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

export async function GET() {
    try {
        const history = storage.getHistory()
            .map(verification => ({
                ...verification,
                verification: {
                    ...storage.readDB().verifications.find(v => v.id === verification.verificationId)
                },
                document: {
                    ...storage.readDB().documents.find(d => d.id === storage.readDB().verifications.find(v => v.id === verification.verificationId)?.documentId)
                }
            })).sort((a, b) => b.timestamp - a.timestamp);

        return NextResponse.json(history);
    } catch (error) {
        console.error('History fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
    }
}

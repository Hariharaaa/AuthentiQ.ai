import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

export async function GET() {
    try {
        const trends = storage.getTrends();
        return NextResponse.json(trends);
    } catch (error) {
        console.error('Error fetching trends:', error);
        return NextResponse.json(
            { error: 'Failed to fetch trends data' },
            { status: 500 }
        );
    }
}

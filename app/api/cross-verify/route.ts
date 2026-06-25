import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || 'dummy-key',
});

export async function POST(req: NextRequest) {
    try {
        const { mainDocumentId, referenceDocumentId } = await req.json();

        if (!mainDocumentId || !referenceDocumentId) {
            return NextResponse.json({ error: 'Missing document IDs' }, { status: 400 });
        }

        const documents = storage.getDocuments();
        const mainDoc = documents.find((d: any) => d.id === mainDocumentId);
        const refDoc = documents.find((d: any) => d.id === referenceDocumentId);

        if (!mainDoc || !refDoc) {
            return NextResponse.json({ error: 'Documents not found' }, { status: 404 });
        }

        const prompt = `You are a strict compliance AI verifying the identity match between two documents.
Document 1 (Main Certificate Uploaded): Filename: ${mainDoc.filename}
Document 2 (Reference ID Uploaded): Filename: ${refDoc.filename}

Task: Determine if there is a name mismatch between these two documents. Infer the names from the filenames or context provided.
If the names don't match, or if it appears to belong to different individuals, set "match" to false and provide a reason. 
If they match or are highly likely the same person, set "match" to true.
Output MUST be valid JSON only, in this exact format:
{
  "match": boolean,
  "reason": "explanation string"
}`;

        let match = false;
        let reason = "Unable to verify name match.";

        if (process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'dummy-key') {
            try {
                const message = await anthropic.messages.create({
                    model: 'claude-3-haiku-20240307',
                    max_tokens: 300,
                    temperature: 0.1,
                    messages: [
                        { role: 'user', content: prompt }
                    ],
                });

                const textContent = message.content[0].type === 'text' ? message.content[0].text : '';
                let jsonStr = textContent;
                if (textContent.includes('```json')) {
                    jsonStr = textContent.split('```json')[1].split('```')[0].trim();
                } else if (textContent.includes('```')) {
                    jsonStr = textContent.split('```')[1].split('```')[0].trim();
                }

                if (jsonStr) {
                    const result = JSON.parse(jsonStr);
                    match = !!result.match;
                    reason = result.reason || "";
                }
            } catch (err) {
                console.error("AI cross verify failed", err);
            }
        } else {
            // Mock fallback logic if no API key
            const mainName = mainDoc.filename.toLowerCase();
            const refName = refDoc.filename.toLowerCase();

            // Simple naive overlap check for mock mode
            const mainWords = mainName.replace(/[^a-z0-9]/g, ' ').split(' ').filter(Boolean);
            const hasOverlap = mainWords.some(w => w.length > 2 && refName.includes(w));

            match = hasOverlap;
            reason = hasOverlap ? "Names match based on mock check." : "Name mismatch detected in mock logic.";
        }

        return NextResponse.json({
            success: true,
            match,
            reason
        });
    } catch (err) {
        console.error('Cross-verify route error:', err);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

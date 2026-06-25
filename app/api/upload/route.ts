import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const filename = file.name.replace(/\s+/g, '_'); // Sanitize
        const uniqueName = `${Date.now()}-${filename}`;

        // Ensure uploads directory exists
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filePath = path.join(uploadDir, uniqueName);
        fs.writeFileSync(filePath, buffer);

        // Save to DB
        const doc = {
            id: uuidv4(),
            filename: file.name,
            type: file.type,
            mimeType: file.type, // Add mimeType for compatibility
            size: file.size,
            url: `/uploads/${uniqueName}`,
            filePath: `/uploads/${uniqueName}`, // Add filePath for compatibility
            uploadedAt: Date.now(), // Add uploadedAt for compatibility
            createdAt: Date.now()
        };

        storage.addDocument(doc);

        return NextResponse.json({ success: true, document: doc });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}

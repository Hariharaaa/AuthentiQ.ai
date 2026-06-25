import fs from 'fs';
import path from 'path';

export interface Document {
    id: string;
    filename: string;
    type: string;
    size: number;
    url: string; // Absolute or relative path as needed
    createdAt: number;
}

export interface Verification {
    id: string;
    documentId: string;
    trustScore: number | null;
    riskFactors: string; // JSON string of risk details
    aiSummary: string;
    verifiedAt: number;
}

export interface Block {
    id: string;
    verificationId: string;
    hash: string;
    previousHash: string;
    nonce: number;
    timestamp: number;
}

interface Database {
    documents: Document[];
    verifications: Verification[];
    blocks: Block[];
}

const dbPath = path.join(process.cwd(), 'data', 'db.json');

function readDB(): Database {
    try {
        if (!fs.existsSync(dbPath)) {
            const initial: Database = { documents: [], verifications: [], blocks: [] };
            fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2));
            return initial;
        }
        const data = fs.readFileSync(dbPath, 'utf-8');
        return JSON.parse(data) as Database;
    } catch (err) {
        console.error('Error reading DB:', err);
        return { documents: [], verifications: [], blocks: [] };
    }
}

function writeDB(data: Database) {
    try {
        fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error('Error writing DB:', err);
    }
}

export const storage = {
    addDocument: (doc: Document) => {
        const db = readDB();
        db.documents.push(doc);
        writeDB(db);
        return doc;
    },

    getDocuments: () => {
        const db = readDB();
        return db.documents;
    },

    addVerification: (ver: Verification) => {
        const db = readDB();
        db.verifications.push(ver);
        writeDB(db);
        return ver;
    },

    addBlock: (block: Block) => {
        const db = readDB();
        db.blocks.push(block);
        writeDB(db);
        return block;
    },

    readDB: readDB,

    getHistory: () => {
        const db = readDB();
        // Return combined history (Block + Verification + Document)
        // Sort by timestamp desc
        return db.blocks.map(block => {
            const verification = db.verifications.find(v => v.id === block.verificationId);
            const document = verification ? db.documents.find(d => d.id === verification.documentId) : null;
            return {
                ...block,
                verification,
                document
            };
        }).sort((a, b) => b.timestamp - a.timestamp);
    },

    getStats: () => {
        const db = readDB();
        const validVerifications = db.verifications.filter(v => typeof v.trustScore === 'number');
        const fraudulent = validVerifications.filter(v => v.trustScore !== null && v.trustScore < 50).length;
        const avgScore = validVerifications.length > 0
            ? Math.round(validVerifications.reduce((acc, v) => acc + (v.trustScore as number), 0) / validVerifications.length)
            : 0;

        return {
            totalVerified: db.verifications.length,
            fraudCaught: fraudulent,
            avgScore
        };
    },

    getTrends: () => {
        const db = readDB();
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(today);
            d.setDate(d.getDate() - (6 - i));
            return d;
        });

        return last7Days.map(date => {
            const dayName = days[date.getDay()];
            const dateStr = date.toDateString(); // "Fri Feb 07 2026"

            // Filter verifications for this day
            const dailyVerifications = db.verifications.filter(v => {
                const vDate = new Date(v.verifiedAt).toDateString();
                return vDate === dateStr;
            });

            const fraud = dailyVerifications.filter(v => typeof v.trustScore === 'number' && v.trustScore < 70).length;
            const verified = dailyVerifications.filter(v => typeof v.trustScore === 'number' && v.trustScore >= 70).length;

            return {
                name: dayName,
                fraud,
                verified
            };
        });
    },

    deleteVerification: (id: string) => {
        const db = readDB();

        // Find verification to get linked document
        const verification = db.verifications.find(v => v.id === id);

        // Filter out the verification
        db.verifications = db.verifications.filter(v => v.id !== id);

        // Filter out associated blocks
        db.blocks = db.blocks.filter(b => b.verificationId !== id);

        // Filter out associated document if it exists
        if (verification) {
            db.documents = db.documents.filter(d => d.id !== verification.documentId);
        }

        writeDB(db);
        return true;
    }
};

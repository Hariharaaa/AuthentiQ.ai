# Architecture Overview - Blockchain Integration

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Upload     │  │   Analysis   │  │  Blockchain  │         │
│  │   Component  │→ │   Display    │→ │    Proof     │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│         │                  │                  │                 │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                         API LAYER                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  POST /api/upload    POST /api/analyze    GET /api/verify/{hash}│
│         │                    │                      │            │
│         ▼                    ▼                      ▼            │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐     │
│  │   Storage    │    │  Blockchain  │    │   Tamper     │     │
│  │   Handler    │    │   Creator    │    │   Detector   │     │
│  └──────────────┘    └──────────────┘    └──────────────┘     │
│         │                    │                      │            │
└─────────┼────────────────────┼──────────────────────┼───────────┘
          │                    │                      │
          ▼                    ▼                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BLOCKCHAIN LAYER                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Block Creation                                          │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐        │  │
│  │  │ Hash Gen   │→ │ Proof of   │→ │  Chain     │        │  │
│  │  │ (SHA-256)  │  │ Work (PoW) │  │  Linking   │        │  │
│  │  └────────────┘  └────────────┘  └────────────┘        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      STORAGE LAYER                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  Documents   │  │ Verifications│  │   Blocks     │         │
│  │   Table      │  │    Table     │  │  (Blockchain)│         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
│  File: data/db.json                                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

### Document Verification Flow

```
User Action                API Call              Blockchain           Storage
    │                         │                      │                  │
    │ 1. Upload File          │                      │                  │
    ├────────────────────────>│                      │                  │
    │                         │ 2. Save File         │                  │
    │                         ├─────────────────────────────────────────>│
    │                         │                      │                  │
    │ 3. Analyze              │                      │                  │
    ├────────────────────────>│                      │                  │
    │                         │ 4. AI Analysis       │                  │
    │                         │    (Mock)            │                  │
    │                         │                      │                  │
    │                         │ 5. Create Block      │                  │
    │                         ├─────────────────────>│                  │
    │                         │                      │ 6. Generate Hash │
    │                         │                      │    (SHA-256)     │
    │                         │                      │                  │
    │                         │                      │ 7. Proof of Work │
    │                         │                      │    (Find Nonce)  │
    │                         │                      │                  │
    │                         │ 8. Save Block        │                  │
    │                         ├──────────────────────┼─────────────────>│
    │                         │                      │                  │
    │ 9. Display Results      │                      │                  │
    │<────────────────────────┤                      │                  │
    │                         │                      │                  │
    │ 10. Generate Proof      │                      │                  │
    │    (Click Button)       │                      │                  │
    │                         │                      │                  │
    │ 11. Show Modal          │                      │                  │
    │    + QR Code            │                      │                  │
    │<────────────────────────┤                      │                  │
```

### Public Verification Flow

```
User Action                API Call              Blockchain           Storage
    │                         │                      │                  │
    │ 1. Scan QR Code         │                      │                  │
    │    or Visit URL         │                      │                  │
    │                         │                      │                  │
    │ 2. GET /verify/{hash}   │                      │                  │
    ├────────────────────────>│                      │                  │
    │                         │ 3. Fetch Block       │                  │
    │                         ├──────────────────────┼─────────────────>│
    │                         │                      │                  │
    │                         │ 4. Recalculate Hash  │                  │
    │                         ├─────────────────────>│                  │
    │                         │                      │ 5. Compare Hashes│
    │                         │                      │    (Tamper Check)│
    │                         │                      │                  │
    │                         │ 6. Return Data       │                  │
    │                         │<─────────────────────┤                  │
    │                         │                      │                  │
    │ 7. Display Page         │                      │                  │
    │    - Trust Score        │                      │                  │
    │    - Blockchain Details │                      │                  │
    │    - Tamper Status      │                      │                  │
    │<────────────────────────┤                      │                  │
```

## Component Hierarchy

```
App (app/page.tsx)
│
├── FileUpload
│   └── Handles document upload
│
├── TrustGauge
│   ├── Displays trust score
│   └── Blockchain Proof Button
│       └── Opens BlockchainProofModal
│
├── RiskBreakdown
│   └── Shows detected risks
│
├── BlockchainProofModal (NEW)
│   ├── Transaction Details
│   ├── QR Code Generator
│   └── Copy Functions
│
└── Blockchain History
    └── Clickable items → Verification Page

Verification Page (app/verify/[hash]/page.tsx) (NEW)
│
├── Status Card (Valid/Invalid/Tampered)
├── Trust Score Display
├── Timestamp Display
├── Blockchain Details
├── Document Information
└── Risk Factors List
```

## File Structure

```
authentiq-x/
│
├── app/
│   ├── page.tsx                    # Main dashboard (MODIFIED)
│   ├── layout.tsx
│   │
│   ├── api/
│   │   ├── upload/route.ts         # Upload endpoint
│   │   ├── analyze/route.ts        # Analysis + blockchain
│   │   └── verify/
│   │       └── [hash]/route.ts     # Verification endpoint (NEW)
│   │
│   └── verify/
│       └── [hash]/page.tsx         # Public verification page (NEW)
│
├── components/
│   ├── FileUpload.tsx
│   ├── TrustGauge.tsx              # (MODIFIED - added button)
│   ├── RiskBreakdown.tsx
│   ├── BlockchainProofModal.tsx    # (NEW)
│   └── ...
│
├── lib/
│   ├── blockchain.ts               # Hash generation, PoW
│   ├── storage.ts                  # Database operations
│   └── ...
│
├── data/
│   └── db.json                     # JSON database
│
├── public/
│   └── uploads/                    # Uploaded files
│
└── Documentation/
    ├── BLOCKCHAIN_FEATURES.md      # Feature details
    ├── TESTING_GUIDE.md            # Testing instructions
    ├── BLOCKCHAIN_INTEGRATION_SUMMARY.md
    ├── QUICK_START.md
    └── ARCHITECTURE.md             # This file
```

## Technology Stack

### Frontend
- **Next.js 15.5.12** - React framework
- **React 19** - UI library
- **Framer Motion** - Animations
- **Tailwind CSS 4** - Styling
- **QRCode** - QR code generation
- **Lucide React** - Icons

### Backend
- **Next.js API Routes** - Serverless functions
- **Node.js** - Runtime
- **Crypto (built-in)** - SHA-256 hashing

### Storage
- **JSON File** - Simple database (data/db.json)
- **File System** - Document storage

### Blockchain
- **Custom Implementation** - SHA-256 + PoW
- **Proof of Work** - Nonce finding
- **Chain Linking** - Previous hash references

## Security Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      SECURITY LAYERS                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Layer 1: Cryptographic Hashing                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  SHA-256 Hash Generation                                 │  │
│  │  - Includes: previousHash + timestamp + data + nonce     │  │
│  │  - Output: 64-character hex string                       │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Layer 2: Proof of Work                                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Nonce Finding Algorithm                                 │  │
│  │  - Find nonce where hash starts with '0'                │  │
│  │  - Prevents easy block creation                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Layer 3: Chain Integrity                                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Previous Hash Linking                                   │  │
│  │  - Each block references previous block                 │  │
│  │  - Creates immutable chain                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Layer 4: Tamper Detection                                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Hash Recalculation & Comparison                        │  │
│  │  - Recalculate hash on verification                     │  │
│  │  - Compare with stored hash                             │  │
│  │  - Detect any modifications                             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Blockchain Structure

```
Block N-1                    Block N                      Block N+1
┌──────────────┐            ┌──────────────┐            ┌──────────────┐
│ Hash: abc123 │            │ Hash: def456 │            │ Hash: ghi789 │
│              │            │              │            │              │
│ PrevHash: .. │◄───────────│ PrevHash:    │◄───────────│ PrevHash:    │
│              │            │   abc123     │            │   def456     │
│ Timestamp    │            │              │            │              │
│ Nonce        │            │ Timestamp    │            │ Timestamp    │
│ Data         │            │ Nonce        │            │ Nonce        │
│              │            │ Data         │            │ Data         │
└──────────────┘            └──────────────┘            └──────────────┘
```

## API Response Formats

### POST /api/analyze Response
```json
{
  "success": true,
  "verification": {
    "id": "uuid",
    "documentId": "uuid",
    "trustScore": 85,
    "riskFactors": "[\"issue1\", \"issue2\"]",
    "aiSummary": "Document appears authentic.",
    "verifiedAt": 1738987654321
  },
  "block": {
    "id": "uuid",
    "verificationId": "uuid",
    "hash": "0abc123...",
    "previousHash": "0def456...",
    "nonce": 42,
    "timestamp": 1738987654321
  }
}
```

### GET /api/verify/{hash} Response
```json
{
  "block": {
    "hash": "0abc123...",
    "timestamp": 1738987654321,
    "nonce": 42,
    "previousHash": "0def456..."
  },
  "verification": {
    "trustScore": 85,
    "riskFactors": ["issue1", "issue2"],
    "aiSummary": "Document appears authentic.",
    "verifiedAt": 1738987654321
  },
  "document": {
    "filename": "document.pdf",
    "type": "application/pdf",
    "size": 102400
  },
  "status": "valid",
  "tamperDetails": null
}
```

## Performance Metrics

### Target Performance
- **Upload**: < 1 second
- **Analysis**: < 3 seconds
- **Block Creation**: < 1 second
- **Hash Generation**: < 100ms
- **Proof of Work**: < 500ms (current difficulty)
- **Verification Page Load**: < 1 second
- **QR Code Generation**: < 500ms

### Optimization Opportunities
1. Increase PoW difficulty for production
2. Implement caching for verification pages
3. Use CDN for static assets
4. Optimize image sizes
5. Implement lazy loading
6. Add service worker for offline support

## Scalability Considerations

### Current Limitations
- JSON file storage (not suitable for high volume)
- Single server (no load balancing)
- No caching layer
- Synchronous operations

### Scaling Solutions
1. **Database**: PostgreSQL or MongoDB
2. **Caching**: Redis for verification data
3. **Storage**: S3 or IPFS for documents
4. **Blockchain**: Real blockchain (Ethereum, Polygon)
5. **Load Balancing**: Multiple server instances
6. **CDN**: CloudFlare or AWS CloudFront
7. **Queue**: Bull or RabbitMQ for async processing

---

**Last Updated**: February 8, 2026
**Version**: 1.0.0

# Blockchain Integration Features

## Overview
AuthentiQ-X now includes full blockchain integration with immutable proof generation, QR code verification, public verification pages, and tamper detection.

## ✅ Feature 1: Blockchain Proof Button

### Location
- Main dashboard after document verification
- Inside the Trust Gauge component

### Functionality
- **Button Text**: "Generate Blockchain Proof"
- **Trigger**: Click after document verification completes
- **Opens Modal** showing:
  - **Transaction ID** (Hash): Full blockchain hash with copy button
  - **Block Number**: Simulated block number based on timestamp
  - **Timestamp**: Full date/time in local and ISO format
  - **Nonce**: Proof of work value
  - **Previous Hash**: Link to previous block
  - **QR Code**: Scannable code linking to verification page
  - **Public URL**: Shareable verification link

### Implementation
- Component: `components/BlockchainProofModal.tsx`
- Triggered from: `app/page.tsx` via TrustGauge component
- Uses `qrcode` library for QR generation

---

## ✅ Feature 2: QR Code Verification

### Functionality
- QR code automatically generated for each verification
- Links to: `/verify/{hash}`
- Scannable from any device
- Opens public verification page

### QR Code Contents
```
https://yourdomain.com/verify/{blockchain_hash}
```

### Implementation
- Generated in: `BlockchainProofModal.tsx`
- Library: `qrcode` npm package
- Size: 256x256 pixels with 2px margin
- Format: Data URL (base64 encoded PNG)

---

## ✅ Feature 3: Public Verification Page

### URL Pattern
```
/verify/{hash}
```

### Page Displays
1. **Status Badge**
   - ✅ Valid (green) - Document verified and authentic
   - ⚠️ Invalid (yellow) - Document failed verification
   - ❌ Tampered (red) - Document altered after verification

2. **Trust Score**
   - Large display of AI confidence score (0-100)
   - Color-coded: Green (80+), Yellow (60-79), Red (<60)
   - Trust level label

3. **Timestamp**
   - Verification date and time
   - ISO 8601 format
   - Local timezone display

4. **Blockchain Details**
   - Full transaction hash
   - Block number
   - Nonce (proof of work)
   - Previous block hash

5. **Document Information**
   - Original filename
   - File type (MIME)
   - File size

6. **Risk Factors** (if any)
   - List of detected issues
   - AI-generated risk descriptions

### Implementation
- Page: `app/verify/[hash]/page.tsx`
- API: `app/api/verify/[hash]/route.ts`
- Fully responsive design
- Shareable public URL
- No authentication required

---

## ✅ Feature 4: Tamper Detection

### How It Works
1. **Hash Calculation**: When document is verified, a SHA-256 hash is generated using:
   - Previous block hash
   - Timestamp
   - Verification data (ID, score)
   - Nonce (proof of work)

2. **Storage**: Hash is stored in blockchain record

3. **Verification**: When accessing `/verify/{hash}`:
   - System recalculates hash using stored data
   - Compares recalculated hash with stored hash
   - If mismatch → Document tampered

### Tamper Detection Display
When tampering is detected:
- ❌ Red alert banner
- Status: "Document Tampered"
- Message: "This document has been altered since verification"
- Details: Shows hash mismatch with expected vs actual values

### Implementation
```typescript
// Recalculate hash
const recalculatedHash = generateHash({
  previousHash: block.previousHash,
  timestamp: block.timestamp,
  data: verificationData,
  nonce: block.nonce
});

// Compare
const isTampered = recalculatedHash !== block.hash;
```

### Security Features
- Cryptographic SHA-256 hashing
- Proof of work (nonce finding)
- Chain integrity (previous hash linking)
- Immutable storage
- Public verification

---

## API Endpoints

### 1. Upload Document
```
POST /api/upload
Body: FormData with file
Returns: Document record
```

### 2. Analyze Document
```
POST /api/analyze
Body: { documentId: string }
Returns: {
  verification: { id, trustScore, riskFactors, aiSummary },
  block: { hash, timestamp, nonce, previousHash }
}
```

### 3. Verify Hash
```
GET /api/verify/{hash}
Returns: {
  block: { hash, timestamp, nonce, previousHash },
  verification: { trustScore, riskFactors, aiSummary },
  document: { filename, type, size },
  status: 'valid' | 'invalid' | 'tampered',
  tamperDetails?: string
}
```

### 4. Get History
```
GET /api/history
Returns: Array of blockchain records with verifications
```

### 5. Get Stats
```
GET /api/stats
Returns: { totalVerified, fraudCaught, avgScore }
```

---

## Data Flow

### Document Verification Flow
```
1. User uploads document → /api/upload
2. Document stored → storage.addDocument()
3. User clicks analyze → /api/analyze
4. AI analysis performed → Mock analysis (can integrate real AI)
5. Verification record created → storage.addVerification()
6. Blockchain block created → createBlock()
7. Block stored → storage.addBlock()
8. Results returned to UI
9. User clicks "Generate Blockchain Proof"
10. Modal shows blockchain details + QR code
```

### Public Verification Flow
```
1. User scans QR code or visits /verify/{hash}
2. API fetches block by hash → /api/verify/{hash}
3. System recalculates hash for tamper detection
4. Verification data retrieved
5. Status determined (valid/invalid/tampered)
6. Public page displays all information
```

---

## Database Schema

### Documents Table
```typescript
{
  id: string (UUID)
  filename: string
  type: string (MIME type)
  size: number (bytes)
  url: string (file path)
  createdAt: number (timestamp)
}
```

### Verifications Table
```typescript
{
  id: string (UUID)
  documentId: string (FK)
  trustScore: number (0-100)
  riskFactors: string (JSON array)
  aiSummary: string
  verifiedAt: number (timestamp)
}
```

### Blocks Table (Blockchain)
```typescript
{
  id: string (UUID)
  verificationId: string (FK)
  hash: string (SHA-256)
  previousHash: string
  nonce: number (proof of work)
  timestamp: number
}
```

---

## Testing the Features

### Test Feature 1: Blockchain Proof
1. Upload a document
2. Wait for analysis to complete
3. Click "Generate Blockchain Proof" button in Trust Gauge
4. Verify modal shows all blockchain details
5. Test copy buttons for hash and URL
6. Verify QR code is displayed

### Test Feature 2: QR Code
1. Generate blockchain proof
2. Use phone camera to scan QR code
3. Verify it opens verification page
4. Check all data displays correctly

### Test Feature 3: Public Verification
1. Copy verification URL from modal
2. Open in new browser/incognito window
3. Verify all information displays:
   - Trust score
   - Timestamp
   - Blockchain details
   - Document info
   - Risk factors (if any)

### Test Feature 4: Tamper Detection
1. Verify a document
2. Manually edit `data/db.json`
3. Change the `hash` value in a block record
4. Visit verification page for that hash
5. Should show "Document Tampered" warning
6. Should display hash mismatch details

---

## Security Considerations

### Current Implementation
- ✅ SHA-256 cryptographic hashing
- ✅ Proof of work (simple difficulty)
- ✅ Chain linking (previous hash)
- ✅ Tamper detection
- ✅ Public verification
- ✅ Immutable storage

### Production Recommendations
1. **Use Real Blockchain**: Integrate with Ethereum, Polygon, or similar
2. **Increase PoW Difficulty**: Current difficulty is minimal for UX
3. **Add Digital Signatures**: Sign blocks with private key
4. **Implement Merkle Trees**: For efficient verification
5. **Add Timestamping Service**: Use trusted timestamp authority
6. **Encrypt Sensitive Data**: Hash only, don't store raw data
7. **Add Access Control**: For document viewing (if needed)
8. **Implement Rate Limiting**: Prevent API abuse
9. **Add Audit Logs**: Track all verification attempts
10. **Use IPFS**: For decentralized document storage

---

## Future Enhancements

### Planned Features
- [ ] Smart contract integration (Ethereum/Polygon)
- [ ] NFT minting for verified documents
- [ ] Multi-signature verification
- [ ] Batch verification
- [ ] API key authentication
- [ ] Webhook notifications
- [ ] Email verification reports
- [ ] PDF certificate generation
- [ ] Mobile app with QR scanner
- [ ] Browser extension for instant verification

### Integration Options
- **Ethereum**: Full decentralization, higher cost
- **Polygon**: Lower fees, faster transactions
- **Hyperledger**: Private blockchain for enterprises
- **IPFS**: Decentralized file storage
- **Chainlink**: Oracle for external data
- **The Graph**: Blockchain data indexing

---

## Dependencies Added

```json
{
  "qrcode": "^1.5.x",
  "@types/qrcode": "^1.5.x"
}
```

---

## Files Created/Modified

### New Files
- `components/BlockchainProofModal.tsx` - Modal for blockchain proof display
- `app/verify/[hash]/page.tsx` - Public verification page
- `app/api/verify/[hash]/route.ts` - Verification API endpoint
- `BLOCKCHAIN_FEATURES.md` - This documentation

### Modified Files
- `app/page.tsx` - Added blockchain modal integration
- `components/TrustGauge.tsx` - Added blockchain proof button
- `package.json` - Added qrcode dependencies

### Existing Files (Used)
- `lib/blockchain.ts` - Hash generation and block creation
- `lib/storage.ts` - Database operations
- `app/api/analyze/route.ts` - Creates blockchain records

---

## Support

For issues or questions about blockchain features:
1. Check this documentation
2. Review code comments in implementation files
3. Test with sample documents
4. Verify API responses in browser DevTools

---

## License

Same as main project license.

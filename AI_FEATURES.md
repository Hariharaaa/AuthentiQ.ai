# AuthentiQ AI Features Documentation

## Overview
AuthentiQ now includes advanced AI-powered document verification features using OpenAI's GPT-4o-mini model. The AI acts as an autonomous document verification agent that analyzes documents for authenticity and fraud.

## Features Implemented

### 1. AI Document Verification (`/api/verify`)
**Endpoint:** `POST /api/verify`

**Request:**
```json
{
  "text": "OCR extracted document text"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "trust_score": 85,
    "risk_factors": ["Issue 1", "Issue 2"],
    "explanation": "Detailed analysis...",
    "confidence": 90,
    "suspicious_highlights": [
      {
        "text": "suspicious text from document",
        "reason": "why it's suspicious",
        "severity": "high"
      }
    ]
  }
}
```

**What it checks:**
- Logical inconsistencies
- Impossible timelines
- Missing issuer or authority
- Suspicious wording
- Structural anomalies

### 2. Suspicious Content Highlighting
When a document is uploaded and analyzed, the AI identifies specific suspicious parts of the document and displays them in the upload section with:
- The exact suspicious text
- Reason why it's flagged
- Severity level (low/medium/high)

**Visual Display:**
- Red-bordered overlay on the document preview
- List of suspicious highlights with explanations
- Color-coded by severity

### 3. AI-Powered Risk Breakdown
The Risk Breakdown panel now displays AI-generated risk factors instead of mock data:
- Each risk factor is analyzed by the AI
- Includes specific details about what was detected
- Shows severity and confidence scores
- Animated progress bars for visual impact

### 4. AI Chat Assistant (`/api/chat`)
**Endpoint:** `POST /api/chat`

**Request:**
```json
{
  "question": "User's question about the document",
  "documentText": "Full document content",
  "verificationData": {
    "trustScore": 85,
    "riskFactors": ["..."],
    "aiSummary": "..."
  }
}
```

**Response:**
```json
{
  "success": true,
  "answer": "AI's response to the question"
}
```

**Features:**
- Ask questions about the uploaded document
- Get insights about specific parts of the document
- Query about authenticity concerns
- Understand verification results better

**Usage in UI:**
1. Upload a document
2. Wait for analysis to complete
3. Type your question in the "Ask AI about this document..." input
4. Click "Ask" or press Enter
5. AI response appears in the AI Highlights section

## Integration Flow

```
1. User uploads document
   ↓
2. Document saved via /api/upload
   ↓
3. /api/analyze triggered
   ↓
4. Document text extracted
   ↓
5. /api/verify called with document text
   ↓
6. AI analyzes document and returns:
   - Trust score
   - Risk factors
   - Suspicious highlights
   - Detailed explanation
   ↓
7. Results displayed in UI:
   - Trust Gauge shows score
   - Risk Breakdown shows AI-detected issues
   - File Upload shows suspicious highlights
   - AI Highlights shows summary
   ↓
8. User can ask questions via AI Chat
```

## Environment Setup

Add to your `.env` file:
```env
OPENAI_API_KEY="your-openai-api-key-here"
```

## Technical Details

### Models Used
- **Primary Model:** `gpt-4o-mini`
- **Temperature:** 0.3 for verification (consistent results)
- **Temperature:** 0.7 for chat (more conversational)
- **Response Format:** JSON object for structured data

### Error Handling
- Graceful fallback to mock data if AI fails
- Proper error messages for missing API key
- Validation of AI response structure
- User-friendly error messages in UI

### Performance
- AI verification adds ~2-3 seconds to analysis
- Chat responses typically under 2 seconds
- Async processing with loading states
- No blocking of UI during AI calls

## UI Components Updated

### 1. FileUpload.tsx
- Added suspicious highlights overlay
- Shows AI-detected issues on document preview
- Red-bordered alerts for flagged content

### 2. RiskBreakdown.tsx
- Parses AI-generated risk factors
- Displays detailed explanations
- Shows severity levels

### 3. page.tsx (Main Dashboard)
- Added chat state management
- Integrated AI chat functionality
- Real-time question/answer interface

## Testing the Features

### Test Document Verification:
```bash
curl -X POST http://localhost:3000/api/verify \
  -H "Content-Type: application/json" \
  -d '{"text": "This is a test document with suspicious content."}'
```

### Test AI Chat:
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What issues were found?",
    "documentText": "Document content...",
    "verificationData": {
      "trustScore": 75,
      "riskFactors": ["Issue 1"],
      "aiSummary": "Summary..."
    }
  }'
```

## Future Enhancements

Potential improvements:
1. OCR integration for image documents
2. Multi-language support
3. Document comparison features
4. Historical pattern analysis
5. Batch document processing
6. Custom verification rules
7. Export verification reports

## Troubleshooting

**AI not working:**
- Check OPENAI_API_KEY is set in .env
- Verify API key is valid
- Check console for error messages
- Ensure openai package is installed

**Highlights not showing:**
- AI may not find suspicious content (legitimate documents)
- Check browser console for errors
- Verify document text extraction is working

**Chat not responding:**
- Ensure document is uploaded first
- Check network tab for API errors
- Verify OpenAI API quota/limits

## Security Notes

- API key stored in .env (not committed to git)
- All AI calls are server-side only
- Document text is not stored permanently
- Rate limiting recommended for production
- Input validation on all endpoints

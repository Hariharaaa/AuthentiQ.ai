# AuthentiQ AI Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Document   │  │     Risk     │  │    Trust     │         │
│  │    Upload    │  │  Breakdown   │  │    Gauge     │         │
│  │              │  │              │  │              │         │
│  │ • Preview    │  │ • AI Risks   │  │ • Score      │         │
│  │ • Highlights │  │ • Severity   │  │ • Visual     │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
│  ┌─────────────────────────────────────────────────┐           │
│  │           AI Highlights & Chat                  │           │
│  │                                                 │           │
│  │  • AI Summary                                   │           │
│  │  • Chat Input: "Ask AI about this document..." │           │
│  │  • Real-time Responses                          │           │
│  └─────────────────────────────────────────────────┘           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      NEXT.JS API ROUTES                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ /api/upload  │  │ /api/analyze │  │ /api/verify  │         │
│  │              │  │              │  │              │         │
│  │ • Save file  │  │ • Extract    │  │ • AI verify  │         │
│  │ • Return ID  │  │   text       │  │ • Return     │         │
│  │              │  │ • Call AI    │  │   results    │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
│  ┌──────────────┐                                              │
│  │  /api/chat   │                                              │
│  │              │                                              │
│  │ • Q&A with   │                                              │
│  │   context    │                                              │
│  │ • AI chat    │                                              │
│  └──────────────┘                                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      OPENAI GPT-4O-MINI                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Model: gpt-4o-mini                                             │
│  Temperature: 0.3 (verification) / 0.7 (chat)                   │
│  Response Format: JSON                                          │
│                                                                 │
│  Analyzes:                                                      │
│  • Logical inconsistencies                                      │
│  • Impossible timelines                                         │
│  • Missing issuer/authority                                     │
│  • Suspicious wording                                           │
│  • Structural anomalies                                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATA STORAGE                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  • Document metadata                                            │
│  • Verification results                                         │
│  • Trust scores                                                 │
│  • Risk factors                                                 │
│  • Suspicious highlights                                        │
│  • Blockchain records                                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Document Upload Flow

```
User Action: Upload Document
         │
         ▼
┌─────────────────┐
│  FileUpload.tsx │
│  Component      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  POST /api/     │
│  upload         │
│                 │
│  • Save file    │
│  • Return docId │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  POST /api/     │
│  analyze        │
│                 │
│  • Get document │
│  • Extract text │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  POST /api/     │
│  verify         │
│                 │
│  • Call OpenAI  │
│  • Analyze text │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  OpenAI API     │
│                 │
│  • GPT-4o-mini  │
│  • JSON output  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Response:      │
│                 │
│  • trust_score  │
│  • risk_factors │
│  • explanation  │
│  • highlights   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Store Results  │
│                 │
│  • Verification │
│  • Blockchain   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Update UI      │
│                 │
│  • Trust Gauge  │
│  • Risk Panel   │
│  • Highlights   │
└─────────────────┘
```

### 2. AI Chat Flow

```
User Action: Ask Question
         │
         ▼
┌─────────────────┐
│  page.tsx       │
│  handleAskAI()  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  POST /api/chat │
│                 │
│  Payload:       │
│  • question     │
│  • documentText │
│  • verification │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  OpenAI API     │
│                 │
│  • GPT-4o-mini  │
│  • Context-aware│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  AI Response    │
│                 │
│  • Contextual   │
│  • Detailed     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Display Answer │
│                 │
│  • AI Highlights│
│  • Panel        │
└─────────────────┘
```

## Component Interaction

```
┌──────────────────────────────────────────────────────────┐
│                       page.tsx                           │
│                    (Main Dashboard)                      │
│                                                          │
│  State Management:                                       │
│  • currentAnalysis                                       │
│  • chatQuestion / chatAnswer                             │
│  • chatLoading                                           │
│                                                          │
│  Functions:                                              │
│  • handleAnalysisComplete()                              │
│  • handleAskAI()                                         │
└──────────────────────────────────────────────────────────┘
                    │         │         │
        ┌───────────┘         │         └───────────┐
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ FileUpload   │    │ RiskBreakdown│    │ TrustGauge   │
│              │    │              │    │              │
│ Props:       │    │ Props:       │    │ Props:       │
│ • onAnalysis │    │ • data       │    │ • score      │
│   Complete   │    │              │    │              │
│              │    │ Displays:    │    │ Displays:    │
│ Shows:       │    │ • AI risks   │    │ • Trust %    │
│ • Preview    │    │ • Severity   │    │ • Visual     │
│ • Highlights │    │ • Details    │    │   gauge      │
└──────────────┘    └──────────────┘    └──────────────┘
```

## API Response Structures

### /api/verify Response
```json
{
  "success": true,
  "data": {
    "trust_score": 75,
    "risk_factors": [
      "Invalid date format detected",
      "Expiry date precedes issue date"
    ],
    "explanation": "The document contains several inconsistencies...",
    "confidence": 85,
    "suspicious_highlights": [
      {
        "text": "02/30/1990",
        "reason": "Invalid date - February only has 28/29 days",
        "severity": "high"
      }
    ]
  }
}
```

### /api/chat Response
```json
{
  "success": true,
  "answer": "Based on my analysis, I found two main issues: 1) The date of birth shows February 30th, which is impossible as February only has 28 or 29 days. 2) The expiry date is before the issue date, which is logically inconsistent."
}
```

### /api/analyze Response
```json
{
  "success": true,
  "verification": {
    "id": "uuid",
    "documentId": "uuid",
    "trustScore": 75,
    "riskFactors": "[\"Issue 1\", \"Issue 2\"]",
    "aiSummary": "Document analysis summary...",
    "suspiciousHighlights": "[{...}]",
    "documentText": "Full document text...",
    "verifiedAt": 1234567890
  },
  "block": {
    "id": "uuid",
    "hash": "blockchain-hash",
    "previousHash": "previous-hash",
    "nonce": 12345,
    "timestamp": 1234567890
  }
}
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Security Layers                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. Environment Variables                               │
│     • OPENAI_API_KEY stored in .env                     │
│     • Not committed to version control                  │
│     • Server-side only access                           │
│                                                         │
│  2. API Route Protection                                │
│     • Input validation                                  │
│     • Type checking                                     │
│     • Error handling                                    │
│                                                         │
│  3. Client-Side Security                                │
│     • No API keys exposed                               │
│     • Server-side AI calls only                         │
│     • Sanitized responses                               │
│                                                         │
│  4. Data Handling                                       │
│     • Temporary document storage                        │
│     • No permanent text storage                         │
│     • Secure file uploads                               │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Performance Considerations

```
┌─────────────────────────────────────────────────────────┐
│                    Performance Metrics                  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Document Upload:        ~500ms - 1s                    │
│  Text Extraction:        ~100ms - 500ms                 │
│  AI Verification:        ~2s - 3s                       │
│  AI Chat Response:       ~1s - 2s                       │
│  UI Update:              ~100ms                         │
│                                                         │
│  Total Analysis Time:    ~3s - 5s                       │
│                                                         │
│  Optimization Opportunities:                            │
│  • Cache repeated documents                             │
│  • Parallel processing                                  │
│  • Streaming responses                                  │
│  • Background processing                                │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Error Handling Flow

```
┌─────────────────┐
│  User Action    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Try Block      │
│  • API Call     │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
Success    Error
    │         │
    │         ▼
    │    ┌─────────────────┐
    │    │  Catch Block    │
    │    │  • Log error    │
    │    │  • User message │
    │    └────────┬────────┘
    │             │
    │             ▼
    │    ┌─────────────────┐
    │    │  Fallback       │
    │    │  • Mock data    │
    │    │  • Retry option │
    │    └────────┬────────┘
    │             │
    └─────┬───────┘
          │
          ▼
┌─────────────────┐
│  Update UI      │
│  • Show result  │
│  • Or error msg │
└─────────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────┐
│                    Technology Stack                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Frontend:                                              │
│  • Next.js 15.5.12                                      │
│  • React 19.0.0                                         │
│  • TypeScript 5                                         │
│  • Framer Motion (animations)                           │
│  • Tailwind CSS (styling)                               │
│                                                         │
│  Backend:                                               │
│  • Next.js API Routes                                   │
│  • Node.js                                              │
│  • File System (fs)                                     │
│                                                         │
│  AI/ML:                                                 │
│  • OpenAI API                                           │
│  • GPT-4o-mini model                                    │
│  • openai npm package                                   │
│                                                         │
│  Storage:                                               │
│  • Local file system                                    │
│  • JSON storage (lib/storage.ts)                        │
│  • Blockchain (lib/blockchain.ts)                       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

This architecture provides a scalable, secure, and performant foundation for AI-powered document verification.

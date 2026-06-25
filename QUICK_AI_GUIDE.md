# Quick AI Features Guide

## 🚀 Getting Started

### 1. Setup (One-time)
```bash
cd authentiq-x
npm install openai
```

### 2. Configure API Key
Your OpenAI API key is already in `.env`:
```env
OPENAI_API_KEY="sk-proj--I3exsNert1fg4T7NOstALO_..."
```

### 3. Start Server
```bash
npm run dev
```

### 4. Open Browser
Navigate to: http://localhost:3000

## 🎯 Features Overview

### Feature 1: Suspicious Content Highlighting
**What:** AI identifies and highlights suspicious text in uploaded documents
**Where:** Document upload section (left panel)
**How:** Upload any document → AI automatically scans → Red overlay shows suspicious parts

### Feature 2: AI Risk Breakdown
**What:** Detailed analysis of document authenticity issues
**Where:** Risk Breakdown panel (top right)
**How:** Automatically populated after document upload with AI-detected risks

### Feature 3: AI Chat Assistant
**What:** Ask questions about your uploaded document
**Where:** AI Highlights panel (bottom right)
**How:** 
1. Upload document
2. Type question in input box
3. Click "Ask" or press Enter
4. AI responds with contextual answer

## 📝 Example Questions to Ask AI

- "What issues did you find in this document?"
- "Why is the trust score low?"
- "Is this document authentic?"
- "What are the main red flags?"
- "Can you explain the suspicious highlights?"
- "What should I verify manually?"

## 🧪 Quick Test

### Test with Sample Document:
1. Create a file `test-doc.txt` with this content:
```
DRIVER LICENSE
Name: John Doe
DOB: 02/30/1990
Issue Date: 01/15/2025
Expiry Date: 01/15/2020
```

2. Upload it to AuthentiQ
3. AI will detect:
   - Invalid date (Feb 30th doesn't exist)
   - Expiry date before issue date
   - Other inconsistencies

### Expected Results:
- Trust Score: ~40-60% (low due to issues)
- Suspicious Highlights: Invalid dates highlighted
- Risk Factors: Specific issues listed
- AI Chat: Can answer questions about the problems

## 🔧 API Endpoints

### Verify Document
```bash
curl -X POST http://localhost:3000/api/verify \
  -H "Content-Type: application/json" \
  -d '{"text": "Your document text here"}'
```

### Chat with AI
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What issues were found?",
    "documentText": "Document content...",
    "verificationData": {}
  }'
```

## 🎨 UI Components

### 1. Document Upload (Left Panel)
- Drag & drop or click to upload
- Shows document preview
- **NEW:** Red overlay with suspicious highlights
- Status badge shows trust score

### 2. Risk Breakdown (Top Right)
- Lists all AI-detected issues
- Shows severity and confidence
- **NEW:** Real AI analysis (not mock data)
- Animated progress bars

### 3. Trust Gauge (Top Right)
- Visual trust score meter
- Color-coded (green=good, red=bad)
- Updates after AI analysis

### 4. AI Highlights (Bottom Right)
- Shows AI summary
- **NEW:** Interactive chat input
- Ask questions about document
- Real-time AI responses

## 🐛 Troubleshooting

### AI Not Working?
```bash
# Check if API key is set
cat .env | grep OPENAI_API_KEY

# Check if openai is installed
npm list openai

# Check server logs
# Look for errors in terminal where you ran 'npm run dev'
```

### No Highlights Showing?
- This is normal for legitimate documents
- AI only highlights suspicious content
- Try uploading a document with obvious errors

### Chat Not Responding?
- Make sure you uploaded a document first
- Check browser console (F12) for errors
- Verify server is running

## 📊 What AI Checks For

1. **Date Inconsistencies**
   - Invalid dates (e.g., Feb 30)
   - Impossible timelines
   - Expiry before issue

2. **Missing Information**
   - No issuer/authority
   - Missing required fields
   - Incomplete signatures

3. **Suspicious Wording**
   - Unusual phrasing
   - Grammatical errors
   - Inconsistent terminology

4. **Structural Issues**
   - Format anomalies
   - Layout problems
   - Font inconsistencies

## 💡 Tips

- **Better Results:** Upload clear, readable documents
- **Faster Analysis:** Smaller files process quicker
- **More Accurate:** Text files work best (vs images)
- **Ask Specific Questions:** Get better AI responses

## 📚 Full Documentation

- `AI_FEATURES.md` - Complete feature documentation
- `AI_IMPLEMENTATION_SUMMARY.md` - Technical implementation details
- `test-ai-verification.js` - Automated test suite

## ✅ Quick Checklist

Before using AI features:
- [ ] OpenAI API key in .env
- [ ] `npm install openai` completed
- [ ] Development server running
- [ ] Browser open to localhost:3000

Ready to test:
- [ ] Upload a document
- [ ] Check for suspicious highlights
- [ ] Review risk breakdown
- [ ] Ask AI a question
- [ ] Verify response appears

---

**Need Help?** Check the full documentation in `AI_FEATURES.md`

# Testing Guide for Blockchain Features

## Quick Start Testing

### 1. Start the Application
```bash
cd authentiq-x
npm run dev
```
Open http://localhost:3000

### 2. Test Document Upload & Verification

#### Step 1: Upload a Document
1. Go to the main dashboard
2. Drag and drop a file or click to browse
3. Select any document (PDF, image, text file)
4. Wait for upload to complete

#### Step 2: Analyze Document
1. Click "Analyze Document" button
2. Wait for AI analysis (2-3 seconds)
3. Observe:
   - Trust Score appears in gauge
   - Risk factors display (if any)
   - AI summary shows in highlights panel
   - Blockchain history updates

### 3. Test Blockchain Proof Button

#### Step 1: Generate Proof
1. After document analysis completes
2. Look at the Trust Gauge component (right side)
3. Click "Generate Blockchain Proof" button
4. Modal should open immediately

#### Step 2: Verify Modal Contents
Check that modal displays:
- ✅ Transaction ID (hash) with copy button
- ✅ Block Number (e.g., #1738987654)
- ✅ Timestamp (local and ISO format)
- ✅ Nonce value
- ✅ QR Code (white square with black pattern)
- ✅ Public Verification URL with copy button
- ✅ Green "Verified on blockchain" indicator

#### Step 3: Test Copy Functions
1. Click copy button next to Transaction ID
2. Should see checkmark briefly
3. Paste somewhere to verify hash copied
4. Repeat for Public URL

### 4. Test QR Code Verification

#### Step 1: Scan QR Code
1. Open blockchain proof modal
2. Use phone camera or QR scanner app
3. Scan the QR code displayed
4. Should open verification page on phone

#### Step 2: Manual URL Test
1. Copy the Public Verification URL from modal
2. Open in new browser tab or incognito window
3. Should load verification page

### 5. Test Public Verification Page

#### Access the Page
- From QR code scan, OR
- From copied URL, OR
- Click blockchain history item on dashboard

#### Verify Page Shows:
1. **Header**
   - "Public Blockchain Verification" badge
   - "Document Verification" title

2. **Status Card** (should be green for valid)
   - ✅ Verification Valid
   - "Document authenticity confirmed"

3. **Trust Score Card**
   - Large number (0-100)
   - Color coded (green/yellow/red)
   - Trust level label

4. **Timestamp Card**
   - Full date and time
   - ISO format below

5. **Blockchain Details**
   - Full transaction hash
   - Block number
   - Nonce value

6. **Document Information**
   - Original filename
   - File type
   - File size in KB

7. **Risk Factors** (if trust score < 90)
   - List of detected issues
   - Red warning boxes

8. **Footer**
   - "Verify Your Own Document" button

### 6. Test Tamper Detection

#### Step 1: Create a Verification
1. Upload and analyze a document
2. Note the hash from blockchain history

#### Step 2: Simulate Tampering
1. Stop the dev server (Ctrl+C)
2. Open `data/db.json` in editor
3. Find the block with your hash in `blocks` array
4. Change the `hash` value to something else (e.g., add "xxx" at the end)
5. Save the file
6. Restart dev server: `npm run dev`

#### Step 3: Verify Tamper Detection
1. Go to `/verify/{original_hash}` (use the original hash, not the modified one)
2. Should show "Verification Not Found" (because hash doesn't match)
3. Go to `/verify/{modified_hash}` (the hash you changed it to)
4. Should show:
   - ❌ Red alert banner
   - "Document Tampered" status
   - "This document has been altered since verification"
   - Hash mismatch details

#### Step 4: Restore Database
1. Delete the modified block from `db.json`, OR
2. Restore from backup, OR
3. Upload a new document to test with clean data

### 7. Test Blockchain History

#### On Dashboard
1. Look at "Blockchain History" panel (bottom right)
2. Should show list of recent verifications
3. Each item shows:
   - Hash (first 10 chars)
   - Timestamp
   - Trust score percentage
   - Status (Verified/Flagged)

#### Click History Item
1. Click any history item
2. Should open verification page in new tab
3. Verify all data displays correctly

### 8. Test Edge Cases

#### No Document Uploaded
1. Fresh page load
2. "Generate Blockchain Proof" button should be disabled
3. Button text: "Verify Document First"

#### Low Trust Score
1. Upload document
2. If trust score < 70, should see:
   - Yellow/red colors
   - Risk factors listed
   - "Issues Detected" badge in AI highlights

#### Multiple Verifications
1. Upload and verify multiple documents
2. Check blockchain history grows
3. Each should have unique hash
4. Each should link to correct verification page

### 9. Test Responsive Design

#### Desktop (1920x1080)
- All panels side by side
- Modal centered
- QR code clearly visible

#### Tablet (768x1024)
- Panels stack appropriately
- Modal still readable
- Touch targets adequate

#### Mobile (375x667)
- Single column layout
- Modal full width with padding
- QR code sized appropriately
- All text readable

### 10. Test Performance

#### Load Times
- Dashboard: < 2 seconds
- Verification page: < 1 second
- Modal open: Instant
- QR generation: < 500ms

#### API Response Times
- /api/upload: < 1 second
- /api/analyze: < 3 seconds
- /api/verify/{hash}: < 500ms
- /api/history: < 500ms

## Common Issues & Solutions

### Issue: QR Code Not Showing
**Solution**: Check browser console for errors. Ensure `qrcode` package is installed.

### Issue: Verification Page 404
**Solution**: Ensure hash is correct. Check `data/db.json` has the block record.

### Issue: Modal Not Opening
**Solution**: Ensure document has been analyzed first. Check browser console for errors.

### Issue: Copy Button Not Working
**Solution**: Ensure HTTPS or localhost (clipboard API requires secure context).

### Issue: Tamper Detection Not Working
**Solution**: Ensure you're using the correct hash. Check blockchain.ts generateHash function.

## Browser Compatibility

### Tested Browsers
- ✅ Chrome 120+
- ✅ Firefox 120+
- ✅ Safari 17+
- ✅ Edge 120+

### Required Features
- ES6+ JavaScript
- Fetch API
- Clipboard API
- Canvas API (for QR codes)
- CSS Grid & Flexbox

## Mobile Testing

### iOS Safari
1. Open on iPhone
2. Test QR scanning with camera
3. Verify touch interactions
4. Check modal scrolling

### Android Chrome
1. Open on Android device
2. Test QR scanning
3. Verify all features work
4. Check performance

## Automated Testing (Future)

### Unit Tests
```bash
npm test
```

### E2E Tests
```bash
npm run test:e2e
```

### API Tests
```bash
npm run test:api
```

## Reporting Issues

When reporting issues, include:
1. Browser and version
2. Device type
3. Steps to reproduce
4. Expected vs actual behavior
5. Console errors (if any)
6. Screenshots

## Success Criteria

All features working when:
- ✅ Documents upload successfully
- ✅ Analysis generates trust scores
- ✅ Blockchain proof modal opens
- ✅ QR codes generate and scan
- ✅ Verification pages load
- ✅ Tamper detection works
- ✅ History items are clickable
- ✅ All data displays correctly
- ✅ No console errors
- ✅ Responsive on all devices

## Next Steps

After testing:
1. Document any bugs found
2. Test with real documents
3. Verify security measures
4. Test with multiple users
5. Load test with many verifications
6. Consider production deployment

---

**Happy Testing! 🚀**

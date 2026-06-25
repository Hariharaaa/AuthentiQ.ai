# Troubleshooting Guide

## Error: "Error Uploading" when uploading PDF

### Quick Fixes

1. **Check the server console** (terminal where you ran `npm run dev`)
   - Look for error messages
   - Check what the actual error is

2. **Restart the development server**
   ```bash
   # Stop the server (Ctrl+C)
   # Then restart
   npm run dev
   ```

3. **Check if the data directory exists**
   ```bash
   # Make sure this directory exists
   mkdir -p data
   ```

4. **Check if uploads directory exists**
   ```bash
   # Make sure this directory exists
   mkdir -p public/uploads
   ```

5. **Clear the database and try again**
   ```bash
   # Delete the database file
   rm data/db.json
   # It will be recreated automatically
   ```

### Common Issues

#### Issue 1: Database file not found
**Symptom:** Error about db.json not found

**Solution:**
```bash
mkdir -p data
echo '{"documents":[],"verifications":[],"blocks":[]}' > data/db.json
```

#### Issue 2: Uploads directory not found
**Symptom:** Error about uploads directory

**Solution:**
```bash
mkdir -p public/uploads
```

#### Issue 3: OpenAI API key issues
**Symptom:** AI analysis fails but upload works

**Solution:**
- Check `.env` file has `OPENAI_API_KEY`
- Verify the API key is valid
- The app will use fallback mock data if AI fails

#### Issue 4: File permissions
**Symptom:** Cannot write to directories

**Solution (Windows):**
```bash
# Run as administrator or check folder permissions
```

**Solution (Mac/Linux):**
```bash
chmod -R 755 data
chmod -R 755 public/uploads
```

### Debug Mode

To see detailed error messages:

1. Open browser DevTools (F12)
2. Go to Console tab
3. Try uploading again
4. Check for error messages

Also check the Network tab:
1. Open DevTools (F12)
2. Go to Network tab
3. Try uploading
4. Click on the failed request
5. Check the Response tab for error details

### Testing Individual APIs

#### Test Upload API:
```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@test-doc.txt"
```

#### Test Analyze API:
First get a document ID from upload, then:
```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"documentId": "your-document-id-here"}'
```

### Still Having Issues?

1. **Check Node.js version**
   ```bash
   node --version
   # Should be v18 or higher
   ```

2. **Reinstall dependencies**
   ```bash
   rm -rf node_modules
   rm package-lock.json
   npm install
   ```

3. **Check for port conflicts**
   ```bash
   # Make sure port 3000 is not in use
   # On Windows:
   netstat -ano | findstr :3000
   
   # On Mac/Linux:
   lsof -i :3000
   ```

4. **Try a different file**
   - Start with a simple .txt file
   - Then try PDF, JPG, etc.

### Error Messages Reference

| Error Message | Cause | Solution |
|--------------|-------|----------|
| "No file uploaded" | File not in request | Check file input |
| "Missing documentId" | Analyze called without ID | Check upload response |
| "Document not found" | ID doesn't exist in DB | Upload file first |
| "Analysis failed" | Server error | Check console logs |
| "Upload failed" | File system error | Check permissions |

### Getting Help

If you're still stuck:

1. Check the server console output
2. Check browser console (F12)
3. Look at the Network tab in DevTools
4. Share the error message for specific help

### Quick Reset

If everything is broken, try this:

```bash
# Stop the server (Ctrl+C)

# Clean everything
rm -rf node_modules
rm -rf .next
rm data/db.json
rm -rf public/uploads/*

# Reinstall
npm install

# Recreate directories
mkdir -p data
mkdir -p public/uploads

# Start fresh
npm run dev
```

Then try uploading a simple text file first.

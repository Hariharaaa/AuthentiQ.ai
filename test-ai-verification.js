/**
 * Test script for AI verification features
 * Run with: node test-ai-verification.js
 */

const testDocumentText = `
DRIVER LICENSE
State of California

Name: John Smith
DOB: 02/30/1990
License #: D1234567
Issue Date: 01/15/2025
Expiry Date: 01/15/2020

Address: 123 Main Street
City: Los Angeles, CA 90001

This license is valid for operating motor vehicles.
Issued by: California DMV
`;

async function testVerification() {
  console.log('🧪 Testing AI Document Verification...\n');
  
  try {
    const response = await fetch('http://localhost:3000/api/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: testDocumentText
      })
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Verification successful!\n');
      console.log('📊 Results:');
      console.log('  Trust Score:', data.data.trust_score + '%');
      console.log('  Confidence:', data.data.confidence + '%');
      console.log('\n🚨 Risk Factors:');
      data.data.risk_factors.forEach((risk, i) => {
        console.log(`  ${i + 1}. ${risk}`);
      });
      console.log('\n💡 Explanation:');
      console.log('  ' + data.data.explanation);
      
      if (data.data.suspicious_highlights && data.data.suspicious_highlights.length > 0) {
        console.log('\n⚠️  Suspicious Highlights:');
        data.data.suspicious_highlights.forEach((highlight, i) => {
          console.log(`  ${i + 1}. "${highlight.text}"`);
          console.log(`     Reason: ${highlight.reason}`);
          console.log(`     Severity: ${highlight.severity}`);
        });
      }
    } else {
      console.log('❌ Verification failed:', data.error);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Make sure:');
    console.log('  1. Development server is running (npm run dev)');
    console.log('  2. OPENAI_API_KEY is set in .env file');
    console.log('  3. openai package is installed (npm install openai)');
  }
}

async function testChat() {
  console.log('\n\n🧪 Testing AI Chat...\n');
  
  try {
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question: 'What suspicious issues did you find in this document?',
        documentText: testDocumentText,
        verificationData: {
          trustScore: 45,
          riskFactors: ['Invalid date format', 'Expiry date before issue date'],
          aiSummary: 'Multiple inconsistencies detected'
        }
      })
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Chat successful!\n');
      console.log('💬 AI Response:');
      console.log('  ' + data.answer);
    } else {
      console.log('❌ Chat failed:', data.error);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run tests
console.log('🚀 AuthentiQ AI Features Test Suite\n');
console.log('=' .repeat(50));

testVerification().then(() => {
  return testChat();
}).then(() => {
  console.log('\n' + '='.repeat(50));
  console.log('✨ Tests completed!\n');
});

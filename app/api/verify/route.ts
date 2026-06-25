import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface VerificationRequest {
  text: string;
}

interface AIVerificationResult {
  trust_score: number;
  risk_summary: string;
  risk_factors: Array<{
    issue: string;
    evidence: string;
    severity: 'low' | 'medium' | 'high';
  }>;
  positive_signals: string[];
  explanation: string;
  confidence: number;
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: VerificationRequest = await request.json();
    
    if (!body.text || typeof body.text !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Invalid request: text field is required' },
        { status: 400 }
      );
    }

    // Check for API key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Construct the prompt
    const prompt = `You are AuthentiQ, a professional document forensic and compliance verification AI.

Your job is NOT to guess.
Your job is to identify verifiable evidence that increases or decreases trust.
You must be conservative, skeptical, and evidence-driven.
If you are uncertain, lower confidence instead of inventing problems.

---

## TASK
Analyze the document and evaluate authenticity risk.

---

## ANALYSIS FRAMEWORK
Evaluate strictly across these dimensions:

1. Identity & entity consistency
   - Do names, IDs, organizations remain consistent?
   - Any contradictions?

2. Timeline & numerical logic
   - Impossible dates?
   - Overlapping durations?
   - Issue date before event?

3. Authority & completeness
   - Missing issuer?
   - Missing signature / seal?
   - Missing reference numbers?

4. Language & semantic credibility
   - Strange wording?
   - Unusual grammar?
   - Informal tone for official document?

5. Structural expectations
   - Are standard sections absent?
   - Anything unusually formatted or suspicious?

---

## IMPORTANT RULES
- Every risk MUST cite evidence.
- If evidence is weak → mark as low severity.
- If no issues found → explain why document appears credible.
- Do NOT hallucinate missing data.
- Base reasoning ONLY on given content.

---

## OUTPUT FORMAT (STRICT JSON)
{
  "trust_score": number (0-100),
  "risk_summary": "short executive summary",
  "risk_factors": [
    {
      "issue": "what is wrong",
      "evidence": "exact reference from document",
      "severity": "low | medium | high"
    }
  ],
  "positive_signals": ["elements that increase trust"],
  "explanation": "clear reasoning understandable by compliance officer",
  "confidence": number (0-100)
}

---

## SCORING GUIDELINES
Start from 100.
Deduct:
- minor formatting → small
- missing authority → medium
- logical contradiction → large

Never output below 20 unless severe fraud indicators exist.

---

## DOCUMENT TO ANALYZE
${body.text}`;

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a document verification expert. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const aiResponse = completion.choices[0]?.message?.content;

    if (!aiResponse) {
      return NextResponse.json(
        { success: false, error: 'No response from AI' },
        { status: 500 }
      );
    }

    // Parse AI response
    let verificationResult: AIVerificationResult;
    try {
      verificationResult = JSON.parse(aiResponse);
      
      // Validate the structure
      if (
        typeof verificationResult.trust_score !== 'number' ||
        typeof verificationResult.risk_summary !== 'string' ||
        !Array.isArray(verificationResult.risk_factors) ||
        !Array.isArray(verificationResult.positive_signals) ||
        typeof verificationResult.explanation !== 'string' ||
        typeof verificationResult.confidence !== 'number'
      ) {
        throw new Error('Invalid response structure from AI');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      return NextResponse.json(
        { success: false, error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }

    // Return successful response
    return NextResponse.json({
      success: true,
      data: verificationResult,
    });

  } catch (error) {
    console.error('Verification error:', error);
    
    // Handle specific error types
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

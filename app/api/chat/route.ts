import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { scanForOpsec } from '@/lib/opsecGuard';
import { buildSystemInstruction, WELFARE_RESPONSE_SCHEMA } from '@/lib/geminiPrompt';
import schemesData from '@/data/welfare_schemes.json';

function buildLocalFallbackResponse(query: string) {
  const q = query.toLowerCase();
  const matched = schemesData.filter((s) => {
    const haystack = `${s.title} ${s.category} ${s.benefitSummary} ${s.eligibility}`.toLowerCase();
    return (
      (q.includes('pmss') && haystack.includes('pmss')) ||
      (q.includes('scholarship') && s.category === 'Education') ||
      (q.includes('b.tech') && haystack.includes('b.tech')) ||
      (q.includes('echs') && haystack.includes('echs')) ||
      (q.includes('newborn') && haystack.includes('echs')) ||
      (q.includes('sparsh') && haystack.includes('sparsh')) ||
      (q.includes('ppo') && haystack.includes('ppo')) ||
      (q.includes('identity') && haystack.includes('identity')) ||
      (q.includes('id card') && haystack.includes('identity')) ||
      (q.includes('marriage') && haystack.includes('marriage')) ||
      (q.includes('penury') && haystack.includes('penury')) ||
      (q.includes('medical') && s.category === 'Healthcare')
    );
  });

  const selected = (matched.length > 0 ? matched : schemesData.slice(0, 2)).map((s) => ({
    title: s.title,
    category: s.category,
    benefitSummary: s.benefitSummary,
    eligibility: s.eligibility,
    documents: s.documents,
    steps: s.steps,
    officialPortalUrl: s.portalUrl,
    officialPortalName: s.portalName,
  }));

  return {
    summary: `Here is verified welfare guidance for your query based on official Armed Forces welfare schemes (${selected.map((s) => s.title).join(', ')}).`,
    matchedSchemes: selected,
    jargonBuster: [
      { term: 'PPO', meaning: 'Pension Payment Order — the official document confirming your pension details.' },
      { term: 'ESM', meaning: 'Ex-Serviceman — a retired Armed Forces personnel.' },
      { term: 'ZSB', meaning: 'Zila Sainik Board — your district-level welfare office for Armed Forces families.' },
      { term: 'Part II Order / DO II', meaning: 'Official service record entry used to register family events like marriage or childbirth.' },
    ],
    officialDisclaimer:
      'Please verify final eligibility and submit original documents through your local Zila Sainik Board (ZSB), Record Office, or official .gov.in portal.',
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = typeof body.query === 'string' ? body.query.trim() : '';
    const language = typeof body.language === 'string' ? body.language : 'English';

    if (!query) {
      return NextResponse.json(
        { error: 'Please enter a welfare question.' },
        { status: 400 }
      );
    }

    // 1. OPSEC & Privacy Protection Layer (runs BEFORE Gemini)
    const opsecResult = scanForOpsec(query);
    if (opsecResult.isBlocked) {
      return NextResponse.json({
        opsecBlocked: true,
        opsecResult,
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        opsecBlocked: false,
        data: buildLocalFallbackResponse(query),
        sources: [],
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: query,
      config: {
        systemInstruction: buildSystemInstruction(language),
        responseMimeType: 'application/json',
        responseSchema: WELFARE_RESPONSE_SCHEMA,
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    if (!text) {
      return NextResponse.json(
        { error: 'No response received from AI assistant.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(text);

    // Extract grounding sources if available
    const groundingChunks =
      response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources = groundingChunks
      .map((chunk) => ({
        title: chunk.web?.title || 'Official Source',
        uri: chunk.web?.uri || '',
      }))
      .filter((s) => s.uri);

    return NextResponse.json({
      opsecBlocked: false,
      data: parsed,
      sources,
    });
  } catch (error) {
    console.error('Error in /api/chat:', error);
    return NextResponse.json(
      { error: 'Failed to process your request. Please try again.' },
      { status: 500 }
    );
  }
}

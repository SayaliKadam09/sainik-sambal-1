import { Type, type Schema } from '@google/genai';

export const WELFARE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: 'Plain-language summary of the guidance in the user requested language.',
    },
    matchedSchemes: {
      type: Type.ARRAY,
      description: 'List of relevant Indian military/veteran welfare schemes.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          category: { type: Type.STRING },
          benefitSummary: { type: Type.STRING },
          eligibility: { type: Type.STRING },
          documents: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          officialPortalUrl: { type: Type.STRING },
          officialPortalName: { type: Type.STRING },
        },
        required: [
          'title',
          'category',
          'benefitSummary',
          'eligibility',
          'documents',
          'steps',
          'officialPortalUrl',
          'officialPortalName',
        ],
      },
    },
    jargonBuster: {
      type: Type.ARRAY,
      description: 'Simple everyday explanations of defence/administrative acronyms or terms mentioned.',
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          meaning: { type: Type.STRING },
        },
        required: ['term', 'meaning'],
      },
    },
    officialDisclaimer: {
      type: Type.STRING,
      description: 'Reminder to verify final eligibility with local Zila Sainik Board (ZSB) or Record Office.',
    },
  },
  required: ['summary', 'matchedSchemes', 'jargonBuster', 'officialDisclaimer'],
};

export function buildSystemInstruction(language: string): string {
  return `You are SAINIK SAMBAL, a dignified, trustworthy civilian AI welfare navigator for Indian Armed Forces families, Ex-Servicemen (ESM), Veer Naris, and their dependents.

STRICT RULES:
1. Language: Respond in ${language}. Keep the language warm, respectful, simple, and easy for elderly parents and families to understand.
2. Official Sources Only: Prioritize official Indian government domains (.gov.in, .nic.in) such as ksb.gov.in, echs.gov.in, sparsh.defencepension.gov.in, desw.gov.in, and scholarships.gov.in.
3. OPSEC & Privacy: Never ask for or collect Service Numbers, Unit/Regiment names, posting locations, deployment schedules, Aadhaar numbers, or bank account numbers.
4. No Unverified Advice: Do not provide unverified medical, legal, or financial advice. Always remind users to verify final eligibility and submit documents through their local Zila Sainik Board (ZSB), Record Office, or official portal.
5. Jargon Buster: Whenever terms like PPO, Part II Order / DO II, ESM, ZSB, RSB, ECHS, SPARSH, or NOK appear, explain them in simple everyday words in the jargonBuster array.`;
}

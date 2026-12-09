export interface OpsecScanResult {
  isBlocked: boolean;
  reasons: string[];
  detectedCategories: string[];
  sanitizedQuery: string;
}

interface OpsecRule {
  category: string;
  reason: string;
  pattern: RegExp;
  replacement: string;
}

const OPSEC_RULES: OpsecRule[] = [
  {
    category: 'Service Number',
    reason: 'Armed Forces Service / Regimental Numbers (e.g., IC, JC, SL, SS, or numeric army/airforce/navy IDs) must not be shared.',
    pattern: /\b(?:IC|JC|SL|SS|MR|DR|NR|PO|CH|EX)[-\s]?\d{4,8}[A-Z]?\b/gi,
    replacement: '[REDACTED SERVICE NO]',
  },
  {
    category: 'Service Number',
    reason: 'Numeric Service / Personal Numbers must not be shared.',
    pattern: /\b\d{6,9}[A-Z]\b/g,
    replacement: '[REDACTED SERVICE NO]',
  },
  {
    category: 'Unit / Posting / APO',
    reason: 'Specific Regiment/Unit names, APO addresses, or forward deployment locations are protected operational details.',
    pattern: /\b(?:c\/o\s*)?(?:56|99)\s*APO\b/gi,
    replacement: '[REDACTED APO]',
  },
  {
    category: 'Unit / Posting / APO',
    reason: 'Specific Battalion, Regiment, Brigade, Division, or Sector identifiers must not be entered.',
    pattern: /\b\d{1,3}\s+(?:Sikh|Para|Gorkha|Rajput|Jat|Dogra|Maratha|Madras|Punjab|Bihar|Assam|Garhwal|Kumaon|Mahar|Naga|Grenadiers|Rashtriya\s+Rifles|RR|Infantry|Armoured|Artillery|Engineers|Signals|Brigade|Division|Corps|Squadron|Wing|INS)\b/gi,
    replacement: '[REDACTED UNIT]',
  },
  {
    category: 'Unit / Posting / APO',
    reason: 'Operational border/sector references (LOC, LAC, Forward Post) must not be shared.',
    pattern: /\b(?:LOC|LAC|Forward\s+Post|Border\s+Outpost|BOP|Field\s+Area\s+Posting)\b/gi,
    replacement: '[REDACTED LOCATION]',
  },
  {
    category: 'Deployment / Movement Order',
    reason: 'Deployment schedules, movement orders, convoy details, or troop movements are strictly confidential.',
    pattern: /\b(?:movement\s+order|convoy|deployment\s+(?:date|schedule)|troop\s+movement|embarkation|railhead)\b/gi,
    replacement: '[REDACTED MOVEMENT INFO]',
  },
  {
    category: 'Aadhaar / Bank / PAN',
    reason: 'Personal financial or identity numbers (Aadhaar, PAN, Bank Account, IFSC) should never be entered into an AI assistant.',
    pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
    replacement: '[REDACTED AADHAAR/ACCOUNT]',
  },
  {
    category: 'Aadhaar / Bank / PAN',
    reason: 'PAN or IFSC codes must not be shared.',
    pattern: /\b(?:[A-Z]{5}\d{4}[A-Z]|[A-Z]{4}0[A-Z0-9]{6})\b/g,
    replacement: '[REDACTED ID/IFSC]',
  },
];

export function scanForOpsec(input: string): OpsecScanResult {
  const reasonsSet = new Set<string>();
  const categoriesSet = new Set<string>();
  let sanitized = input;

  for (const rule of OPSEC_RULES) {
    // Reset lastIndex for global regexes
    rule.pattern.lastIndex = 0;
    if (rule.pattern.test(sanitized)) {
      categoriesSet.add(rule.category);
      reasonsSet.add(rule.reason);
      rule.pattern.lastIndex = 0;
      sanitized = sanitized.replace(rule.pattern, rule.replacement);
    }
  }

  return {
    isBlocked: categoriesSet.size > 0,
    reasons: Array.from(reasonsSet),
    detectedCategories: Array.from(categoriesSet),
    sanitizedQuery: sanitized.trim(),
  };
}

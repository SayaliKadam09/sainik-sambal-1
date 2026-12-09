'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  Volume2,
  VolumeX,
  ExternalLink,
  CheckSquare,
  Square,
  BookOpen,
  AlertTriangle,
  Sparkles,
  Loader2,
  Send,
} from 'lucide-react';
import type { OpsecScanResult } from '@/lib/opsecGuard';
import { getBcp47ForLanguage } from '@/lib/languages';

export interface MatchedScheme {
  title: string;
  category: string;
  benefitSummary: string;
  eligibility: string;
  documents: string[];
  steps: string[];
  officialPortalUrl: string;
  officialPortalName: string;
}

export interface JargonItem {
  term: string;
  meaning: string;
}

export interface AiWelfareResponse {
  summary: string;
  matchedSchemes: MatchedScheme[];
  jargonBuster: JargonItem[];
  officialDisclaimer: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

interface AiAssistantSectionProps {
  language: string;
  loading: boolean;
  error: string | null;
  opsecBlocked: OpsecScanResult | null;
  aiResponse: AiWelfareResponse | null;
  sources: GroundingSource[];
  onSubmitSanitized: (sanitizedQuery: string) => void;
}

export default function AiAssistantSection({
  language,
  loading,
  error,
  opsecBlocked,
  aiResponse,
  sources,
  onSubmitSanitized,
}: AiAssistantSectionProps) {
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [dancingKey, setDancingKey] = useState<string | null>(null);

  const triggerDance = (key: string) => {
    setDancingKey(key);
    setTimeout(() => setDancingKey((prev) => (prev === key ? null : prev)), 560);
  };

  const toggleDoc = (schemeIdx: number, docIdx: number) => {
    const key = `${schemeIdx}-${docIdx}`;
    setCheckedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!aiResponse) return;
    const textToRead = [
      aiResponse.summary,
      ...aiResponse.matchedSchemes.map(
        (s) => `${s.title}. ${s.benefitSummary}. Eligibility: ${s.eligibility}.`
      ),
    ].join(' ');

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = getBcp47ForLanguage(language);
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section
      id="ai-assistant"
      className="py-12 bg-[#F8FAFC] text-[#0F172A] border-b border-slate-200 animate-section-zoom-out"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
            <Loader2 className="w-10 h-10 text-[#3F6212] animate-spin mx-auto mb-3" />
            <h3 className="text-lg font-bold text-[#0F172A]">
              Searching Official Welfare Guidelines...
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Checking verified .gov.in portals and preparing your step-by-step checklist.
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-start gap-3 text-red-800">
            <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5 text-red-600" />
            <div>
              <h3 className="font-bold">Unable to Process Request</h3>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* OPSEC Blocked Alert */}
        {!loading && opsecBlocked && opsecBlocked.isBlocked && (
          <div className="bg-amber-50 border-2 border-[#D97706] rounded-2xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-amber-100 text-[#D97706] shrink-0">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-[#0F172A]">
                    OPSEC &amp; Privacy Guardrail Triggered
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#D97706] text-white">
                    Blocked Before AI
                  </span>
                </div>
                <p className="text-sm text-slate-700 mt-2">
                  Your query was <strong>not sent to the AI</strong> because it appears to contain
                  sensitive operational or personal information:
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {opsecBlocked.detectedCategories.map((cat) => (
                    <span
                      key={cat}
                      className="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-200/70 text-amber-950"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
                <ul className="mt-3 space-y-1 text-sm text-slate-700 list-disc list-inside">
                  {opsecBlocked.reasons.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>

                <div className="mt-4 p-3.5 rounded-xl bg-white border border-amber-200">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Sanitized Welfare Query (Safe to Send)
                  </p>
                  <p className="text-sm text-[#0F172A] font-medium">
                    {opsecBlocked.sanitizedQuery}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSubmitSanitized(opsecBlocked.sanitizedQuery)}
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Sanitized Welfare Query</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Structured AI Response */}
        {!loading && aiResponse && (
          <div className="space-y-6">
            {/* Plain-Language Summary Card */}
            <div
              onClick={() => triggerDance('summary')}
              className={`bg-white rounded-2xl border border-slate-200 p-6 shadow-sm cursor-pointer ${
                dancingKey === 'summary' ? 'animate-card-dance' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#D97706]" />
                  <h2 className="text-xl font-bold text-[#0F172A]">
                    SAINIK SAMBAL Guidance
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleReadAloud}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                    isSpeaking
                      ? 'bg-[#D97706] text-white border-[#D97706]'
                      : 'bg-slate-100 text-[#0F172A] border-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-4 h-4" />
                      <span>Stop Reading</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      <span>Read Aloud</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-slate-700 leading-relaxed">{aiResponse.summary}</p>
            </div>

            {/* Matched Scheme Cards */}
            {aiResponse.matchedSchemes.length > 0 && (
              <div className="grid grid-cols-1 gap-6">
                {aiResponse.matchedSchemes.map((scheme, sIdx) => (
                  <div
                    key={sIdx}
                    onClick={() => triggerDance(`scheme-${sIdx}`)}
                    className={`bg-white rounded-2xl border border-slate-200 p-6 shadow-sm cursor-pointer ${
                      dancingKey === `scheme-${sIdx}` ? 'animate-card-dance' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                      <div>
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-[#D97706] mb-2">
                          {scheme.category}
                        </span>
                        <h3 className="text-xl font-bold text-[#0F172A]">
                          {scheme.title}
                        </h3>
                      </div>
                      <a
                        href={scheme.officialPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors"
                      >
                        <span>Visit Official Portal</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
                      <div>
                        <h4 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-1.5">
                          Benefit Summary
                        </h4>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {scheme.benefitSummary}
                        </p>

                        <h4 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mt-4 mb-1.5">
                          Eligibility Criteria
                        </h4>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {scheme.eligibility}
                        </p>

                        <h4 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mt-4 mb-2">
                          Step-by-Step Application Process
                        </h4>
                        <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                          {scheme.steps.map((step, idx) => (
                            <li key={idx} className="leading-relaxed">
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Interactive Document Checklist */}
                      <div className="bg-[#F8FAFC] rounded-xl p-5 border border-slate-200">
                        <h4 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-3">
                          Interactive Document Checklist
                        </h4>
                        <p className="text-xs text-slate-500 mb-3">
                          Tick off the documents you already have ready:
                        </p>
                        <ul className="space-y-2.5">
                          {scheme.documents.map((doc, dIdx) => {
                            const checked = !!checkedDocs[`${sIdx}-${dIdx}`];
                            return (
                              <li key={dIdx}>
                                <button
                                  type="button"
                                  onClick={() => toggleDoc(sIdx, dIdx)}
                                  className="flex items-start gap-2.5 text-left w-full group cursor-pointer"
                                >
                                  {checked ? (
                                    <CheckSquare className="w-5 h-5 text-[#3F6212] shrink-0 mt-0.5" />
                                  ) : (
                                    <Square className="w-5 h-5 text-slate-400 group-hover:text-[#3F6212] shrink-0 mt-0.5" />
                                  )}
                                  <span
                                    className={`text-sm leading-snug ${
                                      checked
                                        ? 'line-through text-slate-400'
                                        : 'text-slate-700'
                                    }`}
                                  >
                                    {doc}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Jargon Buster Panel */}
            {aiResponse.jargonBuster.length > 0 && (
              <div className="bg-[#0F172A] text-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="w-5 h-5 text-[#FBBF24]" />
                  <h3 className="text-lg font-bold">Defence Jargon Buster</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {aiResponse.jargonBuster.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => triggerDance(`jargon-${idx}`)}
                      className={`bg-slate-800/80 border border-slate-700 rounded-xl p-4 cursor-pointer ${
                        dancingKey === `jargon-${idx}` ? 'animate-card-dance' : ''
                      }`}
                    >
                      <span className="text-sm font-bold text-[#FBBF24] block">
                        {item.term}
                      </span>
                      <span className="text-sm text-slate-200 mt-1 block leading-relaxed">
                        {item.meaning}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Grounding Sources */}
            {sources.length > 0 && (
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Verified Web Sources
                </p>
                <div className="flex flex-wrap gap-2">
                  {sources.map((src, idx) => (
                    <a
                      key={idx}
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#3F6212] hover:underline bg-slate-100 px-2.5 py-1 rounded-md"
                    >
                      <span>{src.title}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Official Authority Disclaimer Banner */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              <p className="text-sm text-amber-950">
                <strong>Official Authority Disclaimer:</strong>{' '}
                {aiResponse.officialDisclaimer}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

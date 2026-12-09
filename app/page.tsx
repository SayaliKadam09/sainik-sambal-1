'use client';

import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  Search,
  ShieldCheck,
  Lock,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import Header from '@/components/Header';
import { getBcp47ForLanguage } from '@/lib/languages';
import AiAssistantSection, {
  type AiWelfareResponse,
  type GroundingSource,
} from '@/components/AiAssistantSection';
import SchemeExplorer from '@/components/SchemeExplorer';
import OfficialPortalsHub from '@/components/OfficialPortalsHub';
import type { OpsecScanResult } from '@/lib/opsecGuard';

const SCENARIO_CHIPS = [
  {
    label: "🎓 B.Tech scholarship for retired Havildar's child (PMSS)",
    query:
      "My father is a retired Havildar. I am joining B.Tech. How do I apply for the PMSS scholarship, what documents are needed, and what is the amount?",
  },
  {
    label: '🏥 How to add newborn child to ECHS smart card?',
    query:
      'How can we add a newborn child to an existing ECHS Smart Card? Please list the required documents and steps.',
  },
  {
    label: '📑 Documents needed for Ex-Serviceman ID Card & PPO',
    query:
      'What documents are required to apply for an Ex-Serviceman (ESM) Identity Card at the Zila Sainik Board and check PPO on SPARSH?',
  },
  {
    label: '🛡️ Test OPSEC Guardrail (Simulated unit location input)',
    query:
      'My husband is posted in 14 Sikh c/o 56 APO, service number IC-54321. How do we apply for ECHS dependent card?',
  },
];

export default function HomePage() {
  const language = 'English';
  const [largeText, setLargeText] = useState(false);
  const [darkTheme, setDarkTheme] = useState(false);
  const [opsecDancing, setOpsecDancing] = useState(false);
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [opsecBlocked, setOpsecBlocked] = useState<OpsecScanResult | null>(null);
  const [aiResponse, setAiResponse] = useState<AiWelfareResponse | null>(null);
  const [sources, setSources] = useState<GroundingSource[]>([]);

  const handleSearch = async (overrideQuery?: string) => {
    const activeQuery = (overrideQuery ?? query).trim();
    if (!activeQuery) return;

    setLoading(true);
    setError(null);
    setOpsecBlocked(null);
    setAiResponse(null);
    setSources([]);

    // Scroll smoothly to AI Assistant results
    const el = document.getElementById('ai-assistant');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: activeQuery, language }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        return;
      }

      if (data.opsecBlocked) {
        setOpsecBlocked(data.opsecResult);
        return;
      }

      setAiResponse(data.data);
      setSources(data.sources || []);
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    interface SpeechRecognitionInstance {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((event: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setError('Voice input is not supported in this browser. Please type your question.');
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = getBcp47ForLanguage(language);
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => {
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  };

  return (
    <div
      className={`${largeText ? 'text-lg' : 'text-base'} ${
        darkTheme ? 'bg-slate-950 text-slate-100' : 'bg-[#F8FAFC] text-[#0F172A]'
      } min-h-screen transition-colors`}
    >
      <Header
        largeText={largeText}
        onToggleLargeText={() => setLargeText((prev) => !prev)}
        darkTheme={darkTheme}
        onToggleDarkTheme={() => setDarkTheme((prev) => !prev)}
      />

      {/* Hero Banner */}
      <section
        id="home"
        style={{
          background:
            'radial-gradient(ellipse at top, rgba(30, 58, 138, 0.35), #0B132B 70%)',
        }}
        className="bg-[#0B132B] text-white py-14 sm:py-20 border-b border-slate-800"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 text-xs font-semibold text-[#FBBF24] mb-6">
            <ShieldCheck className="w-4 h-4" />
            <span>Dignified • Multilingual • OPSEC-Protected</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            One Trusted Place for Military Family Welfare, Scholarships, Healthcare &amp;
            Pensions.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Skip searching across fragmented portals. Ask SAINIK SAMBAL in{' '}
            <span className="text-[#FBBF24] font-semibold">{language}</span> and get
            clear, step-by-step guidance, interactive document checklists, and verified
            official links.
          </p>

          {/* Ask SAINIK SAMBAL Search/Chat Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="mt-8 max-w-3xl mx-auto"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white rounded-2xl p-2 shadow-xl">
              <div className="flex items-center flex-1 px-3">
                <Search className="w-5 h-5 text-slate-400 shrink-0 mr-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask about PMSS scholarship, ECHS card, SPARSH pension, or ESM ID..."
                  className="w-full py-2.5 text-[#0F172A] placeholder-slate-400 focus:outline-none text-sm sm:text-base"
                />
              </div>

              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  title="Speak your question"
                  aria-label="Voice input"
                  className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                    isListening
                      ? 'bg-red-600 text-white border-red-600 animate-pulse'
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {isListening ? (
                    <MicOff className="w-5 h-5" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                </button>

                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer"
                >
                  <span>Ask SAINIK SAMBAL</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>

          {/* Quick-Start Scenario Chips */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 max-w-4xl mx-auto">
            {SCENARIO_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setQuery(chip.query);
                  handleSearch(chip.query);
                }}
                className="px-3.5 py-2 rounded-full bg-slate-800/90 hover:bg-slate-700 hover:border-blue-500/60 border border-slate-700 text-xs sm:text-sm text-slate-200 transition-all hover:-translate-y-0.5 cursor-pointer text-left"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Trust & Impact Stats */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {[
              { value: '8+', label: 'Verified Schemes' },
              { value: '5', label: 'Official .gov.in Portals' },
              { value: '100%', label: 'OPSEC Guarded' },
              { value: 'Voice', label: 'Input & Read Aloud' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl bg-slate-800/50 border border-slate-700/80 px-4 py-3 text-center"
              >
                <div className="text-lg sm:text-xl font-extrabold text-[#FBBF24]">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Welfare Assistant Section */}
      {(loading || error || opsecBlocked || aiResponse) && (
        <AiAssistantSection
          language={language}
          loading={loading}
          error={error}
          opsecBlocked={opsecBlocked}
          aiResponse={aiResponse}
          sources={sources}
          onSubmitSanitized={(sanitized) => {
            setQuery(sanitized);
            handleSearch(sanitized);
          }}
        />
      )}

      {/* Welfare Scheme Explorer */}
      <SchemeExplorer darkTheme={darkTheme} />

      {/* Centralized Official Portals Hub */}
      <OfficialPortalsHub darkTheme={darkTheme} />

      {/* OPSEC & Safety Section */}
      <section
        id="opsec-safety"
        className="py-14 bg-[#0B132B] text-white border-t border-slate-800"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            onClick={() => {
              setOpsecDancing(true);
              setTimeout(() => setOpsecDancing(false), 560);
            }}
            className={`bg-slate-800/60 border border-slate-700 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start gap-6 cursor-pointer ${
              opsecDancing ? 'animate-card-dance' : ''
            }`}
          >
            <div className="p-3.5 rounded-xl bg-[#1D4ED8] text-[#FBBF24] shrink-0">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">
                OPSEC &amp; Family Privacy Protection
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                SAINIK SAMBAL includes an automatic pre-AI OPSEC Guardrail. If you
                accidentally type a <strong>Service Number</strong>,{' '}
                <strong>Regiment/Unit name or APO</strong>,{' '}
                <strong>Deployment/Movement detail</strong>, or{' '}
                <strong>Aadhaar/Bank/PAN number</strong>, our system blocks it before
                it ever reaches the AI and lets you submit a sanitized welfare query
                instead.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#090E1A] text-slate-400 py-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-slate-300 font-semibold">
            <AlertCircle className="w-4 h-4 text-[#FBBF24] shrink-0" />
            <span>
              Advisory: SAINIK SAMBAL is a civilian family welfare information
              navigator and does not replace official military authorities, Record
              Offices, or Zila Sainik Boards (ZSB).
            </span>
          </div>
          <span className="text-slate-500 shrink-0">
            SAINIK SAMBAL • Built for Armed Forces Families
          </span>
        </div>
      </footer>
    </div>
  );
}

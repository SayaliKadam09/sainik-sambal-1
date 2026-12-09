'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ExternalLink,
  X,
  CheckCircle2,
  FileText,
  Filter,
  ChevronRight,
  Search,
} from 'lucide-react';
import schemesData from '@/data/welfare_schemes.json';

interface WelfareScheme {
  id: string;
  title: string;
  category: string;
  beneficiaries: string[];
  benefitSummary: string;
  eligibility: string;
  documents: string[];
  steps: string[];
  portalUrl: string;
  portalName: string;
}

const CATEGORIES = [
  'All',
  'Education',
  'Healthcare',
  'Financial & Pension',
  'Documentation',
];

const BENEFICIARIES = [
  'All',
  'Serving Family',
  'Ex-Serviceman',
  'Veer Nari',
  'Student',
];

export default function SchemeExplorer({ darkTheme = false }: { darkTheme?: boolean }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBeneficiary, setSelectedBeneficiary] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeScheme, setActiveScheme] = useState<WelfareScheme | null>(null);
  const [dancingId, setDancingId] = useState<string | null>(null);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const triggerDance = (id: string) => {
    setDancingId(id);
    setTimeout(() => setDancingId((prev) => (prev === id ? null : prev)), 560);
  };

  const schemes = schemesData as WelfareScheme[];

  const filteredSchemes = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return schemes.filter((scheme) => {
      const matchCat =
        selectedCategory === 'All' || scheme.category === selectedCategory;
      const matchBen =
        selectedBeneficiary === 'All' ||
        scheme.beneficiaries.includes(selectedBeneficiary);
      const matchSearch =
        !term ||
        `${scheme.title} ${scheme.benefitSummary} ${scheme.eligibility}`
          .toLowerCase()
          .includes(term);
      return matchCat && matchBen && matchSearch;
    });
  }, [schemes, selectedCategory, selectedBeneficiary, searchTerm]);

  return (
    <section
      ref={sectionRef}
      id="scheme-explorer"
      className={`py-16 transition-colors ${
        inView ? 'animate-section-slide-up' : 'opacity-0'
      } ${darkTheme ? 'bg-slate-950 text-slate-100' : 'bg-[#F8FAFC] text-[#0F172A]'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2 ${
              darkTheme ? 'bg-amber-900/40 text-[#FBBF24]' : 'bg-amber-100 text-[#D97706]'
            }`}
          >
            Browsable Directory
          </span>
          <h2
            className={`text-2xl sm:text-3xl font-bold ${
              darkTheme ? 'text-white' : 'text-[#0F172A]'
            }`}
          >
            Welfare Scheme Explorer
          </h2>
          <p className={`mt-2 ${darkTheme ? 'text-slate-300' : 'text-slate-600'}`}>
            Browse verified Armed Forces &amp; Ex-Servicemen welfare schemes by category or
            beneficiary type.
          </p>
        </div>

        {/* Filters & Live Search */}
        <div
          className={`rounded-2xl border p-5 mb-8 shadow-sm space-y-4 ${
            darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/60">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter schemes by keyword (e.g., marriage, pension, ECHS)..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] ${
                  darkTheme
                    ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400'
                    : 'bg-slate-50 border-slate-200 text-[#0F172A] placeholder-slate-400'
                }`}
              />
            </div>
            <span
              className={`text-xs font-semibold ${
                darkTheme ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Showing {filteredSchemes.length} of {schemes.length} schemes
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mr-2">
              <Filter className="w-3.5 h-3.5" />
              Category:
            </span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-2">
              Beneficiary:
            </span>
            {BENEFICIARIES.map((ben) => (
              <button
                key={ben}
                type="button"
                onClick={() => setSelectedBeneficiary(ben)}
                className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  selectedBeneficiary === ben
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {ben}
              </button>
            ))}
          </div>
        </div>

        {/* Scheme Cards Grid */}
        {filteredSchemes.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-600">
              No schemes match the selected filters. Try selecting &ldquo;All&rdquo;.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSchemes.map((scheme) => (
              <div
                key={scheme.id}
                onClick={() => triggerDance(scheme.id)}
                className={`rounded-2xl border p-6 flex flex-col justify-between hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer ${
                  dancingId === scheme.id ? 'animate-card-dance' : ''
                } ${
                  darkTheme
                    ? 'bg-slate-900 border-slate-800'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        darkTheme
                          ? 'bg-amber-900/40 text-[#FBBF24]'
                          : 'bg-amber-100 text-[#D97706]'
                      }`}
                    >
                      {scheme.category}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        darkTheme ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {scheme.documents.length} Docs Required
                    </span>
                  </div>
                  <h3
                    className={`text-lg font-bold ${
                      darkTheme ? 'text-white' : 'text-[#0F172A]'
                    }`}
                  >
                    {scheme.title}
                  </h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      darkTheme ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {scheme.benefitSummary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {scheme.beneficiaries.map((b) => (
                      <span
                        key={b}
                        className={`text-xs px-2 py-0.5 rounded ${
                          darkTheme
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveScheme(scheme)}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    <span>View Documents &amp; Steps</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <a
                    href={scheme.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${scheme.portalName}`}
                    className="text-slate-400 hover:text-[#0F172A]"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Scheme Detail Modal */}
      {activeScheme && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-[#D97706] mb-2">
                  {activeScheme.category}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                  {activeScheme.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveScheme(null)}
                aria-label="Close modal"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Benefit Summary
                </h4>
                <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                  {activeScheme.benefitSummary}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Eligibility
                </h4>
                <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                  {activeScheme.eligibility}
                </p>
              </div>

              <div className="bg-[#F8FAFC] rounded-xl p-4 border border-slate-200">
                <h4 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
                  <FileText className="w-4 h-4 text-[#3F6212]" />
                  Required Documents
                </h4>
                <ul className="space-y-2">
                  {activeScheme.documents.map((doc, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#3F6212] shrink-0 mt-0.5" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Application Steps
                </h4>
                <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                  {activeScheme.steps.map((step, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveScheme(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <a
                href={activeScheme.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors"
              >
                <span>Visit {activeScheme.portalName}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

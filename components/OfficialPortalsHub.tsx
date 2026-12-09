'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ExternalLink, Building2 } from 'lucide-react';

const OFFICIAL_PORTALS = [
  {
    name: 'Kendriya Sainik Board (KSB)',
    domain: 'ksb.gov.in',
    url: 'https://ksb.gov.in',
    description:
      'Central portal for PMSS scholarships, Penury Grant, Daughter’s Marriage Grant, and AFFDF medical assistance.',
  },
  {
    name: 'ECHS Official Portal',
    domain: 'echs.gov.in',
    url: 'https://echs.gov.in',
    description:
      'Ex-Servicemen Contributory Health Scheme portal for Smart Card applications, dependent additions, and polyclinic locator.',
  },
  {
    name: 'SPARSH Defence Pension',
    domain: 'sparsh.defencepension.gov.in',
    url: 'https://sparsh.defencepension.gov.in',
    description:
      'System for Pension Administration (Raksha) for PPOs, pension slips, Digital Life Certificates, and family pension.',
  },
  {
    name: 'Dept. of Ex-Servicemen Welfare (DESW)',
    domain: 'desw.gov.in',
    url: 'https://desw.gov.in',
    description:
      'Ministry of Defence department overseeing policies, resettlement, and welfare schemes for veterans and Veer Naris.',
  },
  {
    name: 'National Scholarship Portal',
    domain: 'scholarships.gov.in',
    url: 'https://scholarships.gov.in',
    description:
      'Centralized Government of India portal for central and state educational scholarships for eligible students.',
  },
];

export default function OfficialPortalsHub({ darkTheme = false }: { darkTheme?: boolean }) {
  const [dancingDomain, setDancingDomain] = useState<string | null>(null);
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

  const triggerDance = (domain: string) => {
    setDancingDomain(domain);
    setTimeout(() => setDancingDomain((prev) => (prev === domain ? null : prev)), 560);
  };

  return (
    <section
      ref={sectionRef}
      id="official-portals"
      className={`py-16 border-t transition-colors ${
        inView ? 'animate-section-zoom-in' : 'opacity-0'
      } ${
        darkTheme
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-white border-slate-200 text-[#0F172A]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2 ${
              darkTheme ? 'bg-amber-900/40 text-[#FBBF24]' : 'bg-amber-100 text-[#D97706]'
            }`}
          >
            Verified .gov.in Directory
          </span>
          <h2
            className={`text-2xl sm:text-3xl font-bold ${
              darkTheme ? 'text-white' : 'text-[#0F172A]'
            }`}
          >
            Centralized Official Portals Hub
          </h2>
          <p className={`mt-2 ${darkTheme ? 'text-slate-300' : 'text-slate-600'}`}>
            Direct, verified links to official Government of India defence welfare portals.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {OFFICIAL_PORTALS.map((portal) => (
            <a
              key={portal.domain}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerDance(portal.domain)}
              className={`group flex flex-col justify-between p-6 rounded-xl border hover:border-[#1D4ED8] hover:shadow-md transition-all ${
                dancingDomain === portal.domain ? 'animate-card-dance' : ''
              } ${
                darkTheme
                  ? 'bg-slate-800/80 border-slate-700'
                  : 'bg-[#F8FAFC] border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-lg bg-[#0B132B] text-white">
                    <Building2 className="w-5 h-5 text-[#FBBF24]" />
                  </div>
                  <span
                    className={`text-xs font-mono px-2.5 py-1 rounded ${
                      darkTheme
                        ? 'text-slate-300 bg-slate-700'
                        : 'text-slate-500 bg-slate-200/70'
                    }`}
                  >
                    {portal.domain}
                  </span>
                </div>
                <h3
                  className={`text-lg font-bold transition-colors ${
                    darkTheme
                      ? 'text-white group-hover:text-[#60A5FA]'
                      : 'text-[#0F172A] group-hover:text-[#1D4ED8]'
                  }`}
                >
                  {portal.name}
                </h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    darkTheme ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {portal.description}
                </p>
              </div>
              <div
                className={`mt-5 flex items-center gap-1.5 text-sm font-semibold ${
                  darkTheme ? 'text-[#60A5FA]' : 'text-[#1D4ED8]'
                }`}
              >
                <span>Visit Official Portal</span>
                <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

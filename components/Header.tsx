'use client';

import React from 'react';
import { Shield, Type, Sun, Moon } from 'lucide-react';

interface HeaderProps {
  largeText: boolean;
  onToggleLargeText: () => void;
  darkTheme: boolean;
  onToggleDarkTheme: () => void;
}

export default function Header({
  largeText,
  onToggleLargeText,
  darkTheme,
  onToggleDarkTheme,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-[#0B132B] text-white shadow-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between py-3 gap-4">
          {/* Logo */}
          <a href="#home" className="flex items-center gap-3 group">
            <div className="p-2 rounded-lg bg-[#1D4ED8] text-white group-hover:bg-[#1E40AF] transition-colors">
              <Shield className="w-6 h-6 text-[#FBBF24]" />
            </div>
            <div>
              <span className="font-bold text-lg sm:text-xl tracking-wide block leading-tight">
                SAINIK SAMBAL
              </span>
              <span className="text-xs text-slate-300 block">
                Centralized Welfare Navigator for Armed Forces Families
              </span>
            </div>
          </a>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-200">
            <a href="#home" className="hover:text-[#FBBF24] transition-colors">
              Home
            </a>
            <a href="#ai-assistant" className="hover:text-[#FBBF24] transition-colors">
              AI Assistant
            </a>
            <a href="#scheme-explorer" className="hover:text-[#FBBF24] transition-colors">
              Scheme Explorer
            </a>
            <a href="#official-portals" className="hover:text-[#FBBF24] transition-colors">
              Official Portals
            </a>
            <a href="#opsec-safety" className="hover:text-[#FBBF24] transition-colors">
              OPSEC &amp; Safety
            </a>
          </nav>

          {/* Accessibility Utility Controls */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleDarkTheme}
              aria-label="Toggle dark theme"
              title={darkTheme ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                darkTheme
                  ? 'bg-slate-800 text-[#FBBF24] border-slate-700 hover:bg-slate-700'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {darkTheme ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="hidden sm:inline">{darkTheme ? 'Light' : 'Dark'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleLargeText}
              aria-label="Toggle text size"
              title="Toggle larger text for easier reading"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                largeText
                  ? 'bg-[#D97706] text-white border-[#D97706]'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Type className="w-4 h-4" />
              <span>{largeText ? 'A+' : 'A / A+'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

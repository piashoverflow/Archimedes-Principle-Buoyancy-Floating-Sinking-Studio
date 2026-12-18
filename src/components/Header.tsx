import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { Language, ModuleId } from '../types/simulation';
import type { StudioCopy } from '../i18n/translations';

interface HeaderProps {
  activeModule: ModuleId;
  language: Language;
  copy: StudioCopy;
  onModuleChange: (m: ModuleId) => void;
  onLanguageChange: (lang: Language) => void;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  language,
  copy,
  onModuleChange,
  onLanguageChange,
  onReset,
}) => {
  const tabs: { id: ModuleId; shortLabel: string; fullLabel: string }[] = [
    { id: 1, shortLabel: copy.tabs.m1Short, fullLabel: copy.tabs.m1Full },
    { id: 2, shortLabel: copy.tabs.m2Short, fullLabel: copy.tabs.m2Full },
    { id: 3, shortLabel: copy.tabs.m3Short, fullLabel: copy.tabs.m3Full },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sky-200 shadow-xs">
      <div className="max-w-[1680px] mx-auto px-4 lg:px-6 py-2.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
        {/* Left: Dynamic Studio Title */}
        <div className="min-w-0 shrink">
          <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-950 truncate max-w-[340px] xl:max-w-[430px]">
            {copy.studioTitle}
          </h1>
        </div>

        {/* Center: 3 Interactive Lab Mode Tabs (Pill Navigation) */}
        <nav
          aria-label="Simulation Lab Modules"
          className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1 p-1 bg-sky-100/80 border border-sky-200 rounded-full overflow-x-auto"
        >
          {tabs.map((tab) => {
            const isActive = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                title={tab.fullLabel}
                onClick={() => onModuleChange(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-white/70'
                }`}
              >
                {tab.shortLabel}
              </button>
            );
          })}
        </nav>

        {/* Right: Language Switcher, Reset Button & Institution Badge */}
        <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
          {/* Instant Language Toggle */}
          <div
            role="group"
            aria-label="Language Switcher"
            className="flex items-center p-0.5 bg-sky-100/80 border border-sky-200 rounded-full"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('bn')}
              className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                language === 'bn'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>

          {/* Reset Button */}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-800 bg-white border border-sky-200 hover:bg-sky-50 hover:border-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
            <span>{copy.reset}</span>
          </button>

          {/* Bold Red Institution Badge */}
          <span className="bg-rose-50 border border-rose-300 text-rose-600 font-extrabold px-3 py-1 rounded-full text-sm whitespace-nowrap shrink-0">
            উদ্ভাস
          </span>
        </div>
      </div>
    </header>
  );
};

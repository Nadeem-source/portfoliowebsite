import { useState } from 'react';
import { Menu, Moon, Shield, Sun, X } from 'lucide-react';
import type { ThemeMode } from '../shared/types';

interface NavbarProps {
  brandName: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigateSection: (id: string) => void;
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { label: 'About', target: 'about' },
  { label: 'Services', target: 'services' },
  { label: 'Projects', target: 'projects' },
  { label: 'Experience', target: 'experience' },
  { label: 'Contact', target: 'contact' },
];

export function Navbar({
  brandName,
  theme,
  onToggleTheme,
  onNavigateSection,
  onOpenAdmin,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (target: string) => {
    setMobileOpen(false);
    onNavigateSection(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD9E6]/90 bg-[#F7F6F9]/88 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-[#07080D]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('top');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#0C0B1D] whitespace-nowrap shrink-0 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2D8F] rounded"
        >
          {brandName}
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.target}
              href={`#${item.target}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.target);
              }}
              className="text-sm font-medium text-[#2A264A] hover:text-[#0C0B1D] dark:text-slate-300 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2D8F] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary CTA on desktop + Mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="hidden md:inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2D8F] focus-visible:ring-offset-2 dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 dark:focus-visible:ring-offset-[#07080D]"
          >
            Hire Me
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-[#D4CFE0] bg-white p-2 text-[#0C0B1D] hover:bg-[#EFEDF4] dark:border-zinc-800 dark:bg-transparent dark:text-slate-200 dark:hover:bg-zinc-900 min-h-[40px] min-w-[40px]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#DDD9E6] bg-[#FFFFFF] px-4 py-4 dark:border-zinc-800 dark:bg-[#0B0D14]">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.target}
                href={`#${item.target}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.target);
                }}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#1E1B3A] hover:bg-[#F3F1F7] dark:text-slate-200 dark:hover:bg-zinc-900"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-[#DDD9E6] pt-4 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4CFE0] bg-[#F7F6F9] px-3 py-2.5 text-xs font-medium text-[#0C0B1D] hover:bg-[#EFEDF4] dark:border-zinc-800 dark:bg-transparent dark:text-slate-200 dark:hover:bg-zinc-900 whitespace-nowrap"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAdmin();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4CFE0] bg-[#F7F6F9] px-3 py-2.5 text-xs font-medium text-[#0C0B1D] hover:bg-[#EFEDF4] dark:border-zinc-800 dark:bg-transparent dark:text-slate-200 dark:hover:bg-zinc-900 whitespace-nowrap"
              >
                <Shield className="h-4 w-4 text-[#2B2D8F] dark:text-blue-400" />
                Admin
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="w-full rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-4 py-2.5 text-sm font-semibold text-white hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 transition-all"
            >
              Hire Me
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

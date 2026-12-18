import { useEffect, useState } from 'react';
import {
  ArrowUp,
  Download,
  MessageCircle,
  Moon,
  Printer,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import type { ExperienceItem, SiteSettings, Skill, ThemeMode } from '../shared/types';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
  settings: SiteSettings;
  skills: Skill[];
  experience: ExperienceItem[];
}

export function CvModal({ open, onClose, settings, skills, experience }: CvModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleDownloadTxt = () => {
    const lines = [
      `${settings.name.toUpperCase()} — ${settings.roleTitle}`,
      settings.tagline,
      `Email: ${settings.email} | WhatsApp: ${settings.whatsappNumber}`,
      `LinkedIn: ${settings.linkedinUrl} | GitHub: ${settings.githubUrl}`,
      '',
      'PROFILE',
      settings.aboutBody,
      '',
      settings.aboutSecondary,
      '',
      'CORE SKILLS',
      skills.map((s) => `- ${s.name} (${s.proficiency}%, ${s.yearsLabel})`).join('\n'),
      '',
      'EXPERIENCE, EDUCATION & CREDENTIALS',
      experience
        .map(
          (e) =>
            `[${e.type}] ${e.title} — ${e.organization} (${e.period})\n${e.summary}\n${e.highlights
              .map((h) => `  * ${h}`)
              .join('\n')}`,
        )
        .join('\n\n'),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${settings.name.replace(/\s+/g, '_')}_CV.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B1D]/65 p-4 backdrop-blur-sm dark:bg-black/75 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      onClick={onClose}
    >
      <div
        className="cv-printable max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#DDD9E6] bg-white p-6 sm:p-8 shadow-2xl dark:border-zinc-800 dark:bg-[#0F111A] print:max-h-none print:overflow-visible print:border-0 print:shadow-none print:text-black print:bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DDD9E6] pb-5 dark:border-zinc-800">
          <div>
            <h2
              id="cv-modal-title"
              className="font-display text-2xl font-bold text-[#0C0B1D] dark:text-white print:text-black"
            >
              {settings.name} — Curriculum Vitae
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#2B2D8F] dark:text-blue-400 print:text-zinc-700">
              {settings.roleTitle}
            </p>
            <p className="mt-1.5 text-xs text-[#4A456B] dark:text-slate-400 print:text-zinc-600">
              {settings.email} · {settings.whatsappNumber} · {settings.locationLabel}
            </p>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9C3D8] px-3 py-2 text-xs font-semibold text-[#1E1B3A] hover:bg-[#F3F1F8] dark:border-zinc-700 dark:text-slate-200 dark:hover:bg-zinc-800 whitespace-nowrap transition-colors"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-3.5 py-2 text-xs font-semibold text-white hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 whitespace-nowrap transition-all"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download CV</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV preview"
              className="rounded-lg border border-[#D4CFE0] p-2 text-[#343054] hover:bg-[#F3F1F8] hover:text-[#0C0B1D] dark:border-zinc-800 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-6 text-sm">
          <div>
            <h3 className="font-display text-sm font-bold text-[#0C0B1D] dark:text-white print:text-black">
              Professional Summary
            </h3>
            <p className="mt-1.5 leading-relaxed text-[#343054] dark:text-slate-300 print:text-zinc-800">
              {settings.aboutBody}
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-[#0C0B1D] dark:text-white print:text-black">
              Technical Proficiencies
            </h3>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#1E1B3A] dark:text-slate-300 print:text-zinc-800">
              {skills.map((s) => (
                <span key={s.id} className="font-mono tabular-nums">
                  {s.name} ({s.proficiency}%)
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-[#0C0B1D] dark:text-white print:text-black">
              Experience, Education & Certifications
            </h3>
            <div className="mt-3 space-y-4">
              {experience.map((item) => (
                <div
                  key={item.id}
                  className="border-b border-[#ECE9F3] pb-3 last:border-0 dark:border-zinc-800/80"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#0C0B1D] dark:text-white print:text-black">
                      {item.title} · {item.organization}
                    </span>
                    <span className="font-mono text-xs text-[#4A456B] tabular-nums dark:text-slate-400">
                      {item.period}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-[#2B2D8F] dark:text-blue-400 print:text-zinc-600">
                    {item.type} · {item.location}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#343054] dark:text-slate-400 print:text-zinc-800">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PrivacyPageProps {
  settings: SiteSettings;
  onBackHome: () => void;
}

export function PrivacyPolicyView({ settings, onBackHome }: PrivacyPageProps) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBackHome}
        className="text-sm font-semibold text-[#2B2D8F] hover:text-[#4C1D95] hover:underline dark:text-blue-400"
      >
        ← Back to Portfolio
      </button>

      <h1 className="mt-6 font-display text-3xl font-bold text-[#0C0B1D] sm:text-4xl dark:text-white">
        Privacy Policy
      </h1>
      <p className="mt-2 font-mono text-xs text-[#4A456B] dark:text-slate-400">
        Last updated: December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#1E1B3A] dark:text-slate-300">
        <section>
          <h2 className="font-display text-lg font-bold text-[#0C0B1D] dark:text-white">
            1. Information Collected
          </h2>
          <p className="mt-2">
            When you submit the project inquiry form on {settings.name}&apos;s portfolio, we collect only the details you provide: your full name, email address, phone or WhatsApp number, subject, estimated project budget, and project message.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-[#0C0B1D] dark:text-white">
            2. How Your Data Is Used & Stored
          </h2>
          <p className="mt-2">
            Inquiry details are used exclusively to respond to your consultation request and prepare project proposals. When Google Sheets integration is enabled by the site owner, submissions are stored in the owner&apos;s private Google Sheet through an authorized Google Apps Script Web App. We never sell or share contact records with third-party marketers.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-[#0C0B1D] dark:text-white">
            3. Browser Preferences & Security
          </h2>
          <p className="mt-2">
            We store only your light or dark appearance preference in local storage so the website opens in your chosen theme. Administrative session tokens are held strictly in active browser memory and never persisted to disk.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-[#0C0B1D] dark:text-white">
            4. Contact for Data Requests
          </h2>
          <p className="mt-2">
            To request updates or deletion of a prior inquiry, email{' '}
            <a
              href={`mailto:${settings.email}`}
              className="font-semibold text-[#2B2D8F] hover:text-[#4C1D95] hover:underline dark:text-blue-400"
            >
              {settings.email}
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}

export function NotFoundView({ onBackHome }: { onBackHome: () => void }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="font-mono text-sm font-semibold text-[#2B2D8F] dark:text-blue-400">404</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#0C0B1D] sm:text-5xl dark:text-white">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#343054] dark:text-slate-400">
        The route you requested does not exist on this portfolio. Return to the main showcase to explore projects, services, and contact options.
      </p>
      <button
        type="button"
        onClick={onBackHome}
        className="mt-7 rounded-xl bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-6 py-3 text-sm font-semibold text-white hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 transition-all"
      >
        Return to Homepage
      </button>
    </main>
  );
}

interface FooterProps {
  settings: SiteSettings;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigateSection: (id: string) => void;
  onOpenPrivacy: () => void;
  onOpenAdmin: () => void;
}

export function Footer({
  settings,
  theme,
  onToggleTheme,
  onNavigateSection,
  onOpenPrivacy,
  onOpenAdmin,
}: FooterProps) {
  return (
    <footer className="border-t border-[#DDD9E6] bg-[#F1EFF6] py-12 dark:border-zinc-800/80 dark:bg-[#07080D] print:hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-[#D4CFE0] pb-10 md:grid-cols-12 dark:border-zinc-800/80">
          <div className="md:col-span-5">
            <p className="font-display text-lg font-bold text-[#0C0B1D] dark:text-white">
              {settings.name}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#343054] dark:text-slate-400">
              {settings.tagline}
            </p>
            <p className="mt-3 text-xs text-[#4A456B] dark:text-slate-400">
              {settings.email} · {settings.whatsappNumber}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-[#0C0B1D] dark:text-white">Navigation</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-[#343054] dark:text-slate-400">
              {[
                { label: 'About', target: 'about' },
                { label: 'Skills', target: 'skills' },
                { label: 'Services', target: 'services' },
                { label: 'Projects', target: 'projects' },
                { label: 'Experience', target: 'experience' },
                { label: 'Testimonials', target: 'testimonials' },
                { label: 'Contact', target: 'contact' },
              ].map((link) => (
                <button
                  key={link.target}
                  type="button"
                  onClick={() => onNavigateSection(link.target)}
                  className="text-left hover:text-[#0C0B1D] dark:hover:text-white transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col items-start gap-3">
            <p className="text-xs font-semibold text-[#0C0B1D] dark:text-white">Workspace & Legal</p>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 text-sm text-[#343054] hover:text-[#0C0B1D] dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-[#2B2D8F]" />}
              <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} Theme</span>
            </button>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="text-sm text-[#343054] hover:text-[#0C0B1D] dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B2D8F] hover:text-[#4C1D95] dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
            >
              <Shield className="h-4 w-4" />
              <span>Admin Dashboard</span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4A456B] dark:text-slate-500">
          <p>© {new Date().getFullYear()} {settings.name}. All rights reserved.</p>
          <p>{settings.locationLabel}</p>
        </div>
      </div>
    </footer>
  );
}

export function FloatingActions({ whatsappNumber }: { whatsappNumber: string }) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 480);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cleanWhatsapp = whatsappNumber.replace(/[^\d]/g, '');
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    'Hi Nadeem, I found your portfolio and would like to discuss a project.',
  )}`;

  return (
    <div className="fixed right-4 bottom-4 z-30 flex flex-col items-end gap-2.5 print:hidden">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D4CFE0] bg-white/95 text-[#0C0B1D] shadow-lg backdrop-blur-sm hover:bg-[#EFEDF4] dark:border-zinc-700 dark:bg-[#0F111A]/95 dark:text-white dark:hover:bg-zinc-800 transition-colors"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="inline-flex h-11 items-center gap-2 rounded-full bg-[#047857] px-3.5 sm:px-4 text-xs font-semibold text-white shadow-lg hover:bg-[#065F46] dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}

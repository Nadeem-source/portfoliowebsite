import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  Facebook,
  Github,
  Instagram,
  Linkedin,
  Moon,
  Shield,
  Sun,
} from 'lucide-react';
import type { SiteSettings, ThemeMode } from '../shared/types';

interface HeroSectionProps {
  settings: SiteSettings;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onHireMe: () => void;
  onViewProjects: () => void;
  onOpenCv: () => void;
  onOpenAdmin: () => void;
}

const TYPING_ROLES = [
  'Full-Stack Developer',
  'React.js Developer',
  'Google Apps Script Developer',
  'Automation Specialist',
  'AI Web Application Developer',
];

function AnimatedCounter({ targetText }: { targetText: string }) {
  const match = /^(\d+)(.*)$/.exec(targetText);
  const hasMatch = Boolean(match);
  const numericTarget = match ? Number(match[1]) : 0;
  const suffix = match ? match[2] : '';
  const [display, setDisplay] = useState<number>(0);
  const elRef = useRef<HTMLSpanElement | null>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!hasMatch) return;
    const node = elRef.current;
    if (!node) return;
    hasAnimated.current = false;

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 900;
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(numericTarget * eased));
            if (progress < 1) {
              rafId = requestAnimationFrame(step);
            }
          };
          rafId = requestAnimationFrame(step);
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [hasMatch, numericTarget]);

  return (
    <span ref={elRef} className="tabular-nums">
      {hasMatch ? `${display}${suffix}` : targetText}
    </span>
  );
}

export function HeroSection({
  settings,
  theme,
  onToggleTheme,
  onHireMe,
  onViewProjects,
  onOpenCv,
  onOpenAdmin,
}: HeroSectionProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const current = TYPING_ROLES[roleIndex];
    const isPausedAtEnd = !isDeleting && charIndex === current.length;
    const delay = isPausedAtEnd ? 1400 : isDeleting ? 34 : 60;

    const timer = setTimeout(() => {
      if (!isDeleting && charIndex < current.length) {
        setCharIndex((c) => c + 1);
      } else if (isPausedAtEnd) {
        setIsDeleting(true);
      } else if (isDeleting && charIndex > 0) {
        setCharIndex((c) => c - 1);
      } else {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % TYPING_ROLES.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charIndex, isDeleting, roleIndex]);

  const typedText = TYPING_ROLES[roleIndex].slice(0, charIndex);

  const socialItems = [
    { label: 'LinkedIn', href: settings.linkedinUrl, Icon: Linkedin },
    { label: 'GitHub', href: settings.githubUrl, Icon: Github },
    { label: 'Instagram', href: settings.instagramUrl, Icon: Instagram },
    { label: 'Facebook', href: settings.facebookUrl, Icon: Facebook },
  ];

  const kpiItems = [
    { value: settings.metricsProjects, label: 'Projects Delivered' },
    { value: settings.metricsAutomations, label: 'Automation Workflows' },
    { value: settings.metricsExperience, label: 'Production Experience' },
    { value: settings.metricsSatisfaction, label: 'Client Satisfaction' },
  ];

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#DDD9E6] bg-gradient-to-b from-[#FAF9FC] via-[#F7F6F9] to-[#F2F0F7] dark:border-zinc-800/80 dark:from-[#07080D] dark:via-[#07080D] dark:to-[#07080D]"
    >
      {/* Subtle architectural sapphire/amethyst luxury aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-[440px] w-[540px] rounded-full bg-gradient-to-br from-[#2B2D8F]/10 via-[#5B21B6]/8 to-transparent blur-3xl dark:from-blue-500/15 dark:via-violet-500/12"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-24 h-[320px] w-[380px] rounded-full bg-gradient-to-tr from-[#4C1D95]/6 to-transparent blur-3xl dark:from-violet-600/10"
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-6 pb-14 sm:px-6 lg:px-8 lg:pt-8 lg:pb-20">
        {/* Hero Utility Bar: Availability metadata + Theme & Admin workspace controls */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD9E6] pb-4 dark:border-zinc-800/80">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#433E66] dark:text-slate-400">
            <span>{settings.availabilityLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{settings.locationLabel}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CFE0] bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#0C0B1D] hover:bg-white hover:border-[#2B2D8F]/40 dark:border-zinc-800 dark:bg-[#0F111A] dark:text-slate-200 dark:hover:bg-zinc-800/80 transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5 text-[#2B2D8F]" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CFE0] bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#0C0B1D] hover:bg-white hover:border-[#2B2D8F]/40 dark:border-zinc-800 dark:bg-[#0F111A] dark:text-slate-200 dark:hover:bg-zinc-800/80 transition-colors whitespace-nowrap shrink-0"
            >
              <Shield className="h-3.5 w-3.5 text-[#2B2D8F] dark:text-blue-400" />
              <span>Admin Dashboard</span>
            </button>
          </div>
        </div>

        {/* 2-Column Split Hero */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-sm font-semibold tracking-wide text-[#2B2D8F] dark:text-blue-400">
                {settings.roleTitle}
              </p>

              <h1 className="headline-balance mt-3 font-display text-4xl font-bold tracking-tight text-[#0C0B1D] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] dark:text-white">
                Hi, I&apos;m{' '}
                <span className="bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] bg-clip-text text-transparent dark:from-blue-400 dark:via-indigo-400 dark:to-violet-400">
                  {settings.name}
                </span>
                .
              </h1>

              {/* Animated typing role line */}
              <div className="mt-4 flex items-center gap-2 font-mono text-sm sm:text-base text-[#343054] dark:text-slate-300 min-h-[28px]">
                <span className="text-[#5A547D] dark:text-slate-500">Specialization:</span>
                <span className="font-semibold text-[#13184A] dark:text-white">
                  {typedText}
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-[#5B21B6] dark:bg-blue-400 animate-pulse"
                  />
                </span>
              </div>

              <p className="headline-balance mt-5 max-w-2xl text-lg font-semibold leading-relaxed text-[#1A1736] dark:text-slate-200">
                {settings.tagline}
              </p>

              <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#343054] dark:text-slate-400">
                {settings.heroIntro}
              </p>
            </div>

            <div className="mt-8 space-y-6">
              {/* Primary Action Row */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onHireMe}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 transition-all whitespace-nowrap shrink-0"
                >
                  <span>Hire Me</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onViewProjects}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#C9C3D8] bg-white px-5 py-3 text-sm font-semibold text-[#0C0B1D] hover:bg-[#F3F1F8] hover:border-[#2B2D8F]/45 dark:border-zinc-700 dark:bg-[#0F111A] dark:text-white dark:hover:bg-zinc-800/80 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>View My Projects</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenCv}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D4CFE0] bg-white/60 px-4 py-3 text-sm font-semibold text-[#1E1B3A] hover:border-[#2B2D8F]/40 hover:bg-white dark:border-zinc-800 dark:bg-transparent dark:text-slate-300 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4 text-[#2B2D8F] dark:text-blue-400" />
                  <span>Download CV</span>
                </button>
              </div>

              {/* Social Links */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-xs font-semibold text-[#4A456B] dark:text-slate-400">
                  Connect:
                </span>
                {socialItems.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4CFE0] bg-white text-[#1E1B3A] hover:border-[#2B2D8F]/55 hover:text-[#2B2D8F] dark:border-zinc-800 dark:bg-[#0F111A] dark:text-slate-300 dark:hover:border-blue-400/50 dark:hover:text-blue-400 transition-colors"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Male Developer Portrait */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[360px] max-h-[520px] lg:max-h-none overflow-hidden rounded-2xl border border-[#D4CFE0] bg-[#EAE7F2] shadow-[0_20px_50px_-28px_rgba(19,24,74,0.28)] dark:border-zinc-800 dark:bg-[#0F111A] dark:shadow-none">
              {!imgFailed && settings.heroImageUrl ? (
                <img
                  src={settings.heroImageUrl}
                  alt={`${settings.name} — ${settings.roleTitle}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full min-h-[380px] flex-col items-center justify-center bg-gradient-to-br from-[#0C0B1D] via-[#13184A] to-[#4C1D95] p-8 text-center text-white">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/15 bg-white/10 font-display text-3xl font-bold">
                    N
                  </div>
                  <p className="mt-4 font-display text-lg font-semibold">{settings.name}</p>
                  <p className="mt-1 text-xs text-slate-300">{settings.roleTitle}</p>
                </div>
              )}

              {/* Measured Scrim Caption */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090818]/90 via-[#090818]/45 to-transparent p-5">
                <p className="font-display text-base font-semibold text-white">
                  {settings.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-200">
                  React.js · Google Apps Script · Full-Stack Systems
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Metrics Row Below Hero Split */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#DDD9E6] pt-8 sm:grid-cols-4 dark:border-zinc-800/90">
          {kpiItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#DDD9E6] bg-white/85 px-5 py-4 backdrop-blur-md shadow-[0_1px_2px_rgba(12,11,29,0.03)] dark:border-zinc-800/80 dark:bg-[#0F111A]/70 dark:shadow-none"
            >
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#0C0B1D] dark:text-white">
                <AnimatedCounter targetText={item.value} />
              </div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-[#433E66] dark:text-slate-400">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

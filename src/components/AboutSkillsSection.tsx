import { useState } from 'react';
import { motion } from 'motion/react';
import { Code2, Cpu, Database, Workflow } from 'lucide-react';
import type { SiteSettings, Skill, SkillCategory } from '../shared/types';

interface AboutSkillsSectionProps {
  settings: SiteSettings;
  skills: Skill[];
}

const SKILL_FILTERS: Array<'All' | SkillCategory> = [
  'All',
  'Frontend & UI',
  'Backend & API',
  'Automation & AI',
];

export function AboutSkillsSection({ settings, skills }: AboutSkillsSectionProps) {
  const [skillFilter, setSkillFilter] = useState<'All' | SkillCategory>('All');
  const [workspaceImgFailed, setWorkspaceImgFailed] = useState(false);

  const visibleSkills =
    skillFilter === 'All' ? skills : skills.filter((s) => s.category === skillFilter);

  const pillars = [
    {
      Icon: Code2,
      title: 'React.js & Modern Frontend',
      detail: 'Semantic HTML5, responsive CSS3/Tailwind architectures, and ES6+ TypeScript applications.',
    },
    {
      Icon: Workflow,
      title: 'Google Apps Script & Sheets',
      detail: 'Automated multi-sheet backends, scheduled triggers, and custom Web App REST endpoints.',
    },
    {
      Icon: Database,
      title: 'Full-Stack & API Integration',
      detail: 'Express backends, structured databases, third-party webhooks, and authenticated admin consoles.',
    },
    {
      Icon: Cpu,
      title: 'AI-Powered Web Applications',
      detail: 'Practical Gemini and LLM workflows built into business portals with server-side guardrails.',
    },
  ];

  return (
    <section id="about" className="border-b border-[#DDD9E6] bg-[#F7F6F9] py-16 sm:py-20 dark:border-zinc-800/80 dark:bg-transparent">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* About Me Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-[#D4CFE0] bg-[#EAE7F2] shadow-[0_18px_42px_-26px_rgba(19,24,74,0.22)] dark:border-zinc-800 dark:bg-[#0F111A] dark:shadow-none">
              {!workspaceImgFailed && settings.aboutImageUrl ? (
                <img
                  src={settings.aboutImageUrl}
                  alt="Nadeem engineering web applications and automation pipelines at his workstation"
                  referrerPolicy="no-referrer"
                  onError={() => setWorkspaceImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[300px] items-center justify-center bg-gradient-to-br from-[#0C0B1D] via-[#13184A] to-[#4C1D95] p-6 text-center text-white">
                  <div>
                    <p className="font-display text-lg font-semibold">Full-Stack Workspace</p>
                    <p className="mt-1 text-xs text-slate-300">
                      React.js · Google Apps Script · REST APIs
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-sm font-semibold tracking-wide text-[#2B2D8F] dark:text-blue-400">
              About Me
            </p>
            <h2 className="headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0C0B1D] sm:text-4xl dark:text-white">
              {settings.aboutHeadline}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#1E1B3A] dark:text-slate-300">
              {settings.aboutBody}
            </p>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#343054] dark:text-slate-400">
              {settings.aboutSecondary}
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {pillars.map(({ Icon, title, detail }) => (
                <div
                  key={title}
                  className="rounded-xl border border-[#DDD9E6] bg-white p-4 shadow-[0_2px_10px_-6px_rgba(12,11,29,0.06)] dark:border-zinc-800 dark:bg-[#0F111A] dark:shadow-none"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#2B2D8F] dark:text-blue-400 shrink-0" />
                    <h3 className="font-display text-sm font-semibold text-[#0C0B1D] dark:text-white">
                      {title}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#343054] dark:text-slate-400">
                    {detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Technical Skills Matrix */}
        <div id="skills" className="mt-16 border-t border-[#DDD9E6] pt-14 dark:border-zinc-800/80">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold tracking-wide text-[#2B2D8F] dark:text-blue-400">
                Core Capabilities
              </p>
              <h2 className="headline-balance mt-2 font-display text-2xl font-bold tracking-tight text-[#0C0B1D] sm:text-3xl dark:text-white">
                Technical Skills & Engineering Stack
              </h2>
            </div>

            {/* Interactive segmented filter tabs */}
            <div
              role="tablist"
              aria-label="Filter skills by discipline"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#DDD9E6] bg-[#EAE7F2] p-1 dark:border-zinc-800 dark:bg-[#0F111A]"
            >
              {SKILL_FILTERS.map((cat) => {
                const active = skillFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSkillFilter(cat)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#0C0B1D] font-semibold shadow-sm dark:bg-blue-600 dark:text-white'
                        : 'text-[#343054] hover:text-[#0C0B1D] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleSkills.map((skill) => (
              <div
                key={skill.id}
                className="rounded-xl border border-[#DDD9E6] bg-white p-5 shadow-[0_2px_10px_-6px_rgba(12,11,29,0.06)] dark:border-zinc-800 dark:bg-[#0F111A] dark:shadow-none"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#0C0B1D] dark:text-white">
                      {skill.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#4A456B] dark:text-slate-400">
                      {skill.category} · {skill.yearsLabel}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#2B2D8F] tabular-nums dark:text-blue-400">
                    {skill.proficiency}%
                  </span>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E5E1EE] dark:bg-zinc-800">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: Math.min(1, Math.max(0, skill.proficiency / 100)) }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#1E256E] via-[#3730A3] to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

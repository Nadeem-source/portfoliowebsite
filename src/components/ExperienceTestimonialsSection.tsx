import { useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Pause,
  Play,
  Quote,
  Star,
  Trophy,
} from 'lucide-react';
import type { ExperienceItem, ExperienceType, Testimonial } from '../shared/types';

interface ExperienceTestimonialsSectionProps {
  experience: ExperienceItem[];
  testimonials: Testimonial[];
}

const EXP_FILTERS: Array<'All' | ExperienceType> = [
  'All',
  'Experience',
  'Internship',
  'Education',
  'Certification',
  'Achievement',
];

const EXP_ICONS: Record<ExperienceType, typeof Briefcase> = {
  Experience: Briefcase,
  Internship: Briefcase,
  Education: GraduationCap,
  Certification: Award,
  Achievement: Trophy,
};

export function ExperienceTestimonialsSection({
  experience,
  testimonials,
}: ExperienceTestimonialsSectionProps) {
  const [expFilter, setExpFilter] = useState<'All' | ExperienceType>('All');
  const [slideIndex, setSlideIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  const filteredExp =
    expFilter === 'All' ? experience : experience.filter((item) => item.type === expFilter);

  useEffect(() => {
    if (slideIndex >= testimonials.length && testimonials.length > 0) {
      setSlideIndex(0);
    }
  }, [testimonials.length, slideIndex]);

  useEffect(() => {
    if (!autoPlay || testimonials.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % testimonials.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [autoPlay, testimonials.length]);

  const activeTestimonial = testimonials[slideIndex] || testimonials[0];

  const handlePrev = () => {
    if (testimonials.length === 0) return;
    setSlideIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleNext = () => {
    if (testimonials.length === 0) return;
    setSlideIndex((prev) => (prev + 1) % testimonials.length);
  };

  return (
    <>
      {/* Experience, Education, Certifications & Achievements */}
      <section
        id="experience"
        className="border-b border-[#DDD9E6] bg-[#EFEDF4] py-16 sm:py-20 dark:border-zinc-800/80 dark:bg-[#0A0C12]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold tracking-wide text-[#2B2D8F] dark:text-blue-400">
                Credentials & Journey
              </p>
              <h2 className="headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0C0B1D] sm:text-4xl dark:text-white">
                Experience, Education & Technical Milestones
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter timeline items"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#DDD9E6] bg-white p-1 dark:border-zinc-800 dark:bg-[#0F111A]"
            >
              {EXP_FILTERS.map((tab) => {
                const active = expFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setExpFilter(tab)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#13184A] text-white dark:bg-blue-600'
                        : 'text-[#343054] hover:text-[#0C0B1D] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clean Timeline Grid (no border-l-4 anti-pattern) */}
          <div className="mt-10 relative space-y-5">
            {filteredExp.map((item) => {
              const Icon = EXP_ICONS[item.type] || Briefcase;
              return (
                <article
                  key={item.id}
                  className="grid grid-cols-1 gap-4 rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-[0_2px_12px_-8px_rgba(12,11,29,0.08)] md:grid-cols-12 md:items-start dark:border-zinc-800 dark:bg-[#0F111A] dark:shadow-none"
                >
                  <div className="md:col-span-4">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD9E6] bg-[#F5F3F9] text-[#2B2D8F] dark:border-zinc-800 dark:bg-[#151824] dark:text-blue-400">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-semibold text-[#2B2D8F] dark:text-blue-400">
                        {item.type}
                      </span>
                    </div>
                    <p className="mt-3 font-mono text-xs font-semibold text-[#0C0B1D] tabular-nums dark:text-slate-200">
                      {item.period}
                    </p>
                    <p className="mt-1 text-xs text-[#4A456B] dark:text-slate-400">
                      {item.organization} · {item.location}
                    </p>
                  </div>

                  <div className="md:col-span-8">
                    <h3 className="font-display text-lg font-bold text-[#0C0B1D] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#343054] dark:text-slate-300">
                      {item.summary}
                    </p>
                    {item.highlights.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t border-[#ECE9F3] pt-3 dark:border-zinc-800/80">
                        {item.highlights.map((h) => (
                          <li
                            key={h}
                            className="text-xs leading-relaxed text-[#343054] dark:text-slate-400"
                          >
                            • {h}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Male Client Testimonials Slider */}
      <section id="testimonials" className="border-b border-[#DDD9E6] bg-[#F7F6F9] py-16 sm:py-20 dark:border-zinc-800/80 dark:bg-transparent">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold tracking-wide text-[#2B2D8F] dark:text-blue-400">
                Client Feedback
              </p>
              <h2 className="headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0C0B1D] sm:text-4xl dark:text-white">
                Trusted by founders & operations leaders.
              </h2>
            </div>

            {testimonials.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Pause testimonial slider' : 'Play testimonial slider'}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4CFE0] bg-white text-[#0C0B1D] hover:bg-[#EFEDF4] dark:border-zinc-800 dark:bg-transparent dark:text-slate-300 dark:hover:bg-zinc-900"
                >
                  {autoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous testimonial"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4CFE0] bg-white text-[#0C0B1D] hover:bg-[#EFEDF4] dark:border-zinc-800 dark:bg-transparent dark:text-slate-200 dark:hover:bg-zinc-900"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next testimonial"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4CFE0] bg-white text-[#0C0B1D] hover:bg-[#EFEDF4] dark:border-zinc-800 dark:bg-transparent dark:text-slate-200 dark:hover:bg-zinc-900"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {activeTestimonial ? (
            <div className="mt-10 rounded-2xl border border-[#DDD9E6] bg-white p-6 sm:p-10 shadow-[0_14px_36px_-22px_rgba(19,24,74,0.14)] dark:border-zinc-800 dark:bg-[#0F111A] dark:shadow-none">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
                <div className="md:col-span-4 flex flex-col items-start sm:flex-row sm:items-center md:flex-col md:items-start gap-4">
                  <div className="h-24 w-24 overflow-hidden rounded-2xl border border-[#D4CFE0] bg-[#EAE7F2] dark:border-zinc-800 dark:bg-zinc-900 shrink-0">
                    {!failedAvatars[activeTestimonial.id] && activeTestimonial.avatarUrl ? (
                      <img
                        src={activeTestimonial.avatarUrl}
                        alt={`${activeTestimonial.name}, ${activeTestimonial.designation} at ${activeTestimonial.company}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedAvatars((prev) => ({ ...prev, [activeTestimonial.id]: true }))
                        }
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#13184A] via-[#2B2D8F] to-[#5B21B6] font-display text-2xl font-bold text-white dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600">
                        {activeTestimonial.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0C0B1D] dark:text-white">
                      {activeTestimonial.name}
                    </h3>
                    <p className="text-sm font-medium text-[#1E1B3A] dark:text-slate-300">
                      {activeTestimonial.designation}
                    </p>
                    <p className="text-xs text-[#4A456B] dark:text-slate-400">
                      {activeTestimonial.company} · {activeTestimonial.projectType}
                    </p>

                    <div
                      className="mt-2.5 flex items-center gap-1"
                      aria-label={`${activeTestimonial.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < activeTestimonial.rating
                              ? 'fill-[#B45309] text-[#B45309] dark:fill-amber-400 dark:text-amber-400'
                              : 'text-[#D4CFE0] dark:text-zinc-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-8 md:border-l md:border-[#DDD9E6] md:pl-8 dark:md:border-zinc-800">
                  <Quote className="h-7 w-7 text-[#2B2D8F]/35 dark:text-blue-400/40" />
                  <blockquote className="mt-3 text-lg sm:text-xl font-medium leading-relaxed text-[#14122B] dark:text-slate-100">
                    &ldquo;{activeTestimonial.review}&rdquo;
                  </blockquote>

                  {testimonials.length > 1 && (
                    <div className="mt-6 flex items-center gap-2">
                      {testimonials.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-label={`View testimonial from ${item.name}`}
                          onClick={() => setSlideIndex(idx)}
                          className={`h-2 rounded-full transition-all ${
                            idx === slideIndex
                              ? 'w-7 bg-[#2B2D8F] dark:bg-blue-400'
                              : 'w-2 bg-[#CFC9DC] hover:bg-[#9E95B5] dark:bg-zinc-700 dark:hover:bg-zinc-600'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-[#C9C3D8] bg-white/70 p-8 text-center text-sm text-[#4A456B] dark:border-zinc-800 dark:bg-transparent dark:text-slate-400">
              No testimonials published yet.
            </div>
          )}
        </div>
      </section>
    </>
  );
}

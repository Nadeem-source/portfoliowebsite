import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  Code2,
  Cpu,
  FileSpreadsheet,
  LayoutDashboard,
  PlugZap,
  ShieldCheck,
  ShoppingBag,
  Workflow,
  X,
} from 'lucide-react';
import type { Service } from '../shared/types';

interface ServicesSectionProps {
  services: Service[];
  onRequestService: (serviceTitle: string) => void;
}

const ICON_MAP: Record<string, typeof Building2> = {
  Building2,
  ShoppingBag,
  Briefcase,
  Code2,
  FileSpreadsheet,
  Workflow,
  LayoutDashboard,
  PlugZap,
  Cpu,
  ShieldCheck,
};

export function ServicesSection({ services, onRequestService }: ServicesSectionProps) {
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  useEffect(() => {
    if (!selectedService) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedService]);

  return (
    <section
      id="services"
      className="border-b border-[#DDD9E6] bg-[#EFEDF4] py-16 sm:py-20 dark:border-zinc-800/80 dark:bg-[#0A0C12]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-wide text-[#2B2D8F] dark:text-blue-400">
            Services & Solutions
          </p>
          <h2 className="headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0C0B1D] sm:text-4xl dark:text-white">
            End-to-end web engineering & workflow automation.
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#343054] dark:text-slate-400">
            Every engagement includes clean architecture, responsive testing across desktop and mobile, and clear handover documentation.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = ICON_MAP[service.icon] || Code2;
            return (
              <article
                key={service.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#DDD9E6] bg-white p-6 transition-all hover:border-[#2B2D8F]/45 hover:shadow-[0_12px_30px_-18px_rgba(19,24,74,0.18)] dark:border-zinc-800 dark:bg-[#0F111A] dark:hover:border-blue-400/40 dark:hover:shadow-none"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDD9E6] bg-[#F5F3F9] text-[#2B2D8F] dark:border-zinc-800 dark:bg-[#151824] dark:text-blue-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs text-[#4A456B] tabular-nums dark:text-slate-400">
                      {service.number} · {service.timeline}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold text-[#0C0B1D] dark:text-white">
                    {service.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#343054] dark:text-slate-400">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#ECE9F3] pt-4 dark:border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => setSelectedService(service)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B2D8F] hover:text-[#4C1D95] dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Service Detail Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B1D]/65 p-4 backdrop-blur-sm dark:bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0F111A]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-medium text-[#2B2D8F] dark:text-blue-400">
                  {selectedService.number} · Typical Delivery: {selectedService.timeline}
                </p>
                <h3
                  id="service-modal-title"
                  className="mt-1 font-display text-xl font-bold text-[#0C0B1D] dark:text-white"
                >
                  {selectedService.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close service details"
                className="rounded-lg border border-[#D4CFE0] p-2 text-[#343054] hover:bg-[#F3F1F8] hover:text-[#0C0B1D] dark:border-zinc-800 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#343054] dark:text-slate-300">
              {selectedService.description}
            </p>

            <div className="mt-6">
              <h4 className="text-xs font-semibold text-[#0C0B1D] dark:text-white">
                Included Deliverables
              </h4>
              <ul className="mt-3 space-y-2.5">
                {selectedService.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#1E1B3A] dark:text-slate-300"
                  >
                    <Check className="mt-0.5 h-4 w-4 text-[#2B2D8F] dark:text-blue-400 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex items-center justify-end gap-3 border-t border-[#DDD9E6] pt-5 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="rounded-lg border border-[#C9C3D8] px-4 py-2 text-xs font-semibold text-[#1E1B3A] hover:bg-[#F3F1F8] dark:border-zinc-800 dark:text-slate-300 dark:hover:bg-zinc-800"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = selectedService.title;
                  setSelectedService(null);
                  onRequestService(title);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-4 py-2 text-xs font-semibold text-white hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 transition-all"
              >
                <span>Request This Service</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

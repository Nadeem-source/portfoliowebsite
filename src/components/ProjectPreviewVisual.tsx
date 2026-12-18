import { useState } from 'react';
import type { PreviewTemplate } from '../shared/types';

interface ProjectPreviewVisualProps {
  template: PreviewTemplate;
  title: string;
  imageUrl?: string;
  interactive?: boolean;
}

export function ProjectPreviewVisual({
  template,
  title,
  imageUrl,
  interactive = false,
}: ProjectPreviewVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [demoTab, setDemoTab] = useState<'overview' | 'workflow'>('overview');

  if (!interactive && imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    );
  }

  const renderTemplateScreen = () => {
    switch (template) {
      case 'ecommerce':
        return (
          <div className="flex h-full flex-col justify-between bg-zinc-950 p-4 text-white">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2 text-[11px]">
              <span className="font-display font-semibold tracking-tight">AETERNA MENSWEAR</span>
              <span className="font-mono text-blue-400">Cart (2)</span>
            </div>
            <div className="my-3 grid grid-cols-3 gap-2">
              {[
                { name: 'Chronograph Watch', price: '$420' },
                { name: 'Merino Overcoat', price: '$360' },
                { name: 'Leather Weekender', price: '$295' },
              ].map((p) => (
                <div key={p.name} className="rounded-lg border border-zinc-800 bg-zinc-900 p-2">
                  <div className="h-10 rounded bg-gradient-to-br from-blue-600/25 to-violet-600/25" />
                  <p className="mt-1.5 truncate text-[10px] font-medium">{p.name}</p>
                  <p className="font-mono text-[10px] text-slate-400 tabular-nums">{p.price}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-lg bg-blue-600/15 px-3 py-1.5 text-[10px] text-blue-300">
              <span>Live Inventory Sync: Google Sheets</span>
              <span className="font-mono">+42% Checkout</span>
            </div>
          </div>
        );

      case 'corporate':
        return (
          <div className="flex h-full flex-col justify-between bg-slate-950 p-4 text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-[11px]">
              <span className="font-display font-semibold">APEX ADVISORY GROUP</span>
              <span className="text-slate-400">Strategy · Ops · Finance</span>
            </div>
            <div className="my-2 space-y-2">
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-3">
                <p className="text-[11px] font-semibold text-blue-400">Enterprise Advisory Portal</p>
                <p className="mt-1 text-[10px] text-slate-300">
                  Executive consultation booking & automated proposal pipeline.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { k: '3.1x', v: 'Inbound Leads' },
                  { k: '99.4%', v: 'SLA Uptime' },
                  { k: '18ms', v: 'Edge Cache' },
                ].map((m) => (
                  <div key={m.v} className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <p className="font-mono text-xs font-bold text-white tabular-nums">{m.k}</p>
                    <p className="text-[9px] text-slate-400">{m.v}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>CRM Sync Active</span>
              <span className="text-blue-400">Book Briefing →</span>
            </div>
          </div>
        );

      case 'restaurant':
        return (
          <div className="flex h-full flex-col justify-between bg-[#100E0C] p-4 text-stone-100">
            <div className="flex items-center justify-between border-b border-stone-800 pb-2 text-[11px]">
              <span className="font-display font-semibold">EMBER & OAK KITCHEN</span>
              <span className="font-mono text-amber-400">Tables Open: 19:30</span>
            </div>
            <div className="my-2 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-stone-800 bg-stone-900/80 p-2.5">
                <p className="text-[10px] font-semibold text-amber-300">Chef Tasting Menu</p>
                <p className="mt-1 text-[10px] text-stone-300">Wood-fired Wagyu · $68</p>
                <p className="text-[10px] text-stone-400">Smoked Sea Bass · $44</p>
              </div>
              <div className="rounded-lg border border-stone-800 bg-stone-900/80 p-2.5">
                <p className="text-[10px] font-semibold text-blue-300">Instant Reservation</p>
                <p className="mt-1 font-mono text-[10px] text-stone-300">Party of 4 · 20:00</p>
                <p className="text-[10px] text-stone-400">Calendar Sync Enabled</p>
              </div>
            </div>
            <div className="rounded-lg bg-stone-900 px-3 py-1.5 text-[10px] text-stone-300">
              Zero double-bookings across 1,400+ monthly covers
            </div>
          </div>
        );

      case 'dental':
        return (
          <div className="flex h-full flex-col justify-between bg-slate-900 p-4 text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-[11px]">
              <span className="font-display font-semibold">SMART DENTAL CARE</span>
              <span className="font-mono text-sky-400">Patient Portal</span>
            </div>
            <div className="my-2 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-slate-800 bg-slate-800/60 p-2.5">
                  <p className="text-[10px] text-sky-300">Dr. Adam Khan, DDS</p>
                  <p className="mt-0.5 text-[10px] text-slate-300">Implant & Preventive Care</p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-800/60 p-2.5">
                  <p className="text-[10px] text-sky-300">Next Available</p>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-200">Thu · 10:30 AM</p>
                </div>
              </div>
              <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 p-2 text-[10px] text-sky-200">
                Automated intake triage saving 12+ reception hours weekly
              </div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>Digital Check-In</span>
              <span className="text-sky-400">Confirm Visit →</span>
            </div>
          </div>
        );

      case 'realestate':
        return (
          <div className="flex h-full flex-col justify-between bg-[#0B111B] p-4 text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-[11px]">
              <span className="font-display font-semibold">MERIDIAN PROPERTIES</span>
              <span className="font-mono text-blue-400">180+ Live Listings</span>
            </div>
            <div className="my-2 grid grid-cols-2 gap-2">
              {[
                { title: 'Skyline Loft 14B', meta: '3 Bed · $840,000' },
                { title: 'Oakridge Villa', meta: '4 Bed · $1,290,000' },
              ].map((prop) => (
                <div key={prop.title} className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="h-9 rounded bg-gradient-to-tr from-slate-800 to-blue-900/60" />
                  <p className="mt-1.5 text-[10px] font-semibold">{prop.title}</p>
                  <p className="font-mono text-[9px] text-slate-400 tabular-nums">{prop.meta}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between rounded bg-slate-900 px-2.5 py-1.5 text-[10px] text-slate-300">
              <span>Google Sheets Master Feed</span>
              <span className="text-blue-400">Schedule Tour</span>
            </div>
          </div>
        );

      case 'salon':
        return (
          <div className="flex h-full flex-col justify-between bg-[#0E0F14] p-4 text-white">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2 text-[11px]">
              <span className="font-display font-semibold">CROWN & BLADE MEN&apos;S STUDIO</span>
              <span className="font-mono text-violet-400">Chair Booking</span>
            </div>
            <div className="my-2 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-2.5">
                <p className="text-[10px] font-semibold text-violet-300">Executive Cut & Beard</p>
                <p className="mt-1 font-mono text-[10px] text-zinc-400">45 min · $55</p>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-2.5">
                <p className="text-[10px] font-semibold text-blue-300">Master Barber: Karim</p>
                <p className="mt-1 font-mono text-[10px] text-zinc-400">Slots: 14:00 · 16:15</p>
              </div>
            </div>
            <div className="rounded bg-violet-600/15 px-3 py-1.5 text-[10px] text-violet-200">
              +35% repeat mobile bookings via automated slot alerts
            </div>
          </div>
        );

      case 'automation':
      default:
        return (
          <div className="flex h-full flex-col justify-between bg-[#090D16] p-4 text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-[11px]">
              <span className="font-display font-semibold">SHEETSOPS COMMAND</span>
              <span className="font-mono text-blue-400">Apps Script API</span>
            </div>
            <div className="my-2 grid grid-cols-3 gap-2">
              {[
                { label: 'Rows Synced', val: '14,820' },
                { label: 'Invoices Sent', val: '412' },
                { label: 'Time Saved', val: '18h/wk' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <p className="font-mono text-xs font-bold text-blue-400 tabular-nums">{stat.val}</p>
                  <p className="text-[9px] text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900/90 p-2 text-[10px]">
              <div className="flex justify-between font-mono text-slate-300">
                <span>Contacts → CRM Sheet</span>
                <span className="text-blue-400">Verified</span>
              </div>
              <div className="flex justify-between font-mono text-slate-400">
                <span>Weekly KPI Digest</span>
                <span>Automated</span>
              </div>
            </div>
          </div>
        );
    }
  };

  if (!interactive) {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden bg-zinc-950">
        {/* Browser chrome bar */}
        <div className="flex items-center gap-1.5 border-b border-zinc-800 bg-zinc-900 px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-zinc-600" />
          <span className="h-2 w-2 rounded-full bg-zinc-600" />
          <span className="h-2 w-2 rounded-full bg-zinc-600" />
          <span className="ml-2 truncate font-mono text-[10px] text-zinc-400">{title}</span>
        </div>
        <div className="flex-1">{renderTemplateScreen()}</div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-2.5">
        <span className="font-mono text-xs text-slate-300 truncate">{title} — Interactive Preview</span>
        <div className="flex items-center gap-1 rounded-lg bg-zinc-800 p-0.5">
          <button
            type="button"
            onClick={() => setDemoTab('overview')}
            className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
              demoTab === 'overview' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Live UI
          </button>
          <button
            type="button"
            onClick={() => setDemoTab('workflow')}
            className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
              demoTab === 'workflow' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Data Flow
          </button>
        </div>
      </div>

      {demoTab === 'overview' ? (
        <div className="min-h-[260px]">{renderTemplateScreen()}</div>
      ) : (
        <div className="min-h-[260px] bg-[#0B0D14] p-5 text-slate-200">
          <p className="font-mono text-xs text-blue-400">System Architecture Flow</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-zinc-800 bg-[#111420] p-3">
              <p className="text-xs font-semibold text-white">1. React Frontend</p>
              <p className="mt-1 text-[11px] text-slate-400">
                Responsive forms, instant validation, and optimistic state updates.
              </p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-[#111420] p-3">
              <p className="text-xs font-semibold text-white">2. API & Auth Layer</p>
              <p className="mt-1 text-[11px] text-slate-400">
                Bearer token checks, deduplication, and payload sanitization.
              </p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-[#111420] p-3">
              <p className="text-xs font-semibold text-white">3. Google Sheets DB</p>
              <p className="mt-1 text-[11px] text-slate-400">
                Structured tabs synced via Apps Script doGet & doPost endpoints.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

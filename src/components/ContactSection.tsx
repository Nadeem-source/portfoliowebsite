import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Facebook,
  Github,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import { submitContactForm } from '../lib/api';
import type { SiteSettings } from '../shared/types';

interface ContactSectionProps {
  settings: SiteSettings;
  prefilledSubject?: string;
}

const BUDGET_OPTIONS = [
  '< $1,000',
  '$1,000 – $3,000',
  '$3,000 – $7,500',
  '$7,500 – $15,000',
  '$15,000+',
];

export function ContactSection({ settings, prefilledSubject }: ContactSectionProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [budget, setBudget] = useState('$1,000 – $3,000');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const lastSubmittedFingerprint = useRef<string | null>(null);

  useEffect(() => {
    if (prefilledSubject) {
      setSubject(prefilledSubject);
    }
  }, [prefilledSubject]);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) nextErrors.fullName = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (phone.trim().length < 6) nextErrors.phone = 'Enter a valid phone or WhatsApp number.';
    if (subject.trim().length < 2) nextErrors.subject = 'Enter a project subject.';
    if (!budget) nextErrors.budget = 'Select an estimated project budget.';
    if (message.trim().length < 10) {
      nextErrors.message = 'Please share at least 10 characters about your project.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitSuccess(null);
    setSubmitError(null);
    if (!validate()) return;

    const fingerprint = `${email.trim().toLowerCase()}::${message.trim()}`;
    if (lastSubmittedFingerprint.current === fingerprint) {
      setSubmitError('You already submitted this exact message. Please wait for a response or update your inquiry.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitContactForm({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim(),
        budget,
        message: message.trim(),
      });
      lastSubmittedFingerprint.current = fingerprint;
      setSubmitSuccess(
        result.sheetsSaved
          ? 'Thank you! Your inquiry has been saved directly to Google Sheets and Nadeem will respond within 24 hours.'
          : 'Thank you! Your message has been received and logged—Nadeem will reply within 24 hours.',
      );
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      setErrors({});
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit your inquiry right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const cleanWhatsapp = settings.whatsappNumber.replace(/[^\d]/g, '');
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    `Hello ${settings.name}, I would like to discuss a web development or automation project.`,
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(settings.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard may be restricted in sandboxed frames
    }
  };

  const socialItems = [
    { label: 'LinkedIn', href: settings.linkedinUrl, Icon: Linkedin },
    { label: 'GitHub', href: settings.githubUrl, Icon: Github },
    { label: 'Instagram', href: settings.instagramUrl, Icon: Instagram },
    { label: 'Facebook', href: settings.facebookUrl, Icon: Facebook },
  ];

  return (
    <section
      id="contact"
      className="bg-[#EFEDF4] py-16 sm:py-20 dark:bg-[#0A0C12]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column: Direct Channels */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-sm font-semibold tracking-wide text-[#2B2D8F] dark:text-blue-400">
                Start a Project
              </p>
              <h2 className="headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0C0B1D] sm:text-4xl dark:text-white">
                Let&apos;s build your next web platform or automation system.
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#343054] dark:text-slate-400">
                Share your goals, timeline, and budget. Every inquiry is validated, logged securely, and reviewed directly by {settings.name}.
              </p>

              <div className="mt-8 space-y-4">
                <div className="rounded-xl border border-[#DDD9E6] bg-white/95 p-4 shadow-[0_4px_18px_-12px_rgba(19,24,74,0.12)] backdrop-blur-sm dark:border-zinc-800 dark:bg-[#0F111A]/85 dark:shadow-none">
                  <p className="text-xs font-medium text-[#4A456B] dark:text-slate-400">Direct Email</p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <a
                      href={`mailto:${settings.email}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#0C0B1D] hover:text-[#2B2D8F] dark:text-white dark:hover:text-blue-400 truncate transition-colors"
                    >
                      <Mail className="h-4 w-4 text-[#2B2D8F] dark:text-blue-400 shrink-0" />
                      <span className="truncate">{settings.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C9C3D8] bg-[#FAF9FC] px-2.5 py-1.5 text-xs font-semibold text-[#1E1B3A] hover:bg-[#EFEDF4] dark:border-zinc-700 dark:bg-transparent dark:text-slate-300 dark:hover:bg-zinc-800 shrink-0 transition-colors"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#047857] dark:text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-[#DDD9E6] bg-white/95 p-4 shadow-[0_4px_18px_-12px_rgba(19,24,74,0.12)] backdrop-blur-sm hover:border-[#047857]/45 transition-colors dark:border-zinc-800 dark:bg-[#0F111A]/85 dark:shadow-none dark:hover:border-emerald-400/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#047857]/10 text-[#047857] dark:bg-emerald-600/10 dark:text-emerald-400 shrink-0">
                      <MessageCircle className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#0C0B1D] dark:text-white">
                        Chat on WhatsApp
                      </p>
                      <p className="font-mono text-xs text-[#4A456B] tabular-nums dark:text-slate-400">
                        {settings.whatsappNumber}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#047857] dark:text-emerald-400 whitespace-nowrap">
                    Message →
                  </span>
                </a>
              </div>
            </div>

            <div className="mt-8 border-t border-[#D4CFE0] pt-6 dark:border-zinc-800">
              <p className="text-xs font-semibold text-[#4A456B] dark:text-slate-400">
                Social Profiles
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {socialItems.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#DDD9E6] bg-white px-3 py-2 text-xs font-semibold text-[#1E1B3A] hover:border-[#2B2D8F]/45 hover:text-[#2B2D8F] dark:border-zinc-800 dark:bg-[#0F111A] dark:text-slate-300 dark:hover:text-blue-400 transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Validated Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-[#DDD9E6] bg-white/95 p-6 sm:p-8 shadow-[0_14px_38px_-24px_rgba(19,24,74,0.16)] backdrop-blur-sm dark:border-zinc-800 dark:bg-[#0F111A]/90 dark:shadow-none"
            >
              <h3 className="font-display text-xl font-bold text-[#0C0B1D] dark:text-white">
                Send a Project Inquiry
              </h3>
              <p className="mt-1 text-xs text-[#4A456B] dark:text-slate-400">
                All fields are required so I can prepare an accurate scope and timeline.
              </p>

              {submitSuccess && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-700/25 bg-emerald-50 p-4 text-sm text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#047857] dark:text-emerald-400" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-red-700/25 bg-red-50 p-4 text-sm text-red-950 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700 dark:text-red-400" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="block text-xs font-semibold text-[#1E1B3A] dark:text-slate-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-fullName"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                    }}
                    placeholder="Alex Morgan"
                    className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 text-sm text-[#0C0B1D] placeholder:text-[#6D678A] focus:border-[#2B2D8F] focus:outline-none focus:ring-2 focus:ring-[#2B2D8F]/20 dark:border-zinc-700 dark:bg-[#090B11] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-[#1E1B3A] dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="alex@company.com"
                    className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 text-sm text-[#0C0B1D] placeholder:text-[#6D678A] focus:border-[#2B2D8F] focus:outline-none focus:ring-2 focus:ring-[#2B2D8F]/20 dark:border-zinc-700 dark:bg-[#090B11] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-semibold text-[#1E1B3A] dark:text-slate-300"
                  >
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    placeholder="+1 555 234 5678"
                    className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 text-sm text-[#0C0B1D] placeholder:text-[#6D678A] focus:border-[#2B2D8F] focus:outline-none focus:ring-2 focus:ring-[#2B2D8F]/20 dark:border-zinc-700 dark:bg-[#090B11] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-budget"
                    className="block text-xs font-semibold text-[#1E1B3A] dark:text-slate-300"
                  >
                    Project Budget
                  </label>
                  <select
                    id="contact-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 text-sm text-[#0C0B1D] focus:border-[#2B2D8F] focus:outline-none focus:ring-2 focus:ring-[#2B2D8F]/20 dark:border-zinc-700 dark:bg-[#090B11] dark:text-white dark:focus:border-blue-500 dark:focus:ring-blue-500/20"
                  >
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.budget && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.budget}</p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold text-[#1E1B3A] dark:text-slate-300"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    if (errors.subject) setErrors((prev) => ({ ...prev, subject: '' }));
                  }}
                  placeholder="e.g., React Web App & Google Sheets Automation"
                  className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 text-sm text-[#0C0B1D] placeholder:text-[#6D678A] focus:border-[#2B2D8F] focus:outline-none focus:ring-2 focus:ring-[#2B2D8F]/20 dark:border-zinc-700 dark:bg-[#090B11] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"
                />
                {errors.subject && (
                  <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.subject}</p>
                )}
              </div>

              <div className="mt-4">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#1E1B3A] dark:text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                  }}
                  placeholder="Tell me about your business goals, desired features, and target launch window..."
                  className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 text-sm text-[#0C0B1D] placeholder:text-[#6D678A] focus:border-[#2B2D8F] focus:outline-none focus:ring-2 focus:ring-[#2B2D8F]/20 dark:border-zinc-700 dark:bg-[#090B11] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.message}</p>
                )}
              </div>

              <div className="mt-6 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 disabled:opacity-60 transition-all whitespace-nowrap"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending Inquiry...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

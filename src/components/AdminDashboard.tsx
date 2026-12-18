import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FolderKanban,
  Gauge,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageSquareQuote,
  Moon,
  Pencil,
  Plus,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  createProject,
  createService,
  createSkill,
  createTestimonial,
  deleteContact,
  deleteProject,
  deleteService,
  deleteSkill,
  deleteTestimonial,
  fetchAdminStats,
  fetchAuthStatus,
  fetchContacts,
  loginAdmin,
  logoutAdmin,
  setupAdminPassword,
  updateContactStatus,
  updateProject,
  updateService,
  updateSettings,
  updateSkill,
  updateTestimonial,
} from '../lib/api';
import type {
  AdminStats,
  AuthStatus,
  ContactMessage,
  ContactStatus,
  PortfolioData,
  PreviewTemplate,
  Project,
  ProjectCategory,
  Service,
  SiteSettings,
  Skill,
  SkillCategory,
  Testimonial,
  ThemeMode,
} from '../shared/types';
import { GoogleSheetsPanel } from './GoogleSheetsPanel';

interface AdminDashboardProps {
  portfolio: PortfolioData;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBackToSite: () => void;
  onRefreshPortfolio: () => Promise<void>;
}

type AdminTab =
  | 'overview'
  | 'projects'
  | 'messages'
  | 'testimonials'
  | 'services'
  | 'skills'
  | 'content'
  | 'sheets';

const PROJECT_CATEGORIES: Array<Exclude<ProjectCategory, 'All Projects'>> = [
  'Business Websites',
  'E-commerce Websites',
  'Restaurant Websites',
  'React Applications',
  'Automation Projects',
];

const PREVIEW_TEMPLATES: PreviewTemplate[] = [
  'ecommerce',
  'corporate',
  'restaurant',
  'dental',
  'realestate',
  'salon',
  'automation',
  'custom',
];

const SKILL_CATEGORIES: SkillCategory[] = ['Frontend & UI', 'Backend & API', 'Automation & AI'];

const SERVICE_ICONS = [
  'Building2',
  'ShoppingBag',
  'Briefcase',
  'Code2',
  'FileSpreadsheet',
  'Workflow',
  'LayoutDashboard',
  'PlugZap',
  'Cpu',
  'ShieldCheck',
];

const MALE_AVATAR_PRESETS = [
  { label: 'Client Portrait 1 (Male)', url: '/src/assets/images/testimonial_male_client_one_1797243752019.jpg' },
  { label: 'Client Portrait 2 (Male)', url: '/src/assets/images/testimonial_male_client_two_1797243751057.jpg' },
  { label: 'Client Portrait 3 (Male)', url: '/src/assets/images/testimonial_male_client_three_1797243752655.jpg' },
];

const CONTACT_STATUSES: ContactStatus[] = ['New', 'Reviewed', 'Replied', 'Archived'];

export function AdminDashboard({
  portfolio,
  theme,
  onToggleTheme,
  onBackToSite,
  onRefreshPortfolio,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Messages filter
  const [msgSearch, setMsgSearch] = useState('');
  const [msgStatusFilter, setMsgStatusFilter] = useState<'All' | ContactStatus>('All');

  // Project form modal
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projForm, setProjForm] = useState({
    title: '',
    category: 'Business Websites' as Exclude<ProjectCategory, 'All Projects'>,
    description: '',
    challenge: '',
    solution: '',
    impactMetric: '',
    techStack: 'React.js, REST API',
    imageUrl: '',
    previewTemplate: 'custom' as PreviewTemplate,
    demoUrl: '#preview-custom',
    featured: false,
  });

  // Testimonial form modal
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [editingTest, setEditingTest] = useState<Testimonial | null>(null);
  const [testForm, setTestForm] = useState({
    name: '',
    designation: '',
    company: '',
    rating: 5,
    review: '',
    avatarUrl: MALE_AVATAR_PRESETS[0].url,
    projectType: '',
  });

  // Service form modal
  const [svcModalOpen, setSvcModalOpen] = useState(false);
  const [editingSvc, setEditingSvc] = useState<Service | null>(null);
  const [svcForm, setSvcForm] = useState({
    number: '',
    title: '',
    icon: 'Code2',
    description: '',
    deliverables: '',
    timeline: '2–3 weeks',
  });

  // Skill form modal
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [skillForm, setSkillForm] = useState({
    name: '',
    category: 'Frontend & UI' as SkillCategory,
    proficiency: 90,
    yearsLabel: '3+ yrs',
  });

  // Site settings editor
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(portfolio.settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Inline delete confirmation (never use window.confirm)
  const [pendingDelete, setPendingDelete] = useState<{ kind: string; id: string; label: string } | null>(null);

  useEffect(() => {
    setSettingsForm(portfolio.settings);
  }, [portfolio.settings]);

  const loadAdminData = useCallback(async () => {
    try {
      const [s, c] = await Promise.all([fetchAdminStats(), fetchContacts()]);
      setStats(s);
      setContacts(c.contacts);
    } catch (err) {
      if (err instanceof Error && err.message.toLowerCase().includes('unauthorized')) {
        logoutAdmin();
        setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : null));
      } else {
        setBanner({
          type: 'error',
          text: err instanceof Error ? err.message : 'Unable to load admin data.',
        });
      }
    }
  }, []);

  const checkAuth = useCallback(async () => {
    setAuthLoading(true);
    try {
      const status = await fetchAuthStatus();
      setAuthStatus(status);
      if (status.authenticated) {
        await loadAdminData();
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to reach authentication service.');
    } finally {
      setAuthLoading(false);
    }
  }, [loadAdminData]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    const anyOpen =
      projectModalOpen || testModalOpen || svcModalOpen || skillModalOpen || Boolean(pendingDelete);
    if (!anyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProjectModalOpen(false);
        setTestModalOpen(false);
        setSvcModalOpen(false);
        setSkillModalOpen(false);
        setPendingDelete(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [projectModalOpen, testModalOpen, svcModalOpen, skillModalOpen, pendingDelete]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passwordInput.trim()) {
      setAuthError('Please enter a password.');
      return;
    }
    if (authStatus?.needsSetup) {
      if (passwordInput.trim().length < 8) {
        setAuthError('Choose a password with at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      if (authStatus?.needsSetup) {
        await setupAdminPassword(passwordInput.trim());
      } else {
        await loginAdmin(passwordInput.trim());
      }
      setPasswordInput('');
      setConfirmPassword('');
      await checkAuth();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    setStats(null);
    setContacts([]);
    setBanner(null);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : null));
  };

  const refreshAll = async () => {
    await Promise.all([onRefreshPortfolio(), loadAdminData()]);
  };

  const filteredContacts = useMemo(() => {
    const q = msgSearch.trim().toLowerCase();
    return contacts.filter((c) => {
      if (msgStatusFilter !== 'All' && c.status !== msgStatusFilter) return false;
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.message.toLowerCase().includes(q)
      );
    });
  }, [contacts, msgSearch, msgStatusFilter]);

  const handleExportMessagesCsv = () => {
    const headers = ['ID', 'Full Name', 'Email', 'Phone', 'Subject', 'Budget', 'Status', 'Created At', 'Message'];
    const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = filteredContacts.map((c) =>
      [c.id, c.fullName, c.email, c.phone, c.subject, c.budget, c.status, c.createdAt, c.message]
        .map(escapeCell)
        .join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio_messages_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // --- PROJECT HANDLERS ---
  const openNewProject = () => {
    setEditingProject(null);
    setProjForm({
      title: '',
      category: 'Business Websites',
      description: '',
      challenge: '',
      solution: '',
      impactMetric: '',
      techStack: 'React.js, Tailwind CSS, REST API',
      imageUrl: '',
      previewTemplate: 'corporate',
      demoUrl: '#preview-custom',
      featured: false,
    });
    setProjectModalOpen(true);
  };

  const openEditProject = (p: Project) => {
    setEditingProject(p);
    setProjForm({
      title: p.title,
      category: p.category,
      description: p.description,
      challenge: p.challenge,
      solution: p.solution,
      impactMetric: p.impactMetric,
      techStack: p.techStack.join(', '),
      imageUrl: p.imageUrl,
      previewTemplate: p.previewTemplate,
      demoUrl: p.demoUrl,
      featured: p.featured,
    });
    setProjectModalOpen(true);
  };

  const saveProject = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setBusyId('project-save');
    try {
      const payload = {
        ...projForm,
        techStack: projForm.techStack
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
      if (editingProject) {
        await updateProject(editingProject.id, payload);
        setBanner({ type: 'success', text: `Updated project "${projForm.title}".` });
      } else {
        await createProject(payload);
        setBanner({ type: 'success', text: `Created project "${projForm.title}".` });
      }
      setProjectModalOpen(false);
      await refreshAll();
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save project.' });
    } finally {
      setBusyId(null);
    }
  };

  // --- TESTIMONIAL HANDLERS ---
  const openNewTestimonial = () => {
    setEditingTest(null);
    setTestForm({
      name: '',
      designation: '',
      company: '',
      rating: 5,
      review: '',
      avatarUrl: MALE_AVATAR_PRESETS[0].url,
      projectType: 'Web Application',
    });
    setTestModalOpen(true);
  };

  const openEditTestimonial = (t: Testimonial) => {
    setEditingTest(t);
    setTestForm({
      name: t.name,
      designation: t.designation,
      company: t.company,
      rating: t.rating,
      review: t.review,
      avatarUrl: t.avatarUrl,
      projectType: t.projectType,
    });
    setTestModalOpen(true);
  };

  const saveTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setBusyId('test-save');
    try {
      if (editingTest) {
        await updateTestimonial(editingTest.id, testForm);
        setBanner({ type: 'success', text: `Updated testimonial from ${testForm.name}.` });
      } else {
        await createTestimonial(testForm);
        setBanner({ type: 'success', text: `Added testimonial from ${testForm.name}.` });
      }
      setTestModalOpen(false);
      await refreshAll();
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save testimonial.' });
    } finally {
      setBusyId(null);
    }
  };

  // --- SERVICE HANDLERS ---
  const openNewService = () => {
    setEditingSvc(null);
    setSvcForm({
      number: String(portfolio.services.length + 1).padStart(2, '0'),
      title: '',
      icon: 'Code2',
      description: '',
      deliverables: 'Responsive architecture, API integration, Testing & handover',
      timeline: '2–3 weeks',
    });
    setSvcModalOpen(true);
  };

  const openEditService = (s: Service) => {
    setEditingSvc(s);
    setSvcForm({
      number: s.number,
      title: s.title,
      icon: s.icon,
      description: s.description,
      deliverables: s.deliverables.join(', '),
      timeline: s.timeline,
    });
    setSvcModalOpen(true);
  };

  const saveService = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setBusyId('svc-save');
    try {
      const payload = {
        ...svcForm,
        deliverables: svcForm.deliverables
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean),
      };
      if (editingSvc) {
        await updateService(editingSvc.id, payload);
        setBanner({ type: 'success', text: `Updated service "${svcForm.title}".` });
      } else {
        await createService(payload);
        setBanner({ type: 'success', text: `Added service "${svcForm.title}".` });
      }
      setSvcModalOpen(false);
      await refreshAll();
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save service.' });
    } finally {
      setBusyId(null);
    }
  };

  // --- SKILL HANDLERS ---
  const openNewSkill = () => {
    setEditingSkill(null);
    setSkillForm({
      name: '',
      category: 'Frontend & UI',
      proficiency: 90,
      yearsLabel: '3+ yrs',
    });
    setSkillModalOpen(true);
  };

  const openEditSkill = (s: Skill) => {
    setEditingSkill(s);
    setSkillForm({
      name: s.name,
      category: s.category,
      proficiency: s.proficiency,
      yearsLabel: s.yearsLabel,
    });
    setSkillModalOpen(true);
  };

  const saveSkill = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setBusyId('skill-save');
    try {
      if (editingSkill) {
        await updateSkill(editingSkill.id, skillForm);
        setBanner({ type: 'success', text: `Updated skill "${skillForm.name}".` });
      } else {
        await createSkill(skillForm);
        setBanner({ type: 'success', text: `Added skill "${skillForm.name}".` });
      }
      setSkillModalOpen(false);
      await refreshAll();
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save skill.' });
    } finally {
      setBusyId(null);
    }
  };

  // --- DELETE HANDLER ---
  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setBanner(null);
    setBusyId(pendingDelete.id);
    try {
      if (pendingDelete.kind === 'project') await deleteProject(pendingDelete.id);
      if (pendingDelete.kind === 'testimonial') await deleteTestimonial(pendingDelete.id);
      if (pendingDelete.kind === 'service') await deleteService(pendingDelete.id);
      if (pendingDelete.kind === 'skill') await deleteSkill(pendingDelete.id);
      if (pendingDelete.kind === 'contact') await deleteContact(pendingDelete.id);
      setBanner({ type: 'success', text: `Deleted "${pendingDelete.label}".` });
      setPendingDelete(null);
      await refreshAll();
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Delete failed.' });
    } finally {
      setBusyId(null);
    }
  };

  // --- SETTINGS SAVE ---
  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setSavingSettings(true);
    try {
      await updateSettings(settingsForm);
      await onRefreshPortfolio();
      setBanner({ type: 'success', text: 'Website content and profile settings updated.' });
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Failed to update settings.' });
    } finally {
      setSavingSettings(false);
    }
  };

  // --- STATUS CHANGE ---
  const handleStatusChange = async (id: string, status: ContactStatus) => {
    setBusyId(id);
    try {
      await updateContactStatus(id, status);
      await loadAdminData();
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Unable to update status.' });
    } finally {
      setBusyId(null);
    }
  };

  // --- AUTH SCREEN ---
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F6F9] dark:bg-[#07080D]">
        <div className="flex items-center gap-3 text-sm text-[#343054] dark:text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-[#2B2D8F] dark:text-blue-400" />
          <span>Verifying admin session...</span>
        </div>
      </div>
    );
  }

  if (!authStatus?.authenticated) {
    const isSetup = Boolean(authStatus?.needsSetup);
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F6F9] px-4 py-12 dark:bg-[#07080D]">
        <div className="w-full max-w-md rounded-2xl border border-[#DDD9E6] bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-[#0F111A]">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A456B] hover:text-[#0C0B1D] dark:text-slate-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Portfolio</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg border border-[#DDD9E6] p-1.5 text-[#343054] hover:bg-[#F3F1F8] dark:border-zinc-800 dark:text-slate-300 dark:hover:bg-zinc-800"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="mt-6 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 text-white">
            {isSetup ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
          </div>

          <h1 className="mt-4 font-display text-2xl font-bold text-[#0C0B1D] dark:text-white">
            {isSetup ? 'Claim Admin Access' : 'Admin Sign In'}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#343054] dark:text-slate-400">
            {isSetup
              ? 'First-run setup: create a strong password (8+ characters). It is salted and hashed on the server with scrypt. This setup locks immediately after creation.'
              : 'Enter your server-verified admin password to manage projects, messages, testimonials, services, skills, and Google Sheets sync.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-700/25 bg-red-50 p-3.5 text-xs text-red-900 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300"
              >
                {isSetup ? 'New Admin Password' : 'Admin Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={isSetup ? 'Minimum 8 characters' : 'Enter admin password'}
                className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 text-sm text-[#0C0B1D] focus:border-[#2B2D8F] focus:ring-2 focus:ring-[#2B2D8F]/20 dark:focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-[#090B11] dark:text-white"
              />
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 text-sm text-[#0C0B1D] focus:border-[#2B2D8F] focus:ring-2 focus:ring-[#2B2D8F]/20 dark:focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-[#090B11] dark:text-white"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 disabled:opacity-60"
            >
              {authSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{isSetup ? 'Creating Account...' : 'Signing In...'}</span>
                </>
              ) : (
                <span>{isSetup ? 'Save Password & Enter Dashboard' : 'Sign In to Dashboard'}</span>
              )}
            </button>
          </form>

          <p className="mt-5 text-[11px] leading-relaxed text-[#4A456B] dark:text-slate-400">
            Tip: You can also set an <code className="font-mono">ADMIN_PASSWORD</code> secret in AI Studio Settings → Secrets to manage access via environment variable.
          </p>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED WORKSPACE ---
  const navItems: Array<{ id: AdminTab; label: string; Icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', Icon: FolderKanban, count: portfolio.projects.length },
    { id: 'messages', label: 'Messages', Icon: Mail, count: stats?.unreadMessages || 0 },
    { id: 'testimonials', label: 'Testimonials', Icon: MessageSquareQuote, count: portfolio.testimonials.length },
    { id: 'services', label: 'Services', Icon: Briefcase, count: portfolio.services.length },
    { id: 'skills', label: 'Skills', Icon: Gauge, count: portfolio.skills.length },
    { id: 'content', label: 'Site Content', Icon: Settings },
    { id: 'sheets', label: 'Google Sheets', Icon: FileSpreadsheet },
  ];

  const activeLabel = navItems.find((n) => n.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#F7F6F9] text-[#0C0B1D] dark:bg-[#07080D] dark:text-slate-100">
      <div className="flex min-h-screen flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full border-b border-[#DDD9E6] bg-white lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0 dark:border-zinc-800 dark:bg-[#0B0D14]">
          <div className="flex h-16 items-center justify-between border-b border-[#DDD9E6] px-5 dark:border-zinc-800">
            <span className="font-display text-base font-bold text-[#0C0B1D] dark:text-white">
              {portfolio.settings.name} Admin
            </span>
            <button
              type="button"
              onClick={onBackToSite}
              className="text-xs font-medium text-[#2B2D8F] hover:underline dark:text-blue-400 whitespace-nowrap"
            >
              View Site →
            </button>
          </div>

          <nav
            aria-label="Admin sections"
            className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:overflow-visible"
          >
            {navItems.map(({ id, label, Icon, count }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveTab(id);
                    setBanner(null);
                  }}
                  className={`flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 text-white'
                      : 'text-[#343054] hover:bg-[#F3F1F8] hover:text-[#0C0B1D] dark:text-slate-400 dark:hover:bg-zinc-800/70 dark:hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </span>
                  {typeof count === 'number' && count > 0 && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white/90' : 'text-[#555078] dark:text-slate-500'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Viewport */}
        <div className="flex flex-1 flex-col min-w-0">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#DDD9E6] bg-white/90 px-4 sm:px-8 backdrop-blur-md dark:border-zinc-800 dark:bg-[#07080D]/90">
            <div className="text-xs text-[#4A456B] dark:text-slate-400 truncate">
              <span>Admin</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#0C0B1D] dark:text-white">{activeLabel}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle theme"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDD9E6] text-[#1E1B3A] hover:bg-[#F3F1F8] dark:border-zinc-800 dark:text-slate-200 dark:hover:bg-zinc-800"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD9E6] px-3 py-2 text-xs font-semibold text-[#1E1B3A] hover:bg-[#F3F1F8] dark:border-zinc-800 dark:text-slate-200 dark:hover:bg-zinc-800 whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
            {banner && (
              <div
                role={banner.type === 'error' ? 'alert' : 'status'}
                className={`mb-6 flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
                  banner.type === 'success'
                    ? 'border-emerald-700/25 bg-emerald-50 text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
                    : 'border-red-700/25 bg-red-50 text-red-950 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {banner.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{banner.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBanner(null)}
                  aria-label="Dismiss message"
                  className="opacity-70 hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#0C0B1D] dark:text-white">
                    Dashboard Overview
                  </h1>
                  <p className="mt-1 text-sm text-[#343054] dark:text-slate-400">
                    Manage your portfolio catalog, incoming client leads, and Google Sheets database connection.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[
                    { label: 'Total Projects', value: stats?.totalProjects ?? portfolio.projects.length },
                    {
                      label: 'Total Messages',
                      value: stats?.totalMessages ?? contacts.length,
                      sub: `${stats?.unreadMessages ?? 0} unread`,
                    },
                    { label: 'Total Testimonials', value: stats?.totalTestimonials ?? portfolio.testimonials.length },
                    { label: 'Services Listed', value: stats?.totalServices ?? portfolio.services.length },
                  ].map((card) => (
                    <div
                      key={card.label}
                      className="rounded-2xl border border-[#DDD9E6] bg-white p-5 dark:border-zinc-800 dark:bg-[#0F111A]"
                    >
                      <p className="text-xs text-[#4A456B] dark:text-slate-400">{card.label}</p>
                      <p className="mt-2 font-display text-3xl font-bold text-[#0C0B1D] tabular-nums dark:text-white">
                        {card.value}
                      </p>
                      {card.sub && (
                        <p className="mt-1 text-xs font-mono text-[#2B2D8F] dark:text-blue-400">{card.sub}</p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-[#DDD9E6] bg-white p-6 dark:border-zinc-800 dark:bg-[#0F111A]">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-base font-bold text-[#0C0B1D] dark:text-white">
                        Recent Messages
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('messages')}
                        className="text-xs font-semibold text-[#2B2D8F] hover:underline dark:text-blue-400"
                      >
                        View all
                      </button>
                    </div>
                    <div className="mt-4 divide-y divide-[#ECE9F3] dark:divide-zinc-800/80">
                      {contacts.slice(0, 4).map((m) => (
                        <div key={m.id} className="py-3 first:pt-0 last:pb-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#0C0B1D] dark:text-white truncate">
                              {m.fullName}
                            </p>
                            <span className="font-mono text-[11px] text-[#4A456B] dark:text-slate-400 whitespace-nowrap">
                              {m.status} · {m.budget}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#343054] dark:text-slate-400 truncate">
                            {m.subject}
                          </p>
                        </div>
                      ))}
                      {contacts.length === 0 && (
                        <p className="py-4 text-xs text-[#4A456B]">No contact inquiries yet.</p>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#DDD9E6] bg-white p-6 dark:border-zinc-800 dark:bg-[#0F111A]">
                    <h2 className="font-display text-base font-bold text-[#0C0B1D] dark:text-white">
                      Quick Actions & Sync
                    </h2>
                    <p className="mt-1 text-xs text-[#4A456B] dark:text-slate-400">
                      Google Sheets Backend:{' '}
                      <span className="font-semibold text-[#0C0B1D] dark:text-white">
                        {stats?.sheetsConnected ? 'Connected' : 'Local Server Storage (Ready to connect)'}
                      </span>
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('projects');
                          openNewProject();
                        }}
                        className="rounded-xl border border-[#DDD9E6] p-3 text-left text-xs font-semibold text-[#1E1B3A] hover:border-[#2B2D8F]/45 dark:hover:border-blue-400/40 dark:border-zinc-800 dark:text-slate-200"
                      >
                        + Add Project
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('testimonials');
                          openNewTestimonial();
                        }}
                        className="rounded-xl border border-[#DDD9E6] p-3 text-left text-xs font-semibold text-[#1E1B3A] hover:border-[#2B2D8F]/45 dark:hover:border-blue-400/40 dark:border-zinc-800 dark:text-slate-200"
                      >
                        + Add Testimonial
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('content')}
                        className="rounded-xl border border-[#DDD9E6] p-3 text-left text-xs font-semibold text-[#1E1B3A] hover:border-[#2B2D8F]/45 dark:hover:border-blue-400/40 dark:border-zinc-800 dark:text-slate-200"
                      >
                        Edit Site Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('sheets')}
                        className="rounded-xl border border-[#DDD9E6] p-3 text-left text-xs font-semibold text-[#2B2D8F] hover:border-[#2B2D8F]/45 dark:hover:border-blue-400/40 dark:border-zinc-800 dark:text-blue-400"
                      >
                        Configure Google Sheets →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PROJECTS CRUD */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#0C0B1D] dark:text-white">
                      Manage Projects
                    </h1>
                    <p className="mt-1 text-xs text-[#4A456B] dark:text-slate-400">
                      Add, edit, or delete portfolio case studies shown in the public gallery.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewProject}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Project</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#DDD9E6] bg-white dark:border-zinc-800 dark:bg-[#0F111A]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#DDD9E6] text-[#4A456B] dark:border-zinc-800 dark:text-slate-400">
                        <th className="px-5 py-3.5 font-semibold">Title</th>
                        <th className="px-5 py-3.5 font-semibold">Category</th>
                        <th className="px-5 py-3.5 font-semibold">Stack</th>
                        <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE9F3] dark:divide-zinc-800/80">
                      {portfolio.projects.map((p) => (
                        <tr key={p.id} className="hover:bg-[#F5F3F9]/80 dark:hover:bg-zinc-900/40">
                          <td className="px-5 py-3.5 font-semibold text-[#0C0B1D] dark:text-white">
                            {p.title}
                          </td>
                          <td className="px-5 py-3.5 text-[#343054] dark:text-slate-300 whitespace-nowrap">
                            {p.category}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-[11px] text-[#4A456B] dark:text-slate-400">
                            {p.techStack.join(', ')}
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditProject(p)}
                              aria-label={`Edit ${p.title}`}
                              className="mr-2 inline-flex items-center gap-1 rounded-lg border border-[#DDD9E6] px-2.5 py-1.5 text-[#1E1B3A] hover:bg-[#F3F1F8] dark:border-zinc-700 dark:text-slate-200 dark:hover:bg-zinc-800"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete({ kind: 'project', id: p.id, label: p.title })}
                              aria-label={`Delete ${p.title}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-300/80 px-2.5 py-1.5 text-red-700 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CONTACT MESSAGES */}
            {activeTab === 'messages' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#0C0B1D] dark:text-white">
                      Contact Messages
                    </h1>
                    <p className="mt-1 text-xs text-[#4A456B] dark:text-slate-400">
                      Review incoming inquiries, update workflow status, or export CSV.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportMessagesCsv}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD9E6] bg-white px-4 py-2 text-xs font-semibold text-[#1E1B3A] hover:bg-[#F3F1F8] dark:border-zinc-800 dark:bg-[#0F111A] dark:text-slate-200"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#555078] dark:text-slate-500" />
                    <input
                      type="text"
                      value={msgSearch}
                      onChange={(e) => setMsgSearch(e.target.value)}
                      placeholder="Search by name, email, or subject..."
                      className="w-full rounded-xl border border-[#DDD9E6] bg-white py-2 pr-3 pl-9 text-xs text-[#0C0B1D] focus:border-[#2B2D8F] focus:ring-2 focus:ring-[#2B2D8F]/20 dark:focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-[#0F111A] dark:text-white"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1 rounded-xl border border-[#DDD9E6] bg-white p-1 dark:border-zinc-800 dark:bg-[#0F111A]">
                    {(['All', ...CONTACT_STATUSES] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setMsgStatusFilter(st)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                          msgStatusFilter === st
                            ? 'bg-[#13184A] text-white dark:bg-blue-600'
                            : 'text-[#343054] hover:text-[#0C0B1D] dark:text-slate-400'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredContacts.map((m) => (
                    <article
                      key={m.id}
                      className="rounded-2xl border border-[#DDD9E6] bg-white p-5 dark:border-zinc-800 dark:bg-[#0F111A]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-base font-bold text-[#0C0B1D] dark:text-white">
                              {m.fullName}
                            </h2>
                            <span className="font-mono text-xs text-[#4A456B] dark:text-slate-400">
                              {m.email} · {m.phone}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#2B2D8F] dark:text-blue-400">
                            {m.subject} · Budget: {m.budget}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status for ${m.fullName}`}
                            value={m.status}
                            disabled={busyId === m.id}
                            onChange={(e) => handleStatusChange(m.id, e.target.value as ContactStatus)}
                            className="rounded-lg border border-[#DDD9E6] bg-[#F5F3F9] px-2.5 py-1.5 text-xs font-medium text-[#1E1B3A] dark:border-zinc-700 dark:bg-[#090B11] dark:text-slate-200"
                          >
                            {CONTACT_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete({ kind: 'contact', id: m.id, label: `message from ${m.fullName}` })
                            }
                            aria-label={`Delete message from ${m.fullName}`}
                            className="rounded-lg border border-red-300/80 p-1.5 text-red-700 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#1E1B3A] dark:text-slate-300">
                        {m.message}
                      </p>
                      <p className="mt-3 font-mono text-[11px] text-[#555078] tabular-nums dark:text-slate-500">
                        Received {new Date(m.createdAt).toLocaleString()}
                      </p>
                    </article>
                  ))}

                  {filteredContacts.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#CFC9DC] p-10 text-center text-sm text-[#4A456B] dark:border-zinc-800">
                      No messages match the current filter.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TESTIMONIALS CRUD */}
            {activeTab === 'testimonials' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#0C0B1D] dark:text-white">
                      Manage Testimonials
                    </h1>
                    <p className="mt-1 text-xs text-[#4A456B] dark:text-slate-400">
                      Add, edit, or delete verified male client reviews displayed in the testimonial slider.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewTestimonial}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Testimonial</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {portfolio.testimonials.map((t) => (
                    <article
                      key={t.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#DDD9E6] bg-white p-5 dark:border-zinc-800 dark:bg-[#0F111A]"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <img
                            src={t.avatarUrl}
                            alt={t.name}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 rounded-xl object-cover object-top border border-[#DDD9E6] dark:border-zinc-800"
                          />
                          <div>
                            <h2 className="font-display text-sm font-bold text-[#0C0B1D] dark:text-white">
                              {t.name}
                            </h2>
                            <p className="text-xs text-[#4A456B] dark:text-slate-400">
                              {t.designation} · {t.company}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < t.rating ? 'fill-[#B45309] text-[#B45309] dark:fill-amber-400 dark:text-amber-400' : 'text-[#D4CFE0] dark:text-zinc-700'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-[#343054] dark:text-slate-300">
                          &ldquo;{t.review}&rdquo;
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#ECE9F3] pt-3 dark:border-zinc-800/80">
                        <button
                          type="button"
                          onClick={() => openEditTestimonial(t)}
                          className="rounded-lg border border-[#DDD9E6] px-3 py-1.5 text-xs font-medium text-[#1E1B3A] hover:bg-[#F3F1F8] dark:border-zinc-700 dark:text-slate-200"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete({ kind: 'testimonial', id: t.id, label: t.name })}
                          className="rounded-lg border border-red-300/80 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* SERVICES CRUD */}
            {activeTab === 'services' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#0C0B1D] dark:text-white">
                      Manage Services
                    </h1>
                    <p className="mt-1 text-xs text-[#4A456B] dark:text-slate-400">
                      Update service offerings, deliverables, and estimated timelines.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewService}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Service</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#DDD9E6] bg-white dark:border-zinc-800 dark:bg-[#0F111A]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#DDD9E6] text-[#4A456B] dark:border-zinc-800 dark:text-slate-400">
                        <th className="px-5 py-3.5 font-semibold">#</th>
                        <th className="px-5 py-3.5 font-semibold">Service</th>
                        <th className="px-5 py-3.5 font-semibold">Timeline</th>
                        <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE9F3] dark:divide-zinc-800/80">
                      {portfolio.services.map((s) => (
                        <tr key={s.id}>
                          <td className="px-5 py-3.5 font-mono text-[#4A456B] tabular-nums">{s.number}</td>
                          <td className="px-5 py-3.5 font-semibold text-[#0C0B1D] dark:text-white">{s.title}</td>
                          <td className="px-5 py-3.5 text-[#343054] dark:text-slate-400">{s.timeline}</td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditService(s)}
                              className="mr-2 rounded-lg border border-[#DDD9E6] px-2.5 py-1.5 text-[#1E1B3A] hover:bg-[#F3F1F8] dark:border-zinc-700 dark:text-slate-200"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete({ kind: 'service', id: s.id, label: s.title })}
                              className="rounded-lg border border-red-300/80 px-2.5 py-1.5 text-red-700 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SKILLS CRUD */}
            {activeTab === 'skills' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#0C0B1D] dark:text-white">
                      Manage Skills
                    </h1>
                    <p className="mt-1 text-xs text-[#4A456B] dark:text-slate-400">
                      Control the technical stack and proficiency scores displayed on the homepage.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewSkill}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Skill</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#DDD9E6] bg-white dark:border-zinc-800 dark:bg-[#0F111A]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#DDD9E6] text-[#4A456B] dark:border-zinc-800 dark:text-slate-400">
                        <th className="px-5 py-3.5 font-semibold">Skill</th>
                        <th className="px-5 py-3.5 font-semibold">Category</th>
                        <th className="px-5 py-3.5 font-semibold">Proficiency</th>
                        <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE9F3] dark:divide-zinc-800/80">
                      {portfolio.skills.map((s) => (
                        <tr key={s.id}>
                          <td className="px-5 py-3.5 font-semibold text-[#0C0B1D] dark:text-white">{s.name}</td>
                          <td className="px-5 py-3.5 text-[#343054] dark:text-slate-300">{s.category}</td>
                          <td className="px-5 py-3.5 font-mono tabular-nums text-[#2B2D8F] dark:text-blue-400">
                            {s.proficiency}% · {s.yearsLabel}
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditSkill(s)}
                              className="mr-2 rounded-lg border border-[#DDD9E6] px-2.5 py-1.5 text-[#1E1B3A] hover:bg-[#F3F1F8] dark:border-zinc-700 dark:text-slate-200"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete({ kind: 'skill', id: s.id, label: s.name })}
                              className="rounded-lg border border-red-300/80 px-2.5 py-1.5 text-red-700 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* EDIT WEBSITE CONTENT */}
            {activeTab === 'content' && (
              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#0C0B1D] dark:text-white">
                      Edit Website Content
                    </h1>
                    <p className="mt-1 text-xs text-[#4A456B] dark:text-slate-400">
                      Update hero headlines, about narrative, KPI metrics, contact details, and social links.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    <span>Save Changes</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#DDD9E6] bg-white p-6 md:grid-cols-2 dark:border-zinc-800 dark:bg-[#0F111A]">
                  <div>
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">Name</label>
                    <input
                      type="text"
                      value={settingsForm.name}
                      onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">Role Title</label>
                    <input
                      type="text"
                      value={settingsForm.roleTitle}
                      onChange={(e) => setSettingsForm({ ...settingsForm, roleTitle: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">Hero Tagline</label>
                    <input
                      type="text"
                      value={settingsForm.tagline}
                      onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">Hero Introduction</label>
                    <textarea
                      rows={2}
                      value={settingsForm.heroIntro}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroIntro: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">About Headline</label>
                    <input
                      type="text"
                      value={settingsForm.aboutHeadline}
                      onChange={(e) => setSettingsForm({ ...settingsForm, aboutHeadline: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">About Paragraph</label>
                    <textarea
                      rows={3}
                      value={settingsForm.aboutBody}
                      onChange={(e) => setSettingsForm({ ...settingsForm, aboutBody: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">Email</label>
                    <input
                      type="email"
                      value={settingsForm.email}
                      onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">WhatsApp Number</label>
                    <input
                      type="text"
                      value={settingsForm.whatsappNumber}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">LinkedIn URL</label>
                    <input
                      type="url"
                      value={settingsForm.linkedinUrl}
                      onChange={(e) => setSettingsForm({ ...settingsForm, linkedinUrl: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">GitHub URL</label>
                    <input
                      type="url"
                      value={settingsForm.githubUrl}
                      onChange={(e) => setSettingsForm({ ...settingsForm, githubUrl: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">Instagram URL</label>
                    <input
                      type="url"
                      value={settingsForm.instagramUrl}
                      onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">Facebook URL</label>
                    <input
                      type="url"
                      value={settingsForm.facebookUrl}
                      onChange={(e) => setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">Projects Metric</label>
                    <input
                      type="text"
                      value={settingsForm.metricsProjects}
                      onChange={(e) => setSettingsForm({ ...settingsForm, metricsProjects: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1E1B3A] dark:text-slate-300">Automations Metric</label>
                    <input
                      type="text"
                      value={settingsForm.metricsAutomations}
                      onChange={(e) => setSettingsForm({ ...settingsForm, metricsAutomations: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                    />
                  </div>
                </div>
              </form>
            )}

            {/* GOOGLE SHEETS TAB */}
            {activeTab === 'sheets' && (
              <GoogleSheetsPanel integration={portfolio.integration} onRefresh={refreshAll} />
            )}
          </main>
        </div>
      </div>

      {/* PROJECT MODAL */}
      {projectModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B1D]/65 dark:bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setProjectModalOpen(false)}
        >
          <form
            onSubmit={saveProject}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0F111A]"
          >
            <div className="flex items-center justify-between border-b border-[#DDD9E6] pb-4 dark:border-zinc-800">
              <h2 className="font-display text-lg font-bold text-[#0C0B1D] dark:text-white">
                {editingProject ? 'Edit Project' : 'Add New Project'}
              </h2>
              <button type="button" onClick={() => setProjectModalOpen(false)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Title</label>
                <input
                  required
                  type="text"
                  value={projForm.title}
                  onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Category</label>
                <select
                  value={projForm.category}
                  onChange={(e) => setProjForm({ ...projForm, category: e.target.value as Project['category'] })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                >
                  {PROJECT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium">Preview Template</label>
                <select
                  value={projForm.previewTemplate}
                  onChange={(e) => setProjForm({ ...projForm, previewTemplate: e.target.value as PreviewTemplate })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                >
                  {PREVIEW_TEMPLATES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Description</label>
                <textarea
                  required
                  rows={2}
                  value={projForm.description}
                  onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Tech Stack (comma separated)</label>
                <input
                  type="text"
                  value={projForm.techStack}
                  onChange={(e) => setProjForm({ ...projForm, techStack: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Measured Outcome</label>
                <input
                  type="text"
                  value={projForm.impactMetric}
                  onChange={(e) => setProjForm({ ...projForm, impactMetric: e.target.value })}
                  placeholder="e.g., +40% conversion rate in 60 days"
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Live Demo URL (or #preview-custom)</label>
                <input
                  type="text"
                  value={projForm.demoUrl}
                  onChange={(e) => setProjForm({ ...projForm, demoUrl: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Image URL (optional — leave blank for live UI card)</label>
                <input
                  type="text"
                  value={projForm.imageUrl}
                  onChange={(e) => setProjForm({ ...projForm, imageUrl: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProjectModalOpen(false)}
                className="rounded-lg border border-[#DDD9E6] px-4 py-2 text-xs font-medium dark:border-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === 'project-save'}
                className="rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 px-4 py-2 text-xs font-semibold text-white"
              >
                {busyId === 'project-save' ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TESTIMONIAL MODAL */}
      {testModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B1D]/65 dark:bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setTestModalOpen(false)}
        >
          <form
            onSubmit={saveTestimonial}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0F111A]"
          >
            <div className="flex items-center justify-between border-b border-[#DDD9E6] pb-4 dark:border-zinc-800">
              <h2 className="font-display text-lg font-bold">
                {editingTest ? 'Edit Testimonial' : 'Add Testimonial'}
              </h2>
              <button type="button" onClick={() => setTestModalOpen(false)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium">Client Name</label>
                <input
                  required
                  type="text"
                  value={testForm.name}
                  onChange={(e) => setTestForm({ ...testForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Designation</label>
                <input
                  type="text"
                  value={testForm.designation}
                  onChange={(e) => setTestForm({ ...testForm, designation: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Company</label>
                <input
                  type="text"
                  value={testForm.company}
                  onChange={(e) => setTestForm({ ...testForm, company: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Rating (1–5)</label>
                <select
                  value={testForm.rating}
                  onChange={(e) => setTestForm({ ...testForm, rating: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>{r} Stars</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Male Client Portrait</label>
                <div className="mt-2 flex items-center gap-3">
                  {MALE_AVATAR_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setTestForm({ ...testForm, avatarUrl: preset.url })}
                      aria-label={preset.label}
                      className={`h-12 w-12 overflow-hidden rounded-xl border-2 transition-all ${
                        testForm.avatarUrl === preset.url
                          ? 'border-[#2B2D8F] dark:border-blue-500 scale-105'
                          : 'border-[#DDD9E6] opacity-70 hover:opacity-100 dark:border-zinc-700'
                      }`}
                    >
                      <img src={preset.url} alt={preset.label} className="h-full w-full object-cover object-top" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Project Type</label>
                <input
                  type="text"
                  value={testForm.projectType}
                  onChange={(e) => setTestForm({ ...testForm, projectType: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Review</label>
                <textarea
                  required
                  rows={3}
                  value={testForm.review}
                  onChange={(e) => setTestForm({ ...testForm, review: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTestModalOpen(false)}
                className="rounded-lg border border-[#DDD9E6] px-4 py-2 text-xs font-medium dark:border-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === 'test-save'}
                className="rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 px-4 py-2 text-xs font-semibold text-white"
              >
                {busyId === 'test-save' ? 'Saving...' : 'Save Testimonial'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SERVICE MODAL */}
      {svcModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B1D]/65 dark:bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSvcModalOpen(false)}
        >
          <form
            onSubmit={saveService}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0F111A]"
          >
            <div className="flex items-center justify-between border-b border-[#DDD9E6] pb-4 dark:border-zinc-800">
              <h2 className="font-display text-lg font-bold">
                {editingSvc ? 'Edit Service' : 'Add Service'}
              </h2>
              <button type="button" onClick={() => setSvcModalOpen(false)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium">Number</label>
                <input
                  type="text"
                  value={svcForm.number}
                  onChange={(e) => setSvcForm({ ...svcForm, number: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Icon</label>
                <select
                  value={svcForm.icon}
                  onChange={(e) => setSvcForm({ ...svcForm, icon: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                >
                  {SERVICE_ICONS.map((ic) => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Title</label>
                <input
                  required
                  type="text"
                  value={svcForm.title}
                  onChange={(e) => setSvcForm({ ...svcForm, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Timeline</label>
                <input
                  type="text"
                  value={svcForm.timeline}
                  onChange={(e) => setSvcForm({ ...svcForm, timeline: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Description</label>
                <textarea
                  required
                  rows={2}
                  value={svcForm.description}
                  onChange={(e) => setSvcForm({ ...svcForm, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium">Deliverables (comma separated)</label>
                <input
                  type="text"
                  value={svcForm.deliverables}
                  onChange={(e) => setSvcForm({ ...svcForm, deliverables: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSvcModalOpen(false)}
                className="rounded-lg border border-[#DDD9E6] px-4 py-2 text-xs font-medium dark:border-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === 'svc-save'}
                className="rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 px-4 py-2 text-xs font-semibold text-white"
              >
                {busyId === 'svc-save' ? 'Saving...' : 'Save Service'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SKILL MODAL */}
      {skillModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B1D]/65 dark:bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSkillModalOpen(false)}
        >
          <form
            onSubmit={saveSkill}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0F111A]"
          >
            <div className="flex items-center justify-between border-b border-[#DDD9E6] pb-4 dark:border-zinc-800">
              <h2 className="font-display text-lg font-bold">
                {editingSkill ? 'Edit Skill' : 'Add Skill'}
              </h2>
              <button type="button" onClick={() => setSkillModalOpen(false)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium">Skill Name</label>
                <input
                  required
                  type="text"
                  value={skillForm.name}
                  onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Category</label>
                <select
                  value={skillForm.category}
                  onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value as SkillCategory })}
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium">Proficiency ({skillForm.proficiency}%)</label>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={skillForm.proficiency}
                  onChange={(e) => setSkillForm({ ...skillForm, proficiency: Number(e.target.value) })}
                  className="mt-2 w-full accent-[#2B2D8F] dark:accent-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Experience Label</label>
                <input
                  type="text"
                  value={skillForm.yearsLabel}
                  onChange={(e) => setSkillForm({ ...skillForm, yearsLabel: e.target.value })}
                  placeholder="e.g., 4+ yrs"
                  className="mt-1 w-full rounded-xl border border-[#CFC9DC] bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-[#090B11]"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSkillModalOpen(false)}
                className="rounded-lg border border-[#DDD9E6] px-4 py-2 text-xs font-medium dark:border-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === 'skill-save'}
                className="rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 px-4 py-2 text-xs font-semibold text-white"
              >
                {busyId === 'skill-save' ? 'Saving...' : 'Save Skill'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B1D]/65 dark:bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setPendingDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0F111A]"
          >
            <h2 className="font-display text-lg font-bold text-[#0C0B1D] dark:text-white">
              Confirm Deletion
            </h2>
            <p className="mt-2 text-sm text-[#343054] dark:text-slate-400">
              Are you sure you want to permanently remove <strong>{pendingDelete.label}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-lg border border-[#DDD9E6] px-4 py-2 text-xs font-medium dark:border-zinc-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60"
              >
                {busyId ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

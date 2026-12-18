import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  INITIAL_EXPERIENCE,
  INITIAL_PROJECTS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_SKILLS,
  INITIAL_TESTIMONIALS,
} from './src/shared/seedData.ts';
import type {
  AdminStats,
  ContactMessage,
  ContactStatus,
  ExperienceItem,
  PortfolioData,
  Project,
  Service,
  SiteSettings,
  Skill,
  Testimonial,
} from './src/shared/types.ts';

interface AdminCredential {
  salt: string;
  hash: string;
}

interface SheetsIntegrationInternal {
  enabled: boolean;
  appsScriptUrl: string;
  spreadsheetId: string;
  adminSecret: string;
  lastSyncedAt: string | null;
}

interface PortfolioStore {
  settings: SiteSettings;
  skills: Skill[];
  services: Service[];
  projects: Project[];
  testimonials: Testimonial[];
  experience: ExperienceItem[];
  contacts: ContactMessage[];
  adminAuth: AdminCredential | null;
  sheetsConfig: SheetsIntegrationInternal;
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'portfolio-store.json');
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function createInitialStore(): PortfolioStore {
  return {
    settings: { ...INITIAL_SETTINGS },
    skills: INITIAL_SKILLS.map((s) => ({ ...s })),
    services: INITIAL_SERVICES.map((s) => ({ ...s, deliverables: [...s.deliverables] })),
    projects: INITIAL_PROJECTS.map((p) => ({ ...p, techStack: [...p.techStack] })),
    testimonials: INITIAL_TESTIMONIALS.map((t) => ({ ...t })),
    experience: INITIAL_EXPERIENCE.map((e) => ({ ...e, highlights: [...e.highlights] })),
    contacts: [
      {
        id: 'msg-seed-1',
        fullName: 'Marcus Vance',
        email: 'm.vance@northstar-ops.example',
        phone: '+1 555 234 8810',
        subject: 'Google Sheets Automation',
        budget: '$3,000 – $7,500',
        message:
          'We want to automate our weekly order intake and PDF invoicing across 3 regional warehouses using Google Sheets and a React portal.',
        status: 'Reviewed',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      },
    ],
    adminAuth: null,
    sheetsConfig: {
      enabled: false,
      appsScriptUrl: '',
      spreadsheetId: '',
      adminSecret: '',
      lastSyncedAt: null,
    },
  };
}

function loadStore(): PortfolioStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const fresh = createInitialStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(fresh, null, 2), 'utf-8');
      return fresh;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PortfolioStore>;
    const defaults = createInitialStore();
    return {
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
      skills: Array.isArray(parsed.skills) ? parsed.skills : defaults.skills,
      services: Array.isArray(parsed.services) ? parsed.services : defaults.services,
      projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : defaults.testimonials,
      experience: Array.isArray(parsed.experience) ? parsed.experience : defaults.experience,
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : defaults.contacts,
      adminAuth: parsed.adminAuth ?? null,
      sheetsConfig: {
        ...defaults.sheetsConfig,
        ...(parsed.sheetsConfig || {}),
      },
    };
  } catch (err) {
    console.error('Failed to load store, resetting to defaults:', err);
    return createInitialStore();
  }
}

let store: PortfolioStore = loadStore();

function saveStore(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) {
    // Burn comparable time before returning false
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPassword(password: string, salt?: string): AdminCredential {
  const activeSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, activeSalt, 64).toString('hex');
  return { salt: activeSalt, hash: derived };
}

function verifyPassword(password: string, cred: AdminCredential): boolean {
  const attempt = hashPassword(password, cred.salt);
  return constantTimeEquals(attempt.hash, cred.hash);
}

function signSessionToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!constantTimeEquals(sig, expectedSig)) return false;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Unauthorized: valid admin authentication required.' });
    return;
  }
  next();
}

function sanitizeSafeUrl(value: unknown, allowRelativeOrHash = true): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (
    allowRelativeOrHash &&
    ((trimmed.startsWith('/') && !trimmed.startsWith('//')) || trimmed.startsWith('#'))
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function validateAppsScriptUrl(rawUrl: string): { valid: boolean; url?: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { valid: true, url: '' };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { valid: false, error: 'Google Apps Script URL must use https://' };
    }
    const host = parsed.hostname.toLowerCase();
    const allowedHosts = ['script.google.com', 'script.googleusercontent.com'];
    if (!allowedHosts.includes(host)) {
      return {
        valid: false,
        error: 'Apps Script Web App URL must be hosted on script.google.com',
      };
    }
    if (!parsed.pathname.startsWith('/macros/')) {
      return {
        valid: false,
        error: 'Apps Script Web App URL path must begin with /macros/',
      };
    }
    return { valid: true, url: parsed.toString() };
  } catch {
    return { valid: false, error: 'Invalid URL format for Google Apps Script Web App.' };
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

const APPS_SCRIPT_ALLOWED_HOSTS = new Set(['script.google.com', 'script.googleusercontent.com']);

async function safeAppsScriptFetch(
  initialUrl: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<globalThis.Response> {
  const check = validateAppsScriptUrl(initialUrl);
  if (!check.valid || !check.url) {
    throw new Error(check.error || 'Invalid Google Apps Script URL.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let currentUrl = check.url;
    let currentInit: RequestInit = { ...init, redirect: 'manual', signal: controller.signal };

    for (let hop = 0; hop < 4; hop++) {
      const response = await fetch(currentUrl, currentInit);
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) throw new Error('Apps Script redirect missing Location header.');
        const nextUrl = new URL(location, currentUrl);
        if (nextUrl.protocol !== 'https:' || !APPS_SCRIPT_ALLOWED_HOSTS.has(nextUrl.hostname.toLowerCase())) {
          throw new Error('Blocked Apps Script redirect to an untrusted host.');
        }
        currentUrl = nextUrl.toString();
        // Follow 302/303 as GET (standard Google Apps Script behavior)
        if (response.status === 301 || response.status === 302 || response.status === 303) {
          currentInit = { method: 'GET', redirect: 'manual', signal: controller.signal };
        }
        continue;
      }
      return response;
    }
    throw new Error('Too many redirects from Google Apps Script.');
  } finally {
    clearTimeout(timeout);
  }
}

async function callAppsScriptGet(
  appsScriptUrl: string,
  params: Record<string, string>,
): Promise<Record<string, unknown>> {
  const check = validateAppsScriptUrl(appsScriptUrl);
  if (!check.valid || !check.url) {
    throw new Error(check.error || 'Invalid Google Apps Script URL.');
  }
  const url = new URL(check.url);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  const response = await safeAppsScriptFetch(url.toString(), { method: 'GET' }, 12000);
  if (!response.ok) {
    throw new Error(`Apps Script returned HTTP ${response.status}`);
  }
  return (await response.json()) as Record<string, unknown>;
}

async function callAppsScriptPost(
  appsScriptUrl: string,
  payload: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const response = await safeAppsScriptFetch(
    appsScriptUrl,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    15000,
  );
  if (!response.ok) {
    throw new Error(`Apps Script returned HTTP ${response.status}`);
  }
  return (await response.json()) as Record<string, unknown>;
}

function mergeRemotePortfolioData(d: Record<string, unknown>): void {
  if (Array.isArray(d.projects) && d.projects.length > 0) {
    store.projects = (d.projects as Project[]).map((p) => ({
      ...p,
      imageUrl: sanitizeSafeUrl(p.imageUrl, true),
      demoUrl: sanitizeSafeUrl(p.demoUrl, true) || '#preview-custom',
      techStack: Array.isArray(p.techStack) ? p.techStack.map(String) : [],
    }));
  }
  if (Array.isArray(d.testimonials) && d.testimonials.length > 0) {
    store.testimonials = (d.testimonials as Testimonial[]).map((t) => ({
      ...t,
      rating: Math.min(5, Math.max(1, Number(t.rating) || 5)),
      avatarUrl:
        sanitizeSafeUrl(t.avatarUrl, true) ||
        '/src/assets/images/testimonial_male_client_one_1797243752019.jpg',
    }));
  }
  if (Array.isArray(d.services) && d.services.length > 0) {
    store.services = (d.services as Service[]).map((s) => ({
      ...s,
      deliverables: Array.isArray(s.deliverables) ? s.deliverables.map(String) : [],
    }));
  }
  if (Array.isArray(d.skills) && d.skills.length > 0) {
    store.skills = (d.skills as Skill[]).map((s) => ({
      ...s,
      proficiency: Math.min(100, Math.max(10, Number(s.proficiency) || 85)),
    }));
  }
  if (Array.isArray(d.experience) && d.experience.length > 0) {
    store.experience = (d.experience as ExperienceItem[]).map((e) => ({
      ...e,
      highlights: Array.isArray(e.highlights) ? e.highlights.map(String) : [],
    }));
  }
  if (d.settings && typeof d.settings === 'object' && Object.keys(d.settings).length > 0) {
    const incoming = d.settings as Partial<SiteSettings>;
    store.settings = {
      ...store.settings,
      ...incoming,
      heroImageUrl: sanitizeSafeUrl(incoming.heroImageUrl, true) || store.settings.heroImageUrl,
      aboutImageUrl: sanitizeSafeUrl(incoming.aboutImageUrl, true) || store.settings.aboutImageUrl,
      linkedinUrl: sanitizeSafeUrl(incoming.linkedinUrl, false) || store.settings.linkedinUrl,
      githubUrl: sanitizeSafeUrl(incoming.githubUrl, false) || store.settings.githubUrl,
      instagramUrl: sanitizeSafeUrl(incoming.instagramUrl, false) || store.settings.instagramUrl,
      facebookUrl: sanitizeSafeUrl(incoming.facebookUrl, false) || store.settings.facebookUrl,
    };
  }
}

async function syncSheetCollectionIfEnabled(
  sheetName: string,
  data: unknown,
): Promise<{ synced: boolean; warning?: string }> {
  const cfg = store.sheetsConfig;
  if (!cfg.enabled || !cfg.appsScriptUrl) {
    return { synced: false };
  }
  try {
    const body =
      sheetName === 'Settings'
        ? { action: 'replaceCollection', sheetName: 'Settings', settings: data, secret: cfg.adminSecret }
        : { action: 'replaceCollection', sheetName, items: data, secret: cfg.adminSecret };
    const result = await callAppsScriptPost(cfg.appsScriptUrl, body);
    if (!result.ok) {
      return { synced: false, warning: String(result.error || 'Apps Script sync returned an error') };
    }
    store.sheetsConfig.lastSyncedAt = new Date().toISOString();
    saveStore();
    return { synced: true };
  } catch (err) {
    return {
      synced: false,
      warning: err instanceof Error ? err.message : 'Unable to reach Google Apps Script Web App',
    };
  }
}

function getPublicPortfolioPayload(): PortfolioData {
  return {
    settings: store.settings,
    skills: store.skills,
    services: store.services,
    projects: store.projects,
    testimonials: store.testimonials,
    experience: store.experience,
    integration: {
      enabled: store.sheetsConfig.enabled,
      appsScriptUrl: store.sheetsConfig.appsScriptUrl,
      spreadsheetId: store.sheetsConfig.spreadsheetId,
      hasAdminSecret: Boolean(store.sheetsConfig.adminSecret),
      lastSyncedAt: store.sheetsConfig.lastSyncedAt,
    },
  };
}

function buildAdminStats(): AdminStats {
  return {
    totalProjects: store.projects.length,
    totalMessages: store.contacts.length,
    unreadMessages: store.contacts.filter((m) => m.status === 'New').length,
    totalTestimonials: store.testimonials.length,
    totalServices: store.services.length,
    totalSkills: store.skills.length,
    sheetsConnected: Boolean(store.sheetsConfig.enabled && store.sheetsConfig.appsScriptUrl),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // --- AUTHENTICATION ROUTES ---
  app.get('/api/auth/status', (req: Request, res: Response) => {
    const envPassword = process.env.ADMIN_PASSWORD?.trim() || '';
    const token = extractBearerToken(req);
    const authenticated = token ? verifySessionToken(token) : false;
    res.json({
      authenticated,
      needsSetup: !envPassword && !store.adminAuth,
      usingEnvPassword: Boolean(envPassword),
    });
  });

  app.post('/api/auth/setup', (req: Request, res: Response) => {
    const envPassword = process.env.ADMIN_PASSWORD?.trim() || '';
    if (envPassword || store.adminAuth) {
      res.status(409).json({
        error: 'Admin password is already configured. Please sign in instead.',
      });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    store.adminAuth = hashPassword(password);
    saveStore();
    const token = signSessionToken();
    res.status(201).json({ token, authenticated: true });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const envPassword = process.env.ADMIN_PASSWORD?.trim() || '';
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }
    if (envPassword) {
      if (!constantTimeEquals(password, envPassword)) {
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }
      res.json({ token: signSessionToken(), authenticated: true });
      return;
    }
    if (!store.adminAuth) {
      res.status(400).json({ error: 'Admin password not initialized yet. Complete first-run setup.' });
      return;
    }
    if (!verifyPassword(password, store.adminAuth)) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }
    res.json({ token: signSessionToken(), authenticated: true });
  });

  // --- PUBLIC PORTFOLIO READ API ---
  app.get('/api/portfolio', async (_req: Request, res: Response) => {
    if (store.sheetsConfig.enabled && store.sheetsConfig.appsScriptUrl) {
      try {
        const remote = await callAppsScriptGet(store.sheetsConfig.appsScriptUrl, { action: 'portfolio' });
        if (remote.ok && remote.data && typeof remote.data === 'object') {
          mergeRemotePortfolioData(remote.data as Record<string, unknown>);
          store.sheetsConfig.lastSyncedAt = new Date().toISOString();
          saveStore();
        }
      } catch (err) {
        console.warn('Google Sheets GET fallback to local store:', err);
      }
    }
    res.json(getPublicPortfolioPayload());
  });

  // --- PUBLIC CONTACT SUBMISSION (WITH VALIDATION & DUPLICATE GUARD) ---
  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = req.body || {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const budget = typeof body.budget === 'string' ? body.budget.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (fullName.length < 2 || fullName.length > 120) {
      res.status(400).json({ error: 'Please enter your full name (2–120 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (phone.length < 6 || phone.length > 30) {
      res.status(400).json({ error: 'Please provide a valid phone or WhatsApp number.' });
      return;
    }
    if (subject.length < 2 || subject.length > 150) {
      res.status(400).json({ error: 'Please enter a project subject.' });
      return;
    }
    if (!budget) {
      res.status(400).json({ error: 'Please select an estimated project budget.' });
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Message must be between 10 and 3000 characters.' });
      return;
    }

    // Duplicate check within 15 minutes
    const fifteenMinutesAgo = Date.now() - 15 * 60 * 1000;
    const isDuplicate = store.contacts.some((existing) => {
      const ts = new Date(existing.createdAt).getTime();
      return (
        existing.email.toLowerCase() === email.toLowerCase() &&
        existing.message.trim() === message &&
        ts >= fifteenMinutesAgo
      );
    });

    if (isDuplicate) {
      res.status(409).json({
        error: 'Duplicate inquiry detected. Your message has already been submitted—Nadeem will reply shortly.',
      });
      return;
    }

    const newContact: ContactMessage = {
      id: `msg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      fullName,
      email,
      phone,
      subject,
      budget,
      message,
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    let sheetsSaved = false;
    let sheetsWarning: string | undefined;

    if (store.sheetsConfig.enabled && store.sheetsConfig.appsScriptUrl) {
      try {
        const remoteRes = await callAppsScriptPost(store.sheetsConfig.appsScriptUrl, {
          action: 'submitContact',
          contact: newContact,
        });
        if (!remoteRes.ok) {
          if (String(remoteRes.error || '').toLowerCase().includes('duplicate')) {
            res.status(409).json({ error: String(remoteRes.error) });
            return;
          }
          sheetsWarning = String(remoteRes.error || 'Apps Script rejected submission');
        } else {
          sheetsSaved = true;
          store.sheetsConfig.lastSyncedAt = new Date().toISOString();
        }
      } catch (err) {
        sheetsWarning = err instanceof Error ? err.message : 'Unable to connect to Google Sheets API';
      }
    }

    store.contacts.unshift(newContact);
    saveStore();

    res.status(201).json({
      ok: true,
      contact: newContact,
      sheetsSaved,
      warning: sheetsWarning,
    });
  });

  // --- PROTECTED ADMIN STATS & MESSAGES ---
  app.get('/api/admin/stats', requireAdmin, (_req: Request, res: Response) => {
    res.json(buildAdminStats());
  });

  app.get('/api/contacts', requireAdmin, (_req: Request, res: Response) => {
    res.json({ contacts: store.contacts });
  });

  app.patch('/api/contacts/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const status = req.body?.status as ContactStatus | undefined;
    const allowed: ContactStatus[] = ['New', 'Reviewed', 'Replied', 'Archived'];
    if (!status || !allowed.includes(status)) {
      res.status(400).json({ error: 'Invalid contact status.' });
      return;
    }
    const target = store.contacts.find((c) => c.id === id);
    if (!target) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    target.status = status;
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Contacts', store.contacts);
    res.json({ contact: target, ...sync });
  });

  app.delete('/api/contacts/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const prevLen = store.contacts.length;
    store.contacts = store.contacts.filter((c) => c.id !== id);
    if (store.contacts.length === prevLen) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Contacts', store.contacts);
    res.json({ ok: true, ...sync });
  });

  // --- PROTECTED ADMIN CRUD: PROJECTS ---
  app.post('/api/projects', requireAdmin, async (req: Request, res: Response) => {
    const b = req.body || {};
    const title = typeof b.title === 'string' ? b.title.trim() : '';
    const description = typeof b.description === 'string' ? b.description.trim() : '';
    const category = typeof b.category === 'string' ? b.category.trim() : 'Business Websites';
    if (!title || !description) {
      res.status(400).json({ error: 'Project title and description are required.' });
      return;
    }
    const techStack = Array.isArray(b.techStack)
      ? b.techStack.map((t: unknown) => String(t).trim()).filter(Boolean)
      : String(b.techStack || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

    const project: Project = {
      id: `proj-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      title,
      category: category as Project['category'],
      secondaryCategory: b.secondaryCategory || undefined,
      description,
      challenge: typeof b.challenge === 'string' && b.challenge.trim() ? b.challenge.trim() : description,
      solution: typeof b.solution === 'string' && b.solution.trim() ? b.solution.trim() : 'Custom responsive architecture & integration.',
      impactMetric: typeof b.impactMetric === 'string' && b.impactMetric.trim() ? b.impactMetric.trim() : 'Production launch verified',
      techStack: techStack.length > 0 ? techStack : ['React.js', 'REST API'],
      imageUrl: sanitizeSafeUrl(b.imageUrl, true),
      previewTemplate: (b.previewTemplate || 'custom') as Project['previewTemplate'],
      demoUrl: sanitizeSafeUrl(b.demoUrl, true) || '#preview-custom',
      featured: Boolean(b.featured),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    store.projects.unshift(project);
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Projects', store.projects);
    res.status(201).json({ project, ...sync });
  });

  app.put('/api/projects/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const idx = store.projects.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const b = req.body || {};
    const existing = store.projects[idx];
    const techStack = Array.isArray(b.techStack)
      ? b.techStack.map((t: unknown) => String(t).trim()).filter(Boolean)
      : typeof b.techStack === 'string'
        ? b.techStack
            .split(',')
            .map((t: string) => t.trim())
            .filter(Boolean)
        : existing.techStack;

    const updated: Project = {
      ...existing,
      title: typeof b.title === 'string' && b.title.trim() ? b.title.trim() : existing.title,
      category: (b.category || existing.category) as Project['category'],
      secondaryCategory: b.secondaryCategory || existing.secondaryCategory,
      description: typeof b.description === 'string' && b.description.trim() ? b.description.trim() : existing.description,
      challenge: typeof b.challenge === 'string' ? b.challenge.trim() : existing.challenge,
      solution: typeof b.solution === 'string' ? b.solution.trim() : existing.solution,
      impactMetric: typeof b.impactMetric === 'string' ? b.impactMetric.trim() : existing.impactMetric,
      techStack,
      imageUrl: b.imageUrl !== undefined ? sanitizeSafeUrl(b.imageUrl, true) : existing.imageUrl,
      previewTemplate: (b.previewTemplate || existing.previewTemplate) as Project['previewTemplate'],
      demoUrl: b.demoUrl !== undefined ? sanitizeSafeUrl(b.demoUrl, true) || '#preview-custom' : existing.demoUrl,
      featured: b.featured !== undefined ? Boolean(b.featured) : existing.featured,
    };

    store.projects[idx] = updated;
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Projects', store.projects);
    res.json({ project: updated, ...sync });
  });

  app.delete('/api/projects/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const prev = store.projects.length;
    store.projects = store.projects.filter((p) => p.id !== id);
    if (store.projects.length === prev) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Projects', store.projects);
    res.json({ ok: true, ...sync });
  });

  // --- PROTECTED ADMIN CRUD: TESTIMONIALS ---
  app.post('/api/testimonials', requireAdmin, async (req: Request, res: Response) => {
    const b = req.body || {};
    const name = typeof b.name === 'string' ? b.name.trim() : '';
    const review = typeof b.review === 'string' ? b.review.trim() : '';
    if (!name || !review) {
      res.status(400).json({ error: 'Client name and review text are required.' });
      return;
    }
    const ratingNum = Math.min(5, Math.max(1, Number(b.rating) || 5));
    const testimonial: Testimonial = {
      id: `test-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      name,
      designation: typeof b.designation === 'string' && b.designation.trim() ? b.designation.trim() : 'Director',
      company: typeof b.company === 'string' && b.company.trim() ? b.company.trim() : 'Enterprise Client',
      rating: ratingNum,
      review,
      avatarUrl:
        sanitizeSafeUrl(b.avatarUrl, true) || '/src/assets/images/testimonial_male_client_one_1797243752019.jpg',
      projectType: typeof b.projectType === 'string' && b.projectType.trim() ? b.projectType.trim() : 'Web Application',
    };

    store.testimonials.unshift(testimonial);
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Testimonials', store.testimonials);
    res.status(201).json({ testimonial, ...sync });
  });

  app.put('/api/testimonials/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const idx = store.testimonials.findIndex((t) => t.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Testimonial not found.' });
      return;
    }
    const b = req.body || {};
    const existing = store.testimonials[idx];
    const updated: Testimonial = {
      ...existing,
      name: typeof b.name === 'string' && b.name.trim() ? b.name.trim() : existing.name,
      designation: typeof b.designation === 'string' ? b.designation.trim() : existing.designation,
      company: typeof b.company === 'string' ? b.company.trim() : existing.company,
      rating: b.rating !== undefined ? Math.min(5, Math.max(1, Number(b.rating) || 5)) : existing.rating,
      review: typeof b.review === 'string' && b.review.trim() ? b.review.trim() : existing.review,
      avatarUrl: b.avatarUrl !== undefined ? sanitizeSafeUrl(b.avatarUrl, true) || existing.avatarUrl : existing.avatarUrl,
      projectType: typeof b.projectType === 'string' ? b.projectType.trim() : existing.projectType,
    };
    store.testimonials[idx] = updated;
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Testimonials', store.testimonials);
    res.json({ testimonial: updated, ...sync });
  });

  app.delete('/api/testimonials/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const prev = store.testimonials.length;
    store.testimonials = store.testimonials.filter((t) => t.id !== id);
    if (store.testimonials.length === prev) {
      res.status(404).json({ error: 'Testimonial not found.' });
      return;
    }
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Testimonials', store.testimonials);
    res.json({ ok: true, ...sync });
  });

  // --- PROTECTED ADMIN CRUD: SERVICES ---
  app.post('/api/services', requireAdmin, async (req: Request, res: Response) => {
    const b = req.body || {};
    const title = typeof b.title === 'string' ? b.title.trim() : '';
    const description = typeof b.description === 'string' ? b.description.trim() : '';
    if (!title || !description) {
      res.status(400).json({ error: 'Service title and description are required.' });
      return;
    }
    const deliverables = Array.isArray(b.deliverables)
      ? b.deliverables.map((d: unknown) => String(d).trim()).filter(Boolean)
      : String(b.deliverables || '')
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean);

    const nextNum = String(store.services.length + 1).padStart(2, '0');
    const service: Service = {
      id: `svc-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      number: typeof b.number === 'string' && b.number.trim() ? b.number.trim() : nextNum,
      title,
      icon: typeof b.icon === 'string' && b.icon.trim() ? b.icon.trim() : 'Code2',
      description,
      deliverables: deliverables.length > 0 ? deliverables : ['Custom implementation', 'Responsive testing'],
      timeline: typeof b.timeline === 'string' && b.timeline.trim() ? b.timeline.trim() : '2–3 weeks',
    };
    store.services.push(service);
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Services', store.services);
    res.status(201).json({ service, ...sync });
  });

  app.put('/api/services/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const idx = store.services.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    const b = req.body || {};
    const existing = store.services[idx];
    const deliverables = Array.isArray(b.deliverables)
      ? b.deliverables.map((d: unknown) => String(d).trim()).filter(Boolean)
      : typeof b.deliverables === 'string'
        ? b.deliverables
            .split(',')
            .map((d: string) => d.trim())
            .filter(Boolean)
        : existing.deliverables;

    const updated: Service = {
      ...existing,
      number: typeof b.number === 'string' && b.number.trim() ? b.number.trim() : existing.number,
      title: typeof b.title === 'string' && b.title.trim() ? b.title.trim() : existing.title,
      icon: typeof b.icon === 'string' && b.icon.trim() ? b.icon.trim() : existing.icon,
      description: typeof b.description === 'string' && b.description.trim() ? b.description.trim() : existing.description,
      deliverables,
      timeline: typeof b.timeline === 'string' ? b.timeline.trim() : existing.timeline,
    };
    store.services[idx] = updated;
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Services', store.services);
    res.json({ service: updated, ...sync });
  });

  app.delete('/api/services/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const prev = store.services.length;
    store.services = store.services.filter((s) => s.id !== id);
    if (store.services.length === prev) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Services', store.services);
    res.json({ ok: true, ...sync });
  });

  // --- PROTECTED ADMIN CRUD: SKILLS ---
  app.post('/api/skills', requireAdmin, async (req: Request, res: Response) => {
    const b = req.body || {};
    const name = typeof b.name === 'string' ? b.name.trim() : '';
    if (!name) {
      res.status(400).json({ error: 'Skill name is required.' });
      return;
    }
    const proficiency = Math.min(100, Math.max(10, Number(b.proficiency) || 85));
    const skill: Skill = {
      id: `skill-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      name,
      category: (b.category || 'Frontend & UI') as Skill['category'],
      proficiency,
      yearsLabel: typeof b.yearsLabel === 'string' && b.yearsLabel.trim() ? b.yearsLabel.trim() : '2+ yrs',
    };
    store.skills.push(skill);
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Skills', store.skills);
    res.status(201).json({ skill, ...sync });
  });

  app.put('/api/skills/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const idx = store.skills.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Skill not found.' });
      return;
    }
    const b = req.body || {};
    const existing = store.skills[idx];
    const updated: Skill = {
      ...existing,
      name: typeof b.name === 'string' && b.name.trim() ? b.name.trim() : existing.name,
      category: (b.category || existing.category) as Skill['category'],
      proficiency:
        b.proficiency !== undefined ? Math.min(100, Math.max(10, Number(b.proficiency) || 85)) : existing.proficiency,
      yearsLabel: typeof b.yearsLabel === 'string' ? b.yearsLabel.trim() : existing.yearsLabel,
    };
    store.skills[idx] = updated;
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Skills', store.skills);
    res.json({ skill: updated, ...sync });
  });

  app.delete('/api/skills/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const prev = store.skills.length;
    store.skills = store.skills.filter((s) => s.id !== id);
    if (store.skills.length === prev) {
      res.status(404).json({ error: 'Skill not found.' });
      return;
    }
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Skills', store.skills);
    res.json({ ok: true, ...sync });
  });

  // --- PROTECTED ADMIN SETTINGS ---
  app.put('/api/settings', requireAdmin, async (req: Request, res: Response) => {
    const b = req.body || {};
    const updated: SiteSettings = {
      ...store.settings,
      name: typeof b.name === 'string' && b.name.trim() ? b.name.trim() : store.settings.name,
      roleTitle: typeof b.roleTitle === 'string' && b.roleTitle.trim() ? b.roleTitle.trim() : store.settings.roleTitle,
      tagline: typeof b.tagline === 'string' && b.tagline.trim() ? b.tagline.trim() : store.settings.tagline,
      heroIntro: typeof b.heroIntro === 'string' && b.heroIntro.trim() ? b.heroIntro.trim() : store.settings.heroIntro,
      aboutHeadline:
        typeof b.aboutHeadline === 'string' && b.aboutHeadline.trim()
          ? b.aboutHeadline.trim()
          : store.settings.aboutHeadline,
      aboutBody: typeof b.aboutBody === 'string' && b.aboutBody.trim() ? b.aboutBody.trim() : store.settings.aboutBody,
      aboutSecondary:
        typeof b.aboutSecondary === 'string' ? b.aboutSecondary.trim() : store.settings.aboutSecondary,
      email: typeof b.email === 'string' && isValidEmail(b.email) ? b.email.trim() : store.settings.email,
      whatsappNumber:
        typeof b.whatsappNumber === 'string' && b.whatsappNumber.trim()
          ? b.whatsappNumber.trim()
          : store.settings.whatsappNumber,
      locationLabel:
        typeof b.locationLabel === 'string' ? b.locationLabel.trim() : store.settings.locationLabel,
      availabilityLabel:
        typeof b.availabilityLabel === 'string' ? b.availabilityLabel.trim() : store.settings.availabilityLabel,
      linkedinUrl: sanitizeSafeUrl(b.linkedinUrl, false) || store.settings.linkedinUrl,
      githubUrl: sanitizeSafeUrl(b.githubUrl, false) || store.settings.githubUrl,
      instagramUrl: sanitizeSafeUrl(b.instagramUrl, false) || store.settings.instagramUrl,
      facebookUrl: sanitizeSafeUrl(b.facebookUrl, false) || store.settings.facebookUrl,
      metricsProjects:
        typeof b.metricsProjects === 'string' && b.metricsProjects.trim()
          ? b.metricsProjects.trim()
          : store.settings.metricsProjects,
      metricsAutomations:
        typeof b.metricsAutomations === 'string' && b.metricsAutomations.trim()
          ? b.metricsAutomations.trim()
          : store.settings.metricsAutomations,
      metricsExperience:
        typeof b.metricsExperience === 'string' && b.metricsExperience.trim()
          ? b.metricsExperience.trim()
          : store.settings.metricsExperience,
      metricsSatisfaction:
        typeof b.metricsSatisfaction === 'string' && b.metricsSatisfaction.trim()
          ? b.metricsSatisfaction.trim()
          : store.settings.metricsSatisfaction,
    };

    store.settings = updated;
    saveStore();
    const sync = await syncSheetCollectionIfEnabled('Settings', store.settings);
    res.json({ settings: updated, ...sync });
  });

  // --- PROTECTED GOOGLE SHEETS / APPS SCRIPT INTEGRATION ---
  app.put('/api/integrations/sheets', requireAdmin, (req: Request, res: Response) => {
    const b = req.body || {};
    const rawUrl = typeof b.appsScriptUrl === 'string' ? b.appsScriptUrl : store.sheetsConfig.appsScriptUrl;
    const urlCheck = validateAppsScriptUrl(rawUrl);
    if (!urlCheck.valid) {
      res.status(400).json({ error: urlCheck.error });
      return;
    }

    const enabled = Boolean(b.enabled);
    if (enabled && !urlCheck.url) {
      res.status(400).json({ error: 'Provide a valid Google Apps Script Web App URL before enabling live sync.' });
      return;
    }

    const newSecret = typeof b.adminSecret === 'string' ? b.adminSecret.trim() : '';
    store.sheetsConfig = {
      enabled,
      appsScriptUrl: urlCheck.url || '',
      spreadsheetId:
        typeof b.spreadsheetId === 'string' ? b.spreadsheetId.trim() : store.sheetsConfig.spreadsheetId,
      adminSecret: newSecret || store.sheetsConfig.adminSecret,
      lastSyncedAt: store.sheetsConfig.lastSyncedAt,
    };
    saveStore();
    res.json({
      integration: {
        enabled: store.sheetsConfig.enabled,
        appsScriptUrl: store.sheetsConfig.appsScriptUrl,
        spreadsheetId: store.sheetsConfig.spreadsheetId,
        hasAdminSecret: Boolean(store.sheetsConfig.adminSecret),
        lastSyncedAt: store.sheetsConfig.lastSyncedAt,
      },
    });
  });

  app.post('/api/integrations/sheets/test', requireAdmin, async (req: Request, res: Response) => {
    const urlToTest =
      typeof req.body?.appsScriptUrl === 'string' && req.body.appsScriptUrl.trim()
        ? req.body.appsScriptUrl.trim()
        : store.sheetsConfig.appsScriptUrl;
    const check = validateAppsScriptUrl(urlToTest);
    if (!check.valid || !check.url) {
      res.status(400).json({ error: check.error || 'Apps Script URL is required.' });
      return;
    }
    try {
      const ping = await callAppsScriptGet(check.url, { action: 'ping' });
      if (!ping.ok) {
        res.status(502).json({ error: String(ping.error || 'Apps Script ping failed.') });
        return;
      }
      res.json({ ok: true, message: String(ping.message || 'Connected to Google Apps Script!'), timestamp: ping.timestamp });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Could not reach the Google Apps Script Web App URL.',
      });
    }
  });

  app.post('/api/integrations/sheets/sync', requireAdmin, async (_req: Request, res: Response) => {
    if (!store.sheetsConfig.appsScriptUrl) {
      res.status(400).json({ error: 'Save your Google Apps Script Web App URL first.' });
      return;
    }
    if (!store.sheetsConfig.adminSecret) {
      res.status(400).json({ error: 'Save your Apps Script ADMIN_SECRET token first.' });
      return;
    }
    try {
      const result = await callAppsScriptPost(store.sheetsConfig.appsScriptUrl, {
        action: 'syncAll',
        secret: store.sheetsConfig.adminSecret,
        data: {
          settings: store.settings,
          projects: store.projects,
          testimonials: store.testimonials,
          services: store.services,
          skills: store.skills,
          experience: store.experience,
          contacts: store.contacts,
        },
      });
      if (!result.ok) {
        res.status(400).json({ error: String(result.error || 'Sync rejected by Apps Script.') });
        return;
      }
      store.sheetsConfig.lastSyncedAt = new Date().toISOString();
      saveStore();
      res.json({ ok: true, syncedAt: store.sheetsConfig.lastSyncedAt });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to push data to Google Apps Script.',
      });
    }
  });

  app.post('/api/integrations/sheets/pull', requireAdmin, async (_req: Request, res: Response) => {
    if (!store.sheetsConfig.appsScriptUrl) {
      res.status(400).json({ error: 'Save your Google Apps Script Web App URL first.' });
      return;
    }
    try {
      const remote = await callAppsScriptGet(store.sheetsConfig.appsScriptUrl, { action: 'portfolio' });
      if (!remote.ok || !remote.data || typeof remote.data !== 'object') {
        res.status(400).json({ error: String(remote.error || 'Apps Script returned an invalid portfolio response.') });
        return;
      }
      mergeRemotePortfolioData(remote.data as Record<string, unknown>);

      if (store.sheetsConfig.adminSecret) {
        const contactsRes = await callAppsScriptPost(store.sheetsConfig.appsScriptUrl, {
          action: 'getContacts',
          secret: store.sheetsConfig.adminSecret,
        });
        if (contactsRes.ok && Array.isArray(contactsRes.contacts)) {
          store.contacts = contactsRes.contacts as ContactMessage[];
        }
      }

      store.sheetsConfig.lastSyncedAt = new Date().toISOString();
      saveStore();
      res.json({ ok: true, syncedAt: store.sheetsConfig.lastSyncedAt });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to pull data from Google Apps Script.',
      });
    }
  });

  // Unknown API routes return clean JSON 404
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // --- VITE / STATIC FRONTEND MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nadeem Portfolio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

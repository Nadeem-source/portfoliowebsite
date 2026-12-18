import type {
  AdminStats,
  AuthStatus,
  ContactMessage,
  ContactStatus,
  PortfolioData,
  Project,
  Service,
  SiteSettings,
  Skill,
  Testimonial,
} from '../shared/types';

// Keep admin session token strictly in memory (never in localStorage/sessionStorage)
let adminTokenInMemory: string | null = null;

export function setAdminToken(token: string | null): void {
  adminTokenInMemory = token;
}

export function getAdminToken(): string | null {
  return adminTokenInMemory;
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (adminTokenInMemory) {
    headers.set('Authorization', `Bearer ${adminTokenInMemory}`);
  }

  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let data: unknown = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text || 'Unexpected server response' };
  }

  if (!res.ok) {
    const errObj = data as { error?: string };
    throw new Error(errObj.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchPortfolio(): Promise<PortfolioData> {
  return requestJson<PortfolioData>('/api/portfolio');
}

export async function submitContactForm(payload: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  budget: string;
  message: string;
}): Promise<{ ok: boolean; contact: ContactMessage; sheetsSaved: boolean; warning?: string }> {
  return requestJson('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAuthStatus(): Promise<AuthStatus> {
  return requestJson<AuthStatus>('/api/auth/status');
}

export async function setupAdminPassword(password: string): Promise<{ token: string; authenticated: boolean }> {
  const res = await requestJson<{ token: string; authenticated: boolean }>('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  setAdminToken(res.token);
  return res;
}

export async function loginAdmin(password: string): Promise<{ token: string; authenticated: boolean }> {
  const res = await requestJson<{ token: string; authenticated: boolean }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  setAdminToken(res.token);
  return res;
}

export function logoutAdmin(): void {
  setAdminToken(null);
}

export async function fetchAdminStats(): Promise<AdminStats> {
  return requestJson<AdminStats>('/api/admin/stats');
}

export async function fetchContacts(): Promise<{ contacts: ContactMessage[] }> {
  return requestJson('/api/contacts');
}

export async function updateContactStatus(id: string, status: ContactStatus): Promise<{ contact: ContactMessage }> {
  return requestJson(`/api/contacts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteContact(id: string): Promise<{ ok: boolean }> {
  return requestJson(`/api/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function createProject(payload: Partial<Project>): Promise<{ project: Project; synced?: boolean; warning?: string }> {
  return requestJson('/api/projects', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateProject(id: string, payload: Partial<Project>): Promise<{ project: Project; synced?: boolean; warning?: string }> {
  return requestJson(`/api/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export async function deleteProject(id: string): Promise<{ ok: boolean }> {
  return requestJson(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function createTestimonial(payload: Partial<Testimonial>): Promise<{ testimonial: Testimonial }> {
  return requestJson('/api/testimonials', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateTestimonial(id: string, payload: Partial<Testimonial>): Promise<{ testimonial: Testimonial }> {
  return requestJson(`/api/testimonials/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export async function deleteTestimonial(id: string): Promise<{ ok: boolean }> {
  return requestJson(`/api/testimonials/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function createService(payload: Partial<Service>): Promise<{ service: Service }> {
  return requestJson('/api/services', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateService(id: string, payload: Partial<Service>): Promise<{ service: Service }> {
  return requestJson(`/api/services/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export async function deleteService(id: string): Promise<{ ok: boolean }> {
  return requestJson(`/api/services/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function createSkill(payload: Partial<Skill>): Promise<{ skill: Skill }> {
  return requestJson('/api/skills', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateSkill(id: string, payload: Partial<Skill>): Promise<{ skill: Skill }> {
  return requestJson(`/api/skills/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export async function deleteSkill(id: string): Promise<{ ok: boolean }> {
  return requestJson(`/api/skills/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function updateSettings(payload: Partial<SiteSettings>): Promise<{ settings: SiteSettings; synced?: boolean; warning?: string }> {
  return requestJson('/api/settings', { method: 'PUT', body: JSON.stringify(payload) });
}

export async function saveSheetsIntegration(payload: {
  enabled: boolean;
  appsScriptUrl: string;
  spreadsheetId: string;
  adminSecret?: string;
}): Promise<{ integration: PortfolioData['integration'] }> {
  return requestJson('/api/integrations/sheets', { method: 'PUT', body: JSON.stringify(payload) });
}

export async function testSheetsConnection(appsScriptUrl: string): Promise<{ ok: boolean; message: string; timestamp?: string }> {
  return requestJson('/api/integrations/sheets/test', {
    method: 'POST',
    body: JSON.stringify({ appsScriptUrl }),
  });
}

export async function syncAllToGoogleSheets(): Promise<{ ok: boolean; syncedAt: string }> {
  return requestJson('/api/integrations/sheets/sync', { method: 'POST' });
}

export async function pullAllFromGoogleSheets(): Promise<{ ok: boolean; syncedAt: string }> {
  return requestJson('/api/integrations/sheets/pull', { method: 'POST' });
}

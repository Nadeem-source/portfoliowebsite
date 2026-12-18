import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  CloudDownload,
  CloudUpload,
  Copy,
  Download,
  FileSpreadsheet,
  Loader2,
  PlugZap,
  Save,
} from 'lucide-react';
import {
  pullAllFromGoogleSheets,
  saveSheetsIntegration,
  syncAllToGoogleSheets,
  testSheetsConnection,
} from '../lib/api';
import { GOOGLE_APPS_SCRIPT_CODE, GOOGLE_SHEETS_SCHEMA } from '../shared/appsScriptTemplate';
import type { GoogleSheetsIntegrationPublic } from '../shared/types';

interface GoogleSheetsPanelProps {
  integration: GoogleSheetsIntegrationPublic;
  onRefresh: () => Promise<void>;
}

export function GoogleSheetsPanel({ integration, onRefresh }: GoogleSheetsPanelProps) {
  const [enabled, setEnabled] = useState(integration.enabled);
  const [appsScriptUrl, setAppsScriptUrl] = useState(integration.appsScriptUrl);
  const [spreadsheetId, setSpreadsheetId] = useState(integration.spreadsheetId);
  const [adminSecret, setAdminSecret] = useState('');

  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [pulling, setPulling] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSaving(true);
    try {
      await saveSheetsIntegration({
        enabled,
        appsScriptUrl: appsScriptUrl.trim(),
        spreadsheetId: spreadsheetId.trim(),
        adminSecret: adminSecret.trim() || undefined,
      });
      setAdminSecret('');
      await onRefresh();
      setNotice({ type: 'success', text: 'Google Sheets integration settings saved on the server.' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save integration settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setNotice(null);
    setTesting(true);
    try {
      const res = await testSheetsConnection(appsScriptUrl.trim());
      setNotice({ type: 'success', text: res.message || 'Connected to Google Apps Script!' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Connection test failed.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handlePush = async () => {
    setNotice(null);
    setPushing(true);
    try {
      const res = await syncAllToGoogleSheets();
      await onRefresh();
      setNotice({
        type: 'success',
        text: `All 7 tabs pushed to Google Sheets at ${new Date(res.syncedAt).toLocaleString()}.`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to push data to Google Sheets.',
      });
    } finally {
      setPushing(false);
    }
  };

  const handlePull = async () => {
    setNotice(null);
    setPulling(true);
    try {
      await pullAllFromGoogleSheets();
      await onRefresh();
      setNotice({ type: 'success', text: 'Pulled latest portfolio data and contacts from Google Sheets.' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to pull data from Google Sheets.',
      });
    } finally {
      setPulling(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setNotice({ type: 'error', text: 'Clipboard blocked. Use the Download Code.gs button instead.' });
    }
  };

  const handleDownloadCode = () => {
    const blob = new Blob([GOOGLE_APPS_SCRIPT_CODE], { type: 'text/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Code.gs';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-xl font-bold text-[#0C0B1D] dark:text-white">
          Google Sheets & Apps Script Database
        </h2>
        <p className="mt-1 text-sm text-[#343054] dark:text-slate-400">
          Connect your own private Google Sheet using a Google Apps Script Web App. Works directly inside Google AI Studio My Apps with no external hosting required.
        </p>
      </div>

      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            notice.type === 'success'
              ? 'border-emerald-700/25 bg-emerald-50 text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
              : 'border-red-700/25 bg-red-50 text-red-950 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#047857] dark:text-emerald-400" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700 dark:text-red-400" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Connection Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-[0_2px_12px_-8px_rgba(12,11,29,0.08)] dark:border-zinc-800 dark:bg-[#0F111A] dark:shadow-none"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD9E6] pb-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="h-5 w-5 text-[#2B2D8F] dark:text-blue-400" />
            <div>
              <h3 className="font-display text-base font-semibold text-[#0C0B1D] dark:text-white">
                Web App Configuration
              </h3>
              <p className="text-xs text-[#4A456B] dark:text-slate-400">
                {integration.lastSyncedAt
                  ? `Last synced: ${new Date(integration.lastSyncedAt).toLocaleString()}`
                  : 'Not yet synced — running on built-in server storage until connected'}
              </p>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#1E1B3A] dark:text-slate-300">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-[#CFC9DC] accent-[#2B2D8F] text-[#2B2D8F] focus:ring-[#2B2D8F] dark:border-zinc-700 dark:accent-blue-600"
            />
            <span>Enable Live Sync</span>
          </label>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label
              htmlFor="gas-url"
              className="block text-xs font-semibold text-[#1E1B3A] dark:text-slate-300"
            >
              Deployed Google Apps Script Web App URL
            </label>
            <input
              id="gas-url"
              type="url"
              value={appsScriptUrl}
              onChange={(e) => setAppsScriptUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
              className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 font-mono text-xs text-[#0C0B1D] placeholder:text-[#6D678A] focus:border-[#2B2D8F] focus:outline-none focus:ring-2 focus:ring-[#2B2D8F]/20 dark:border-zinc-700 dark:bg-[#090B11] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500"
            />
            <p className="mt-1 text-[11px] text-[#4A456B] dark:text-slate-400">
              Only verified https://script.google.com/macros/... URLs are accepted.
            </p>
          </div>

          <div>
            <label
              htmlFor="gas-sheet-id"
              className="block text-xs font-semibold text-[#1E1B3A] dark:text-slate-300"
            >
              Google Sheet ID (optional reference)
            </label>
            <input
              id="gas-sheet-id"
              type="text"
              value={spreadsheetId}
              onChange={(e) => setSpreadsheetId(e.target.value)}
              placeholder="Paste the ID from your Google Sheet URL"
              className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 font-mono text-xs text-[#0C0B1D] placeholder:text-[#6D678A] focus:border-[#2B2D8F] focus:outline-none focus:ring-2 focus:ring-[#2B2D8F]/20 dark:border-zinc-700 dark:bg-[#090B11] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="gas-secret"
              className="block text-xs font-semibold text-[#1E1B3A] dark:text-slate-300"
            >
              Apps Script ADMIN_SECRET {integration.hasAdminSecret ? '(Saved — enter to rotate)' : ''}
            </label>
            <input
              id="gas-secret"
              type="password"
              value={adminSecret}
              onChange={(e) => setAdminSecret(e.target.value)}
              placeholder={integration.hasAdminSecret ? '••••••••••••' : 'Matches Script Property ADMIN_SECRET'}
              className="mt-1.5 w-full rounded-xl border border-[#CFC9DC] bg-white px-3.5 py-2.5 font-mono text-xs text-[#0C0B1D] placeholder:text-[#6D678A] focus:border-[#2B2D8F] focus:outline-none focus:ring-2 focus:ring-[#2B2D8F]/20 dark:border-zinc-700 dark:bg-[#090B11] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500"
            />
            <p className="mt-1 text-[11px] text-[#4A456B] dark:text-slate-400">
              Stored securely on the server only; never exposed to visitors.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-4 py-2 text-xs font-semibold text-white hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 disabled:opacity-60 transition-all"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save Settings</span>
          </button>

          <button
            type="button"
            disabled={testing || !appsScriptUrl.trim()}
            onClick={handleTest}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9C3D8] px-3.5 py-2 text-xs font-semibold text-[#1E1B3A] hover:bg-[#F3F1F8] disabled:opacity-50 dark:border-zinc-700 dark:text-slate-200 dark:hover:bg-zinc-800 transition-colors"
          >
            {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PlugZap className="h-3.5 w-3.5" />}
            <span>Test Connection</span>
          </button>

          <button
            type="button"
            disabled={pushing || !integration.appsScriptUrl}
            onClick={handlePush}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9C3D8] px-3.5 py-2 text-xs font-semibold text-[#1E1B3A] hover:bg-[#F3F1F8] disabled:opacity-50 dark:border-zinc-700 dark:text-slate-200 dark:hover:bg-zinc-800 transition-colors"
          >
            {pushing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CloudUpload className="h-3.5 w-3.5" />}
            <span>Push All to Sheets</span>
          </button>

          <button
            type="button"
            disabled={pulling || !integration.appsScriptUrl}
            onClick={handlePull}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9C3D8] px-3.5 py-2 text-xs font-semibold text-[#1E1B3A] hover:bg-[#F3F1F8] disabled:opacity-50 dark:border-zinc-700 dark:text-slate-200 dark:hover:bg-zinc-800 transition-colors"
          >
            {pulling ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CloudDownload className="h-3.5 w-3.5" />}
            <span>Pull From Sheets</span>
          </button>
        </div>
      </form>

      {/* Step-by-Step Guide */}
      <div className="rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-[0_2px_12px_-8px_rgba(12,11,29,0.08)] dark:border-zinc-800 dark:bg-[#0F111A] dark:shadow-none">
        <h3 className="font-display text-base font-semibold text-[#0C0B1D] dark:text-white">
          Step-by-Step Setup Instructions
        </h3>
        <ol className="mt-4 space-y-2.5 text-sm text-[#1E1B3A] dark:text-slate-300 list-decimal list-inside">
          <li>Create a new blank Google Sheet in your Google Drive (you can visit sheets.new).</li>
          <li>In the sheet menu, open <strong>Extensions → Apps Script</strong> and remove the default empty function.</li>
          <li>Copy the complete <code className="font-mono text-xs text-[#2B2D8F] dark:text-blue-400">Code.gs</code> script below, paste it into the editor, and click Save.</li>
          <li>Open <strong>Project Settings → Script Properties</strong> in Apps Script and add a property named <code className="font-mono text-xs text-[#2B2D8F] dark:text-blue-400">ADMIN_SECRET</code> with a strong random passphrase.</li>
          <li>From the Apps Script toolbar, select the <strong>setupSheets</strong> function and click <strong>Run</strong> once (approve permissions) to auto-create all 7 tabs with frozen headers.</li>
          <li>Click <strong>Deploy → New deployment</strong>, choose <strong>Web app</strong>, set <em>Execute as</em> to <strong>Me</strong>, and <em>Who has access</em> to <strong>Anyone</strong>.</li>
          <li>Copy the generated Web App URL (<code className="font-mono text-xs text-[#2B2D8F] dark:text-blue-400">.../exec</code>), paste it above with the same <code className="font-mono text-xs text-[#2B2D8F] dark:text-blue-400">ADMIN_SECRET</code>, toggle <strong>Enable Live Sync</strong>, click <strong>Save Settings</strong>, then click <strong>Push All to Sheets</strong> to seed your live spreadsheet.</li>
        </ol>
      </div>

      {/* 7-Sheet Database Schema */}
      <div className="rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-[0_2px_12px_-8px_rgba(12,11,29,0.08)] dark:border-zinc-800 dark:bg-[#0F111A] dark:shadow-none">
        <h3 className="font-display text-base font-semibold text-[#0C0B1D] dark:text-white">
          Required 7-Sheet Database Schema
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#DDD9E6] text-[#4A456B] dark:border-zinc-800 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-semibold">Sheet Tab</th>
                <th className="py-2.5 pr-4 font-semibold">Purpose</th>
                <th className="py-2.5 font-semibold">Columns</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE9F3] dark:divide-zinc-800/80">
              {GOOGLE_SHEETS_SCHEMA.map((s) => (
                <tr key={s.sheetName}>
                  <td className="py-3 pr-4 font-mono font-semibold text-[#2B2D8F] dark:text-blue-400 whitespace-nowrap">
                    {s.sheetName}
                  </td>
                  <td className="py-3 pr-4 text-[#1E1B3A] dark:text-slate-300">{s.purpose}</td>
                  <td className="py-3 font-mono text-[11px] text-[#4A456B] dark:text-slate-400">
                    {s.columns.join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Copyable Code.gs */}
      <div className="rounded-2xl border border-[#DDD9E6] bg-white overflow-hidden shadow-[0_2px_12px_-8px_rgba(12,11,29,0.08)] dark:border-zinc-800 dark:bg-[#0F111A] dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD9E6] px-6 py-4 dark:border-zinc-800">
          <div>
            <h3 className="font-display text-base font-semibold text-[#0C0B1D] dark:text-white">
              Complete Apps Script Backend (Code.gs)
            </h3>
            <p className="text-xs text-[#4A456B] dark:text-slate-400">
              Includes GET portfolio fetch, POST contact submission with duplicate lock, and secret-authenticated CRUD sync.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9C3D8] px-3 py-1.5 text-xs font-semibold text-[#1E1B3A] hover:bg-[#F3F1F8] dark:border-zinc-700 dark:text-slate-200 dark:hover:bg-zinc-800 transition-colors"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#047857] dark:text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadCode}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#13184A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E256E] dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Code.gs</span>
            </button>
          </div>
        </div>
        <pre className="max-h-[420px] overflow-auto bg-[#090B11] p-5 font-mono text-[11px] leading-relaxed text-slate-200">
          <code>{GOOGLE_APPS_SCRIPT_CODE}</code>
        </pre>
      </div>
    </div>
  );
}

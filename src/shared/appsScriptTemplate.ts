export interface SheetSchemaSpec {
  sheetName: string;
  purpose: string;
  columns: string[];
}

export const GOOGLE_SHEETS_SCHEMA: SheetSchemaSpec[] = [
  {
    sheetName: 'Contacts',
    purpose: 'Stores validated contact inquiries with duplicate protection and review status.',
    columns: ['id', 'fullName', 'email', 'phone', 'subject', 'budget', 'message', 'status', 'createdAt'],
  },
  {
    sheetName: 'Projects',
    purpose: 'Portfolio projects rendered in the Projects gallery and managed via Admin.',
    columns: [
      'id',
      'title',
      'category',
      'secondaryCategory',
      'description',
      'challenge',
      'solution',
      'impactMetric',
      'techStack',
      'imageUrl',
      'previewTemplate',
      'demoUrl',
      'featured',
      'createdAt',
    ],
  },
  {
    sheetName: 'Testimonials',
    purpose: 'Client reviews displayed in the Testimonial slider.',
    columns: ['id', 'name', 'designation', 'company', 'rating', 'review', 'avatarUrl', 'projectType'],
  },
  {
    sheetName: 'Services',
    purpose: 'Service offerings with deliverables and delivery timelines.',
    columns: ['id', 'number', 'title', 'icon', 'description', 'deliverables', 'timeline'],
  },
  {
    sheetName: 'Skills',
    purpose: 'Technical skills with category grouping and proficiency scores.',
    columns: ['id', 'name', 'category', 'proficiency', 'yearsLabel'],
  },
  {
    sheetName: 'Experience',
    purpose: 'Experience, internships, education, certifications, and technical achievements.',
    columns: ['id', 'type', 'title', 'organization', 'period', 'location', 'summary', 'highlights'],
  },
  {
    sheetName: 'Settings',
    purpose: 'Key-value store for site copy, social links, metrics, and contact details.',
    columns: ['key', 'value'],
  },
];

export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * Nadeem Portfolio — Google Apps Script Backend API (Code.gs)
 *
 * SETUP INSTRUCTIONS:
 * 1. Create a new Google Sheet (https://sheets.new).
 * 2. Open Extensions -> Apps Script, delete the starter function, and paste this entire file.
 * 3. In Apps Script Project Settings -> Script Properties, add:
 *      Key:   ADMIN_SECRET
 *      Value: <your-strong-random-secret-token>
 * 4. Run the setupSheets() function once from the editor toolbar to create all 7 required tabs.
 * 5. Click Deploy -> New deployment -> Select type: Web app
 *      Execute as: Me
 *      Who has access: Anyone
 * 6. Copy the deployed Web App URL (https://script.google.com/macros/s/.../exec)
 *    and paste it + your ADMIN_SECRET into your Portfolio Admin -> Google Sheets Setup panel.
 */

const SHEET_SCHEMAS = {
  Contacts: ['id', 'fullName', 'email', 'phone', 'subject', 'budget', 'message', 'status', 'createdAt'],
  Projects: ['id', 'title', 'category', 'secondaryCategory', 'description', 'challenge', 'solution', 'impactMetric', 'techStack', 'imageUrl', 'previewTemplate', 'demoUrl', 'featured', 'createdAt'],
  Testimonials: ['id', 'name', 'designation', 'company', 'rating', 'review', 'avatarUrl', 'projectType'],
  Services: ['id', 'number', 'title', 'icon', 'description', 'deliverables', 'timeline'],
  Skills: ['id', 'name', 'category', 'proficiency', 'yearsLabel'],
  Experience: ['id', 'type', 'title', 'organization', 'period', 'location', 'summary', 'highlights'],
  Settings: ['key', 'value']
};

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEET_SCHEMAS).forEach(function (name) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    const headers = SHEET_SCHEMAS[name];
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  });
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function isAuthorized(secret) {
  const expected = PropertiesService.getScriptProperties().getProperty('ADMIN_SECRET') || '';
  if (!expected || !secret || typeof secret !== 'string') return false;
  if (expected.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ secret.charCodeAt(i);
  }
  return diff === 0;
}

function readSheetObjects(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = [];
  for (let i = 1; i < data.length; i++) {
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      let val = data[i][j];
      const key = headers[j];
      if ((key === 'techStack' || key === 'deliverables' || key === 'highlights') && typeof val === 'string') {
        try { val = val ? JSON.parse(val) : []; } catch (err) { val = val ? val.split('|').map(function(s){return s.trim();}) : []; }
      }
      if (key === 'featured') {
        val = val === true || val === 'true' || val === 'TRUE';
      }
      if (key === 'proficiency' || key === 'rating') {
        val = Number(val) || 0;
      }
      obj[key] = val;
    }
    rows.push(obj);
  }
  return rows;
}

function writeSheetObjects(sheetName, items) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  const headers = SHEET_SCHEMAS[sheetName];
  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  if (!items || items.length === 0) return;

  const matrix = items.map(function (item) {
    return headers.map(function (h) {
      const val = item[h];
      if (Array.isArray(val)) return JSON.stringify(val);
      if (typeof val === 'boolean') return val;
      return val !== undefined && val !== null ? String(val) : '';
    });
  });
  sheet.getRange(2, 1, matrix.length, headers.length).setValues(matrix);
}

function readSettingsObject() {
  const rows = readSheetObjects('Settings');
  const result = {};
  rows.forEach(function (r) {
    if (r.key) result[r.key] = r.value;
  });
  return result;
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const action = params.action || 'portfolio';

    if (action === 'ping') {
      return jsonResponse({ ok: true, message: 'Google Apps Script API connected', timestamp: new Date().toISOString() });
    }

    return jsonResponse({
      ok: true,
      data: {
        settings: readSettingsObject(),
        projects: readSheetObjects('Projects'),
        testimonials: readSheetObjects('Testimonials'),
        services: readSheetObjects('Services'),
        skills: readSheetObjects('Skills'),
        experience: readSheetObjects('Experience')
      }
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = body.action || '';

    // Public contact submission with duplicate protection
    if (action === 'submitContact') {
      const c = body.contact || {};
      if (!c.fullName || !c.email || !c.subject || !c.message) {
        return jsonResponse({ ok: false, error: 'Missing required contact fields.' });
      }
      const existing = readSheetObjects('Contacts');
      const now = Date.now();
      const duplicate = existing.some(function (row) {
        const ageMs = now - new Date(row.createdAt).getTime();
        return (
          String(row.email).toLowerCase() === String(c.email).trim().toLowerCase() &&
          String(row.message).trim() === String(c.message).trim() &&
          ageMs < 15 * 60 * 1000
        );
      });
      if (duplicate) {
        return jsonResponse({ ok: false, error: 'Duplicate submission detected. Your message was already received.' });
      }

      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = ss.getSheetByName('Contacts') || ss.insertSheet('Contacts');
      if (sheet.getLastRow() === 0) setupSheets();

      const newRecord = {
        id: c.id || ('msg-' + now),
        fullName: String(c.fullName).trim(),
        email: String(c.email).trim(),
        phone: String(c.phone || '').trim(),
        subject: String(c.subject).trim(),
        budget: String(c.budget || 'Not specified').trim(),
        message: String(c.message).trim(),
        status: 'New',
        createdAt: c.createdAt || new Date().toISOString()
      };
      const rowValues = SHEET_SCHEMAS.Contacts.map(function (col) { return newRecord[col]; });
      sheet.appendRow(rowValues);
      return jsonResponse({ ok: true, contact: newRecord });
    }

    // All admin reads/mutations require valid ADMIN_SECRET in POST body
    if (!isAuthorized(body.secret)) {
      return jsonResponse({ ok: false, error: 'Unauthorized admin request' });
    }

    if (action === 'getContacts') {
      return jsonResponse({ ok: true, contacts: readSheetObjects('Contacts') });
    }

    if (action === 'syncAll') {
      const payload = body.data || {};
      if (payload.projects) writeSheetObjects('Projects', payload.projects);
      if (payload.testimonials) writeSheetObjects('Testimonials', payload.testimonials);
      if (payload.services) writeSheetObjects('Services', payload.services);
      if (payload.skills) writeSheetObjects('Skills', payload.skills);
      if (payload.experience) writeSheetObjects('Experience', payload.experience);
      if (payload.contacts) writeSheetObjects('Contacts', payload.contacts);
      if (payload.settings) {
        const settingsRows = Object.keys(payload.settings).map(function (k) {
          return { key: k, value: payload.settings[k] };
        });
        writeSheetObjects('Settings', settingsRows);
      }
      return jsonResponse({ ok: true, syncedAt: new Date().toISOString() });
    }

    if (action === 'replaceCollection') {
      const sheetName = body.sheetName;
      if (!SHEET_SCHEMAS[sheetName]) {
        return jsonResponse({ ok: false, error: 'Invalid sheetName' });
      }
      if (sheetName === 'Settings') {
        const settingsRows = Object.keys(body.settings || {}).map(function (k) {
          return { key: k, value: body.settings[k] };
        });
        writeSheetObjects('Settings', settingsRows);
      } else {
        writeSheetObjects(sheetName, body.items || []);
      }
      return jsonResponse({ ok: true, updatedAt: new Date().toISOString() });
    }

    return jsonResponse({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}
`;

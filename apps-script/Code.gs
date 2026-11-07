/**
 * Google Apps Script — lead webhook for dubairesidentialproperties.com
 *
 * Setup (5 minutes):
 * 1. Create a Google Sheet named "DRP Leads". Extensions → Apps Script. Paste this file.
 * 2. Project Settings → Script properties → add:
 *      SHARED_TOKEN  = a long random string (same value as APPS_SCRIPT_TOKEN in Cloudflare)
 *      ALERT_EMAILS  = comma-separated team emails for instant alerts
 * 3. Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone.
 * 4. Copy the web app URL into Cloudflare Pages env var APPS_SCRIPT_URL.
 * Re-deploy (Manage deployments → Edit → New version) after any code change.
 */

const HEADERS = [
  "receivedAt", "type", "name", "phone", "whatsapp", "email", "budget", "timeline",
  "preferredAreas", "consent", "projectName", "projectSlug", "pageUrl",
  "utm_source", "utm_medium", "utm_campaign", "referrer", "landing", "country", "timestamp",
];

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const body = JSON.parse(e.postData.contents);
    if (!body.token || body.token !== props.getProperty("SHARED_TOKEN")) {
      return out_({ ok: false, error: "unauthorised" });
    }
    const lead = body.lead || {};
    const sheetName = lead.type === "alert" ? "Launch Alerts" : "Leads";
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }
    // Prefix with ' so Sheets doesn't treat +971… as a formula
    sheet.appendRow(HEADERS.map(function (h) {
      const v = lead[h] == null ? "" : String(lead[h]);
      return /^[=+\-@]/.test(v) ? "'" + v : v;
    }));

    const to = props.getProperty("ALERT_EMAILS");
    if (to) {
      const subject = "New lead: " + (lead.projectName || "General enquiry") + " — " + lead.name + " (" + lead.budget + ")";
      const wa = "https://wa.me/" + String(lead.phone || "").replace(/\D/g, "");
      const html =
        "<h2>" + esc_(subject) + "</h2><table cellpadding='6'>" +
        HEADERS.map(function (h) { return "<tr><td><b>" + h + "</b></td><td>" + esc_(lead[h]) + "</td></tr>"; }).join("") +
        "</table><p><a href='" + wa + "'>Reply on WhatsApp</a> · <a href='" + ss.getUrl() + "'>Open sheet</a></p>";
      MailApp.sendEmail({ to: to, subject: subject, htmlBody: html, replyTo: lead.email || undefined });
    }
    return out_({ ok: true });
  } catch (err) {
    console.error(err);
    return out_({ ok: false, error: String(err) });
  }
}

function doGet() { return out_({ ok: true, service: "drp-leads" }); }

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function esc_(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

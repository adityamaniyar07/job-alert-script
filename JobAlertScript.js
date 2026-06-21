// ============================================================
// JOB ALERT SYSTEM — Google Apps Script (Batch Version)
// Monitors top product company career pages for PM/BA roles
// Sends email alerts when new jobs are found
// Fixes: Exceeded maximum execution time error
// Author: Built for Aditya Maniyar
// ============================================================

// ── CONFIGURATION — EDIT THIS SECTION ──────────────────────

const CONFIG = {
  alertEmail: "Enter-your-email-here",

  // How many companies to check per run (keep at 5 to stay under 6 min limit)
  batchSize: 5,

  // Timeout per URL fetch in milliseconds
  fetchTimeout: 10000,

  keywords: [
    "product manager",
    "business analyst",
    "senior pm",
    "associate product manager",
    "product owner",
    "growth product",
  ],

  companies: [
    // ── FINTECH ──
    { name: "Razorpay",       url: "https://razorpay.com/jobs/" },
    { name: "PhonePe",        url: "https://phonepe.com/en/careers.html" },
    { name: "CRED",           url: "https://careers.cred.club/" },
    { name: "EnKash",         url: "https://enkash.com/careers/" },
    { name: "BharatPe",       url: "https://bharatpe.com/careers" },
    { name: "Groww",          url: "https://groww.in/careers" },
    { name: "Zerodha",        url: "https://zerodha.com/careers" },
    { name: "Juspay",         url: "https://juspay.in/careers" },
    { name: "Cashfree",       url: "https://www.cashfree.com/careers/" },
    { name: "Paytm",          url: "https://paytm.com/about-us/careers" },

    // ── FOOD & QUICK COMMERCE ──
    { name: "Zomato",         url: "https://www.zomato.com/careers" },
    { name: "Swiggy",         url: "https://careers.swiggy.com/" },
    { name: "Zepto",          url: "https://www.zepto.team/careers" },
    { name: "BigBasket",      url: "https://careers.bigbasket.com/" },

    // ── B2B SAAS ──
    { name: "Freshworks",     url: "https://careers.freshworks.com/jobs" },
    { name: "Chargebee",      url: "https://www.chargebee.com/careers/" },
    { name: "Postman",        url: "https://www.postman.com/company/careers/" },
    { name: "Darwinbox",      url: "https://darwinbox.com/careers" },
    { name: "Clevertap",      url: "https://clevertap.com/careers/" },
    { name: "MoEngage",       url: "https://www.moengage.com/careers/" },
    { name: "WebEngage",      url: "https://webengage.com/careers/" },
    { name: "Browserstack",   url: "https://www.browserstack.com/careers" },
    { name: "Exotel",         url: "https://exotel.com/careers/" },
    { name: "Zoho",           url: "https://careers.zohocorp.com/" },
    { name: "Leadsquared",    url: "https://www.leadsquared.com/careers/" },

    // ── E-COMMERCE ──
    { name: "Meesho",         url: "https://meesho.io/jobs" },
    { name: "Nykaa",          url: "https://www.nykaa.com/careers" },
    { name: "Myntra",         url: "https://www.myntra.com/careers" },
    { name: "Urban Company",  url: "https://urbancompany.com/careers" },
    { name: "Lenskart",       url: "https://lenskart.com/careers" },
    { name: "Cars24",         url: "https://cars24.com/careers/" },

    // ── MOBILITY ──
    { name: "Rapido",         url: "https://rapido.bike/careers" },
    { name: "Ola",            url: "https://ola.careers/" },

    // ── TRAVEL ──
    { name: "MakeMyTrip",     url: "https://careers.makemytrip.com/" },
    { name: "ixigo",          url: "https://www.ixigo.com/careers" },
    { name: "Cleartrip",      url: "https://careers.cleartrip.com/" },

    // ── HEALTHTECH ──
    { name: "Practo",         url: "https://practo.com/careers" },
    { name: "Innovaccer",     url: "https://innovaccer.com/careers/" },
    { name: "Cult.fit",       url: "https://cult.fit/careers" },
    { name: "1mg",            url: "https://www.1mg.com/careers" },

    // ── EDTECH ──
    { name: "PhysicsWallah",  url: "https://careers.pw.live/" },
    { name: "Unacademy",      url: "https://unacademy.com/careers" },
    { name: "Scaler",         url: "https://scaler.com/careers/" },
    { name: "Classplus",      url: "https://classplus.co/careers" },

    // ── CONSUMER & SOCIAL ──
    { name: "ShareChat",      url: "https://sharechat.com/careers" },
    { name: "Truecaller",     url: "https://truecaller.com/careers" },
    { name: "InMobi",         url: "https://inmobi.com/company/careers/" },
    { name: "Khatabook",      url: "https://khatabook.com/careers/" },
  ],
};

// ── MAIN FUNCTION — processes one batch per run ─────────────
// Runs every hour via trigger. Each run processes batchSize companies.
// Rotates through all companies over multiple runs.

function checkJobAlerts() {
  const sheet = getOrCreateSheet();
  const seenJobs = getSeenJobs(sheet);
  const newJobs = [];

  const total = CONFIG.companies.length;
  const batchIndex = getCurrentBatchIndex();
  const start = (batchIndex * CONFIG.batchSize) % total;
  const end = Math.min(start + CONFIG.batchSize, total);
  const batch = CONFIG.companies.slice(start, end);

  Logger.log(`Processing batch ${batchIndex + 1}: companies ${start + 1}–${end} of ${total}`);

  batch.forEach((company) => {
    try {
      const response = UrlFetchApp.fetch(company.url, {
        muteHttpExceptions: true,
        followRedirects: true,
        timeoutSeconds: CONFIG.fetchTimeout / 1000,
      });

      if (response.getResponseCode() !== 200) {
        Logger.log(`${company.name}: HTTP ${response.getResponseCode()}, skipping`);
        return;
      }

      const html = response.getContentText().toLowerCase();
      const matches = findKeywordMatches(html, company.name, company.url);

      matches.forEach((job) => {
        const jobKey = `${company.name}|${job.keyword}`;
        if (!seenJobs.has(jobKey)) {
          newJobs.push(job);
          markJobSeen(sheet, jobKey);
          seenJobs.add(jobKey); // update in-memory to avoid dupes in same run
        }
      });

      Logger.log(`${company.name}: OK (${matches.length} matches)`);
    } catch (e) {
      Logger.log(`${company.name}: Error — ${e.message}`);
    }
  });

  // Advance batch index for next run
  saveBatchIndex(batchIndex + 1);

  if (newJobs.length > 0) {
    sendAlertEmail(newJobs);
    Logger.log(`Alert sent for ${newJobs.length} new job(s).`);
  } else {
    Logger.log("No new jobs found this batch.");
  }
}

// ── BATCH INDEX HELPERS ─────────────────────────────────────
// Stored in script properties so it persists between runs

function getCurrentBatchIndex() {
  const props = PropertiesService.getScriptProperties();
  const idx = parseInt(props.getProperty("batchIndex") || "0", 10);
  const total = CONFIG.companies.length;
  const maxBatches = Math.ceil(total / CONFIG.batchSize);
  return idx % maxBatches;
}

function saveBatchIndex(idx) {
  PropertiesService.getScriptProperties().setProperty("batchIndex", String(idx));
}

// ── KEYWORD MATCHING ────────────────────────────────────────

function findKeywordMatches(html, companyName, url) {
  const found = [];
  CONFIG.keywords.forEach((keyword) => {
    if (html.includes(keyword.toLowerCase())) {
      found.push({
        company: companyName,
        keyword: keyword,
        url: url,
        foundAt: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      });
    }
  });
  return found;
}

// ── EMAIL ALERT ─────────────────────────────────────────────

function sendAlertEmail(jobs) {
  const subject = `🚀 Job Alert: ${jobs.length} new PM/BA opening(s) found!`;

  let body = `Hi Aditya,\n\nNew product roles were detected on the following career pages:\n\n`;

  jobs.forEach((job) => {
    body += `──────────────────────\n`;
    body += `🏢 Company:  ${job.company}\n`;
    body += `🔍 Matched:  "${job.keyword}"\n`;
    body += `🔗 Link:     ${job.url}\n`;
    body += `🕐 Found at: ${job.foundAt}\n\n`;
  });

  body += `──────────────────────\n`;
  body += `Visit each link above to view the full job listing.\n\n`;
  body += `Good luck!\n— Your Job Alert System`;

  GmailApp.sendEmail(CONFIG.alertEmail, subject, body);
}

// ── SHEET HELPERS ───────────────────────────────────────────

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("SeenJobs");
  if (!sheet) {
    sheet = ss.insertSheet("SeenJobs");
    sheet.appendRow(["Job Key", "Date Seen"]);
  }
  return sheet;
}

function getSeenJobs(sheet) {
  const data = sheet.getDataRange().getValues();
  const seen = new Set();
  data.slice(1).forEach((row) => seen.add(row[0]));
  return seen;
}

function markJobSeen(sheet, jobKey) {
  sheet.appendRow([
    jobKey,
    new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
  ]);
}

// ── SETUP — run this ONCE after pasting the script ──────────

function setupTrigger() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));

  // Runs every hour — processes batchSize companies per run
  ScriptApp.newTrigger("checkJobAlerts")
    .timeBased()
    .everyHours(1)
    .create();

  // Reset batch index
  PropertiesService.getScriptProperties().setProperty("batchIndex", "0");

  Logger.log("Trigger set. Will process " + CONFIG.batchSize + " companies per hour.");
}

// ── TEST — sends a sample alert email ───────────────────────

function testAlert() {
  sendAlertEmail([
    {
      company: "Razorpay",
      keyword: "product manager",
      url: "https://razorpay.com/jobs/",
      foundAt: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    },
  ]);
  Logger.log("Test email sent to " + CONFIG.alertEmail);
}

// ── RESET — clears seen jobs log (use if you want a fresh start) ─

function resetSeenJobs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("SeenJobs");
  if (sheet) {
    sheet.clearContents();
    sheet.appendRow(["Job Key", "Date Seen"]);
    Logger.log("SeenJobs sheet cleared.");
  }
  PropertiesService.getScriptProperties().setProperty("batchIndex", "0");
  Logger.log("Batch index reset to 0.");
}

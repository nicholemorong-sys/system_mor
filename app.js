"use strict";

/* ISKOLAR MARSU prototype. Persistent app data is stored in browser localStorage. */

(() => {
  const LOGO_SRC = "marsu_logo.png";
  const SESSION_KEY = "iskolar.session";
  const APPLICATIONS_KEY = "iskolar.applications";
  const SCHOLARSHIPS_KEY = "iskolar.scholarships";
  const ANNOUNCEMENTS_KEY = "iskolar.announcements";
  const PROFILE_KEY = "iskolar.profile";
  const PAYOUTS_KEY = "iskolar.payouts";
  const STUDENTS_KEY = "iskolar.students";
  const REJECTION_SEEN_KEY = "iskolar.rejectionSeen";
  const page = document.body.dataset.page;
  const expectedRole = document.body.dataset.role;
  let applicationSnapshot = "";

  const defaultScholarships = [
    { id: "tdp", name: "Tulong Dunong Program (TDP)", sponsor: "CHED", category: "Government", deadline: "2026-12-15", amount: "Based on current CHED guidelines", description: "Financial assistance for qualified students enrolled in a recognized higher education institution.", requirements: ["Certificate of Registration", "Certificate of Indigency or latest ITR", "Latest Grades", "Valid Student ID", "Event photos (if applicable)"] },
    { id: "tes", name: "Tertiary Education Subsidy (TES)", sponsor: "UniFAST", category: "Government", deadline: "2026-12-20", amount: "Subject to program guidelines", description: "A government grant for eligible students, subject to current UniFAST qualifications and available funding.", requirements: ["Certificate of Registration", "Proof of household income", "Latest Grades", "Valid Student ID"] },
    { id: "provincial", name: "Provincial Government Scholarship", sponsor: "Province of Marinduque", category: "Provincial", deadline: "2027-01-10", amount: "See provincial announcement", description: "Scholarship support for qualified Marinduque residents pursuing higher education.", requirements: ["Proof of residency", "Certificate of Registration", "Latest Grades", "Barangay Certificate"] },
    { id: "lgu", name: "LGU Scholarship Assistance", sponsor: "Local Government Unit", category: "LGU", deadline: "2027-01-18", amount: "Varies by LGU", description: "Local scholarship opportunities for eligible students. Confirm specific terms with your LGU.", requirements: ["Proof of residency", "Certificate of Registration", "Latest Grades", "Valid ID", "Event photos (if applicable)"] },
    { id: "marsu", name: "MarSU Student Assistance", sponsor: "MarSU", category: "University", deadline: "2027-02-05", amount: "Based on eligibility and availability", description: "University-recognized student assistance. The scholarship office will announce applicable eligibility criteria.", requirements: ["Certificate of Registration", "Latest Grades", "Student ID", "Completed application form"] }
  ];

  const defaultApplications = [
    { id: "APP-2026-1042", studentId: "2023-00124", student: "Mikaela S. Reyes", course: "BS Information Technology", email: "mikaela.reyes@student.marsu.edu.ph", phone: "09171234567", scholarship: "Tulong Dunong Program (TDP)", status: "Pending", rejectionReason: "", submitted: "2026-11-06", submittedAt: "2026-11-06T08:00:00.000Z", notes: "Submitted complete requirements.", documents: ["Certificate of Registration.pdf", "Grades.pdf"] },
    { id: "APP-2026-1039", studentId: "2022-00418", student: "Joshua L. Mendoza", course: "BS Education", email: "joshua.mendoza@student.marsu.edu.ph", phone: "09181234567", scholarship: "Provincial Government Scholarship", status: "Approved", rejectionReason: "", submitted: "2026-11-04", submittedAt: "2026-11-04T08:00:00.000Z", notes: "", documents: ["Certificate of Registration.pdf", "Barangay Certificate.jpg"] },
    { id: "APP-2026-1035", studentId: "2024-00275", student: "Andrea P. Santos", course: "BS Agriculture", email: "andrea.santos@student.marsu.edu.ph", phone: "09191234567", scholarship: "Tertiary Education Subsidy (TES)", status: "Pending", rejectionReason: "", submitted: "2026-11-02", submittedAt: "2026-11-02T08:00:00.000Z", notes: "Awaiting verification of income documents.", documents: ["Certificate of Registration.pdf", "Income Affidavit.pdf"] },
    { id: "APP-2026-1028", studentId: "2023-00087", student: "Paolo R. Dela Cruz", course: "BS Fisheries", email: "paolo.delacruz@student.marsu.edu.ph", phone: "09201234567", scholarship: "LGU Scholarship Assistance", status: "Rejected", rejectionReason: "Incomplete residency proof and unclear uploaded photo. Please resubmit complete and readable requirements.", submitted: "2026-10-28", submittedAt: "2026-10-28T08:00:00.000Z", notes: "", documents: ["Certificate of Registration.pdf"] },
    { id: "APP-2026-1016", studentId: "2021-00316", student: "Camille T. Garcia", course: "BS Hospitality Management", email: "camille.garcia@student.marsu.edu.ph", phone: "09211234567", scholarship: "MarSU Student Assistance", status: "Approved", rejectionReason: "", submitted: "2026-10-21", submittedAt: "2026-10-21T08:00:00.000Z", notes: "", documents: ["Certificate of Registration.pdf", "Grades.pdf"] }
  ];

  const defaultAnnouncements = [
    { title: "Scholarship application period is open", date: "November 10, 2026", body: "Applications for selected government, provincial, LGU, and MarSU-recognized scholarships are now being accepted. Review each program's requirements and deadline before applying." },
    { title: "Keep your student profile up to date", date: "November 7, 2026", body: "Please verify your 11-digit contact number, Student ID, and academic details before submitting an application. Incomplete information may delay review." },
    { title: "Document and event photo reminders", date: "November 3, 2026", body: "Upload clear, readable scans of required documents and event photos when requested. Use PDF, JPG, or PNG files and complete the application checklist before submitting." }
  ];

  const defaultPayouts = [
    { id: "payout-1", program: "Tulong Dunong Program (TDP)", date: "2026-12-12", venue: "MarSU Main Campus, Boac", details: "Bring your student ID and original supporting documents for verification.", status: "Scheduled" },
    { id: "payout-2", program: "Provincial Government Scholarship", date: "2026-12-19", venue: "Provincial Capitol, Boac", details: "Release details are subject to confirmation by the Provincial Scholarship Office.", status: "Scheduled" },
    { id: "payout-3", program: "MarSU Student Assistance", date: "2026-10-15", venue: "MarSU Cashier's Office", details: "Completed release. Keep your claim stub and valid ID for records.", status: "Released" }
  ];

  const defaultStudents = [
    { studentId: "2023-00124", name: "Mikaela S. Reyes", email: "mikaela.reyes@student.marsu.edu.ph", course: "BS Information Technology", phone: "09171234567", status: "Active" },
    { studentId: "2022-00418", name: "Joshua L. Mendoza", email: "joshua.mendoza@student.marsu.edu.ph", course: "BS Education", phone: "09181234567", status: "Active" },
    { studentId: "2024-00275", name: "Andrea P. Santos", email: "andrea.santos@student.marsu.edu.ph", course: "BS Agriculture", phone: "09191234567", status: "Active" },
    { studentId: "2023-00087", name: "Paolo R. Dela Cruz", email: "paolo.delacruz@student.marsu.edu.ph", course: "BS Fisheries", phone: "09201234567", status: "Active" },
    { studentId: "2021-00316", name: "Camille T. Garcia", email: "camille.garcia@student.marsu.edu.ph", course: "BS Hospitality Management", phone: "09211234567", status: "Active" }
  ];

  function readStore(key, fallback) {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : fallback;
    } catch (error) {
      console.error(`Unable to read ${key}`, error);
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Unable to save ${key}`, error);
      showToast("Your browser could not save this change. Check available storage and try again.");
      return false;
    }
  }

  function session() { return readStore(SESSION_KEY, null); }
  if (!session()) localStorage.removeItem("userRole");

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }

  function normalizeDigits(value) { return String(value || "").replace(/\D/g, ""); }
  function isValidContact11(value) { return /^\d{11}$/.test(normalizeDigits(value)); }
  function normalizeStatus(status) {
    const raw = String(status || "Pending").trim();
    if (raw === "Submitted" || raw === "Under review") return "Pending";
    return ["Pending", "Approved", "Rejected"].includes(raw) ? raw : "Pending";
  }

  function displayDate(value) {
    if (!value) return "—";
    const parsed = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
  }

  function formatTimestamp(value) {
    if (!value) return "Timestamp unavailable";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "Timestamp unavailable" : parsed.toLocaleString("en-PH");
  }

  function formatFileSize(size) {
    if (!Number.isFinite(size) || size < 0) return "Size unavailable";
    if (size < 1024) return `${size} bytes`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  function logo() { return `<img src="${LOGO_SRC}" alt="Marinduque State University official logo" data-marsu-logo>`; }

  function pageTitle(name, description, eyebrow = "SCHOLARCATCH MARSU") {
    return `<header class="page-heading"><div><p class="eyebrow">${escapeHtml(eyebrow)}</p><h1>${escapeHtml(name)}</h1><p class="page-description">${escapeHtml(description)}</p></div></header>`;
  }

  function currentProfile() {
    const user = session() || {};
    const defaults = {
      name: user.name || "Student",
      studentId: user.studentId || user.id || "",
      email: user.email || "",
      phone: user.phone || "",
      course: user.course || "",
      year: user.year || "",
      campus: user.campus || "MarSU Main Campus"
    };
    const savedProfile = readStore(PROFILE_KEY, {});
    return savedProfile && savedProfile.studentId === defaults.studentId ? Object.assign(defaults, savedProfile) : defaults;
  }

  function applicationState() {
    const stored = readStore(APPLICATIONS_KEY, null);
    const source = stored && Array.isArray(stored.records) ? stored : { records: defaultApplications, applicantFolders: {} };
    const records = (source.records || []).map(record => {
      const normalized = Object.assign({
        email: "", phone: "", notes: "", rejectionReason: "", submittedAt: `${record.submitted || ""}T00:00:00.000Z`, applicantFolderId: `applicant-${encodeURIComponent(record.studentId || "")}`
      }, record);
      normalized.status = normalizeStatus(normalized.status);
      normalized.rejectionReason = normalized.status === "Rejected" ? String(normalized.rejectionReason || "") : String(normalized.rejectionReason || "");
      if (!normalized.applicantFolderId) normalized.applicantFolderId = `applicant-${encodeURIComponent(normalized.studentId || "unknown")}`;
      return normalized;
    });
    const applicantFolders = Object.assign({}, source.applicantFolders || {});
    records.forEach(record => {
      if (!applicantFolders[record.applicantFolderId] && Array.isArray(record.documents)) {
        applicantFolders[record.applicantFolderId] = {
          id: record.applicantFolderId,
          studentId: record.studentId,
          applicant: record.student,
          files: record.documents.map(name => ({ applicationId: record.id, name, size: null, type: "", uploadedAt: record.submittedAt || "", category: "Requirement" }))
        };
      }
    });
    return { records, applicantFolders };
  }

  function applications() { return applicationState().records; }
  function saveApplicationState(state) { return writeStore(APPLICATIONS_KEY, { records: state.records, applicantFolders: state.applicantFolders }); }

  function createApplicationId(records) {
    const existingIds = new Set(records.map(record => record.id));
    while (true) {
      const year = new Date().getFullYear();
      const randomPart = window.crypto && window.crypto.getRandomValues
        ? window.crypto.getRandomValues(new Uint32Array(1))[0] % 10000
        : Math.floor(Math.random() * 10000);
      const id = `APP-${year}-${String(randomPart).padStart(4, "0")}`;
      if (!existingIds.has(id)) return id;
    }
  }

  function applicationDocuments(record) {
    if (record && record.applicantFolderId) {
      const folder = applicationState().applicantFolders[record.applicantFolderId];
      if (folder && Array.isArray(folder.files)) {
        const files = folder.files.filter(file => file.applicationId === record.id);
        if (files.length) return files;
      }
    }
    return (record && Array.isArray(record.documents) ? record.documents : []).map(document => typeof document === "string"
      ? { name: document, size: null, type: "", uploadedAt: record.submittedAt || "", category: "Requirement" }
      : document);
  }

  function filePreviewUrl(fileRecord) {
    if (fileRecord.signedUrl) return fileRecord.signedUrl;
    if (fileRecord.base64) return `data:${fileRecord.type || "application/octet-stream"};base64,${fileRecord.base64}`;
    return "";
  }

  function renderApplicationDocuments(record, largePreview = false, allowDownload = false) {
    const documents = applicationDocuments(record);
    if (!documents.length) return '<span class="item-meta">No uploaded documents.</span>';
    return documents.map((document, index) => {
      const src = filePreviewUrl(document);
      const isImage = src && ["image/jpeg", "image/png"].includes(document.type);
      const canPreview = Boolean(src);
      const previewBtn = canPreview ? `<button class="button button-secondary button-small eye-button" type="button" data-action="preview-document" data-id="${escapeHtml(record.id)}" data-file-index="${index}" aria-label="Preview ${escapeHtml(document.name)}" title="Preview file">👁</button>` : `<span class="item-meta">No preview</span>`;
      const downloadBtn = allowDownload ? (document.base64 || document.storagePath ? `<button class="button button-secondary button-small" type="button" data-action="download-document" data-id="${escapeHtml(record.id)}" data-file-index="${index}">Download</button>` : '<span class="item-meta">Original unavailable</span>') : "";
      return `<div class="file-entry upload-record">
        ${isImage ? `<img class="uploaded-image${largePreview ? " uploaded-image-large" : ""}" src="${src}" alt="${escapeHtml(document.name)}" loading="lazy">` : `<span class="badge">${escapeHtml((document.type || "file").split("/").pop() || "file")}</span>`}
        <div class="upload-record-copy"><strong>${escapeHtml(document.name)}</strong><span class="item-meta">${escapeHtml(document.category || "Requirement")} · ${escapeHtml(document.type || "Unknown type")} · ${formatFileSize(document.size)} · ${formatTimestamp(document.uploadedAt)}</span></div>
        <div class="file-actions">${previewBtn}${downloadBtn}</div>
      </div>`;
    }).join("");
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        const result = String(reader.result || "");
        if (!result.startsWith("data:") || !result.includes(";base64,")) reject(new Error(`Unable to read ${file.name} as a data URL.`));
        else resolve(result.split(",")[1] || "");
      }, { once: true });
      reader.addEventListener("error", () => reject(reader.error || new Error(`Unable to read ${file.name}.`)), { once: true });
      reader.addEventListener("abort", () => reject(new Error(`Reading ${file.name} was cancelled.`)), { once: true });
      reader.readAsDataURL(file);
    });
  }

  function scholarships() { return readStore(SCHOLARSHIPS_KEY, defaultScholarships); }
  function announcements() { return readStore(ANNOUNCEMENTS_KEY, defaultAnnouncements); }
  function payoutSchedules() { return readStore(PAYOUTS_KEY, defaultPayouts); }
  function studentAccounts() { return readStore(STUDENTS_KEY, defaultStudents); }

  function statusBadge(status) {
    const normalized = normalizeStatus(status);
    const className = normalized === "Approved" ? "badge-approved" : normalized === "Rejected" ? "badge-rejected" : "badge-pending";
    return `<span class="badge ${className}">${escapeHtml(normalized)}</span>`;
  }

  const studentNav = [
    ["student-dashboard.html", "Overview", "⌂"],
    ["scholarships.html", "Scholarships", "◇"],
    ["tracking.html", "My applications", "◷"],
    ["announcements.html", "Announcements", "▤"],
    ["payouts.html", "Payout schedule", "₱"],
    ["profile.html", "My profile", "○"]
  ];
  const adminNav = [
    ["admin-dashboard.html", "Overview & applications", "⌂"],
    ["admin-payouts.html", "Manage Payout Schedule", "₱"],
    ["admin-reports.html", "Active Scholarship Reports", "▤"]
  ];

  function shell(content, role) {
    const user = session() || {};
    const links = role === "admin" ? adminNav : studentNav;
    const activeHref = role === "admin"
      ? (page === "admin-payouts" ? "admin-payouts.html" : page === "admin-reports" ? "admin-reports.html" : "admin-dashboard.html")
      : (page === "status-tracking" ? "tracking.html" : `${page}.html`);
    const name = role === "admin" ? (user.name || "Scholarship Staff") : (currentProfile().name || "Student");
    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part.charAt(0)).join("").toUpperCase() || "M";
    const nav = links.map(([href, label, icon]) => `<a class="nav-link" href="${href}"${href === activeHref ? ' aria-current="page"' : ""}><span class="nav-icon" aria-hidden="true">${escapeHtml(icon)}</span>${escapeHtml(label)}</a>`).join("");
    const heading = role === "admin" ? "Staff workspace" : "Student portal";
    return `<a class="skip-link" href="#main-content">Skip to main content</a>
      <div class="app-shell">
        <aside class="sidebar" id="site-sidebar" aria-label="Main navigation">
          <div class="sidebar-head"><a class="brand" href="${role === "admin" ? "admin-dashboard.html" : "student-dashboard.html"}">${logo()}<span class="brand-copy"><strong>ISKOLAR MARSU</strong><small>Scholarship Services</small></span></a></div>
          <p class="role-label">${role === "admin" ? "Admin / Staff" : "Student"}</p>
          <nav class="nav-list" aria-label="${role === "admin" ? "Staff" : "Student"} pages">${nav}</nav>
          <div class="sidebar-bottom"><a class="nav-link" href="#" data-action="logout"><span class="nav-icon" aria-hidden="true">↪</span>Sign out</a></div>
        </aside>
        <div class="workspace">
          <header class="topbar">
            <div class="topbar-left"><button class="icon-button menu-toggle" type="button" aria-label="Open navigation menu" aria-controls="site-sidebar" aria-expanded="false" data-action="menu">☰</button><div><p class="topbar-title">${escapeHtml(heading)}</p><p class="topbar-subtitle">Marinduque State University</p></div></div>
            <div class="topbar-actions"><button class="icon-button" type="button" aria-label="Notifications" aria-expanded="false" aria-controls="notification-panel" data-action="notifications">!</button><div class="user-chip"><span class="avatar" aria-hidden="true">${escapeHtml(initials)}</span><span class="user-info"><strong>${escapeHtml(name)}</strong><span>${role === "admin" ? "Admin / Staff" : "Student account"}</span></span></div></div>
            <section class="notification-panel" id="notification-panel" aria-label="Notifications" hidden><div class="section-head"><h2>Notifications</h2><a href="announcements.html">View all</a></div><div class="list-item"><div><p class="item-title">Application checklist and uploads</p><p class="item-meta">Complete required fields, 11-digit contact, and document uploads before submitting.</p></div></div><div class="list-item"><div><p class="item-title">Decision updates</p><p class="item-meta">Track Pending, Approved, or Rejected status in My applications.</p></div></div></section>
          </header>
          <main class="main-content" id="main-content">${content}</main>
        </div>
      </div><div class="toast" role="status" aria-live="polite" hidden></div>`;
  }

  function renderLanding() {
    return `<main class="landing-hero">
      <div class="landing-wrap">
        <div class="landing-top">
          <a class="brand" href="index.html">${logo()}<span class="brand-copy"><strong>ISKOLAR MARSU</strong><small>Scholarship Application &amp; Monitoring System</small></span></a>
          <nav class="landing-nav" aria-label="Landing actions">
            <a class="button button-secondary" href="student-login.html">Student sign in</a>
            <a class="button button-gold" href="admin-login.html">Admin / Staff sign in</a>
          </nav>
        </div>
        <div class="landing-grid">
          <section class="landing-copy" aria-labelledby="landing-title">
            <p class="eyebrow" style="color:var(--gold)">Marinduque State University</p>
            <h1 id="landing-title">Never miss a scholarship milestone.</h1>
            <p>ISKOLAR MARSU helps students discover scholarships, complete applications with an 11-digit contact number, and monitor decisions and payout schedules. Authorized staff can review applications, manage payouts, and generate active-scholarship reports.</p>
            <div class="landing-actions">
              <a class="button button-gold" href="student-login.html">Enter student portal</a>
              <a class="button button-secondary" href="login.html">Role-based login</a>
              <a class="button button-secondary" href="register.html">Account access</a>
            </div>
            <div class="feature-grid" aria-label="Key features">
              <article class="feature-card"><h3>Validated applications</h3><p>11-digit contact validation, any-format Student IDs with no record lookup, checklist, multiple uploads, and eye-icon previews.</p></article>
              <article class="feature-card"><h3>Status monitoring</h3><p>Applications are automatically recorded as Pending and tracked through approval or rejection with reason visibility.</p></article>
              <article class="feature-card"><h3>Staff management</h3><p>Search applicants by Student ID, review full records, update decisions, manage payout schedules, and generate reports.</p></article>
            </div>
          </section>
          <aside class="landing-card" aria-label="Portal access">
            <h2>Role-based access</h2>
            <ul class="landing-list">
              <li><strong>Students:</strong> browse scholarships, apply, monitor status, view payouts, and manage profile.</li>
              <li><strong>Admin / Staff:</strong> review all applicants, open student profiles, approve/reject with reasons, manage payout schedules/history, and generate active-scholarship reports.</li>
              <li><strong>Prototype note:</strong> all prototype records are stored in this browser using localStorage only.</li>
            </ul>
            <div class="callout callout-maroon" style="margin-top:16px;background:rgba(255,247,223,.12);color:#fff;border-color:var(--gold)">MarSU branding: maroon and gold theme, responsive layout, and accessible forms for desktop and mobile use.</div>
          </aside>
        </div>
      </div>
    </main>`;
  }

  function renderRoleSelect() {
    return `<main class="auth-page">
      <section class="auth-brand-panel" aria-label="About ISKOLAR MARSU">
        <a class="brand" href="index.html">${logo()}<span class="brand-copy"><strong>ISKOLAR MARSU</strong><small>Marinduque State University</small></span></a>
        <div class="auth-message"><p class="eyebrow">Scholarship Application &amp; Monitoring</p><h1>Your scholarship journey starts here.</h1><p>Choose your role to access the correct portal. Student and Admin/Staff sign-in flows are separate and role-based.</p></div>
        <p class="auth-footer">Marinduque State University · Scholarship Services</p>
      </section>
      <section class="auth-form-panel"><div class="auth-form-wrap">
        <p class="eyebrow">Welcome to ISKOLAR MARSU</p><h2>Choose your portal</h2><p>Select the account role you were assigned. Staff selection opens the separate staff sign-in page.</p>
        <form data-form="role-select"><div class="field"><label for="role-select">I am signing in as</label><select id="role-select" name="role" required><option value="student">Student</option><option value="admin">Admin / Staff</option></select></div><button class="button" type="submit">Continue to sign in</button></form>
        <p class="auth-switch">Need access? <a href="register.html">Request student account access</a></p>
        <p class="auth-switch"><a href="index.html">← Back to landing page</a></p>
      </div></section>
    </main>`;
  }

  function renderLogin(admin) {
    const title = admin ? "Staff / Admin sign in" : "Student sign in";
    const summary = admin
      ? "Sign in to the separate Admin / Staff workspace for application review, payout management, and reports."
      : "Sign in with your assigned student account to browse scholarships, submit applications, and monitor status.";
    return `<main class="auth-page">
      <section class="auth-brand-panel" aria-label="About ISKOLAR MARSU">
        <a class="brand" href="index.html">${logo()}<span class="brand-copy"><strong>ISKOLAR MARSU</strong><small>Marinduque State University</small></span></a>
        <div class="auth-message"><p class="eyebrow">Scholarship Application &amp; Monitoring</p><h1>Support for your next chapter.</h1><p>A clear, convenient way for MarSU students to discover scholarship opportunities, submit requirements, and follow application updates.</p></div>
        <p class="auth-footer">Marinduque State University · Scholarship Services</p>
      </section>
      <section class="auth-form-panel"><div class="auth-form-wrap">
        <p class="eyebrow">${admin ? "Authorized personnel" : "Student portal"}</p><h2>${escapeHtml(title)}</h2><p>${escapeHtml(summary)}</p>
        <form data-form="login" data-login-role="${admin ? "admin" : "student"}" novalidate>
          <div class="field"><label for="login-identifier">${admin ? "Staff email address" : "Email or Student ID"}</label><input id="login-identifier" name="identifier" type="text" autocomplete="username" placeholder="${admin ? "name@marsu.edu.ph" : "Email or 2023-00124"}" required></div>
          <div class="field"><label for="login-password">Password</label><input id="login-password" name="password" type="password" autocomplete="current-password" required></div>
          <p class="form-error" id="login-error" role="alert"></p>
          <button class="button" type="submit">${admin ? "Sign in to staff portal" : "Sign in to student portal"}</button>
        </form>
        ${admin ? `<p class="auth-switch"><a href="student-login.html">← Student sign in</a></p>` : `<p class="auth-switch"><a href="admin-login.html">Staff / Admin sign in</a></p>`}
        <p class="auth-switch"><a href="index.html">← Back to landing page</a></p>
      </div></section>
    </main>`;
  }

  function renderRegistration() {
    return `<main class="auth-page">
      <section class="auth-brand-panel" aria-label="About ISKOLAR MARSU">
        <a class="brand" href="index.html">${logo()}<span class="brand-copy"><strong>ISKOLAR MARSU</strong><small>Marinduque State University</small></span></a>
        <div class="auth-message"><p class="eyebrow">Account access</p><h1>Start with your Student ID.</h1><p>Enter any Student ID format and password to use this local prototype. Sign-in does not check a student register or authenticate against a server.</p></div>
        <p class="auth-footer">Marinduque State University · Scholarship Services</p>
      </section>
      <section class="auth-form-panel"><div class="auth-form-wrap">
        <p class="eyebrow">Prototype access</p><h2>Request account access</h2><p>Use any Student ID format and password to enter the local prototype. Your application and profile data stay in this browser.</p>
        <form data-form="role-select"><div class="field"><label for="role-select">Select your role</label><select id="role-select" name="role" required><option value="student">Student — I need account access</option><option value="admin">Admin / Staff</option></select></div><button class="button" type="submit">Continue</button></form>
        <div class="callout" style="margin-top:16px"><strong>Student ID:</strong> enter the ID as issued. Any format is accepted and no student-register lookup is performed.</div>
        <p class="auth-switch"><a href="student-login.html">← Return to student sign in</a></p>
      </div></section>
    </main>`;
  }

  function renderStudentDashboard() {
    const user = currentProfile();
    const mine = applications().filter(item => item.studentId === user.studentId);
    const approved = mine.filter(item => normalizeStatus(item.status) === "Approved").length;
    const pending = mine.filter(item => normalizeStatus(item.status) === "Pending").length;
    const notices = announcements().slice(0, 2);
    return `${pageTitle("Good day, " + (user.name.split(" ")[0] || "Student"), "Your scholarship applications and important updates at a glance.", "STUDENT DASHBOARD")}
      <section class="welcome-panel"><h2>Make the most of your scholarship opportunities.</h2><p>Browse current programs, complete the application checklist, upload required documents and event photos, and track your auto-marked Pending applications through staff review.</p><a class="button button-gold" href="scholarships.html">Explore scholarships →</a></section>
      <div class="grid stats-grid">
        <article class="card stat-card"><div><span class="stat-label">My applications</span><strong class="stat-value">${mine.length}</strong><span class="stat-caption">Application records</span></div><span class="stat-icon" aria-hidden="true">▤</span></article>
        <article class="card stat-card"><div><span class="stat-label">Pending</span><strong class="stat-value">${pending}</strong><span class="stat-caption">Awaiting staff decision</span></div><span class="stat-icon" aria-hidden="true">◷</span></article>
        <article class="card stat-card"><div><span class="stat-label">Approved</span><strong class="stat-value">${approved}</strong><span class="stat-caption">Staff-approved</span></div><span class="stat-icon" aria-hidden="true">✓</span></article>
        <article class="card stat-card"><div><span class="stat-label">Open programs</span><strong class="stat-value">${scholarships().length}</strong><span class="stat-caption">Scholarships to explore</span></div><span class="stat-icon" aria-hidden="true">◇</span></article>
      </div>
      <div class="grid two-column">
        <section class="card card-pad"><div class="section-head"><h2>My Applications</h2><a href="tracking.html">View all</a></div>${mine.length ? `<div class="list">${mine.slice(0, 3).map(item => `<article class="list-item application-summary"><div><p class="item-title">${escapeHtml(item.scholarship)}</p><p class="item-meta">Application ${escapeHtml(item.id)} · Submitted ${displayDate(item.submitted)}</p>${item.status === "Rejected" && item.rejectionReason ? `<div class="reason-box"><strong>Rejected reason:</strong> ${escapeHtml(item.rejectionReason)}</div>` : ""}<div class="file-list">${renderApplicationDocuments(item)}</div></div>${statusBadge(item.status)}</article>`).join("")}</div>` : `<div class="empty-state">You have not submitted an application yet. Browse scholarships to get started.</div>`}</section>
        <section class="card card-pad"><div class="section-head"><h2>Latest announcements</h2><a href="announcements.html">View all</a></div>${notices.map(item => `<article class="announcement"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.body)}</p><span class="item-meta">${escapeHtml(item.date)}</span></article>`).join("")}</section>
      </div>`;
  }

  function adminDecisionSelect(item) {
    const statuses = ["Pending", "Approved", "Rejected"];
    return `<select class="status-select" data-action="decision" data-id="${escapeHtml(item.id)}" aria-label="Set decision for ${escapeHtml(item.id)}">${statuses.map(status => `<option value="${status}"${normalizeStatus(item.status) === status ? " selected" : ""}>${status}</option>`).join("")}</select>`;
  }

  function applicationRow(item) {
    return `<tr data-application-row data-name="${escapeHtml(item.student)}" data-student-id="${escapeHtml(item.studentId)}" data-scholarship="${escapeHtml(item.scholarship)}" data-status="${escapeHtml(normalizeStatus(item.status))}">
      <td><button class="text-link clickable-cell" type="button" data-action="view-student-profile" data-student-id="${escapeHtml(item.studentId)}">${escapeHtml(item.student || "Name not provided")}</button><br><span class="item-meta">${escapeHtml(item.id)}</span></td>
      <td><button class="text-link clickable-cell" type="button" data-action="view-student-profile" data-student-id="${escapeHtml(item.studentId)}">${escapeHtml(item.studentId)}</button><br><span class="item-meta">${escapeHtml(item.course || "Course not provided")}</span></td>
      <td>${escapeHtml(item.email || "Email not provided")}<br><span class="item-meta">${escapeHtml(item.phone || "Phone not provided")}</span></td>
      <td>${escapeHtml(item.scholarship)}</td>
      <td>${displayDate(item.submitted)}</td>
      <td>${statusBadge(item.status)}${item.status === "Rejected" && item.rejectionReason ? `<div class="item-meta status-note">Reason: ${escapeHtml(item.rejectionReason)}</div>` : ""}</td>
      <td><div class="table-actions"><button class="button button-secondary button-small" type="button" data-action="view-application" data-id="${escapeHtml(item.id)}">View</button>${adminDecisionSelect(item)}</div></td>
    </tr>`;
  }

  function renderAdminDashboard() {
    const items = applications();
    return `${pageTitle("Scholarship administration", "Review every submitted application, verify requirements, open student profiles, and record decisions.", "ADMIN / STAFF DASHBOARD")}
      <div class="callout callout-maroon" style="margin-bottom:18px">This staff workspace includes the complete applicant list stored in browser localStorage. Use the status dropdown to set Pending, Approved, or Rejected; rejecting requires a reason shown to the student.</div>
      <div class="grid stats-grid">
        <article class="card stat-card"><div><span class="stat-label">All applications</span><strong class="stat-value">${items.length}</strong><span class="stat-caption">Full applicant register</span></div><span class="stat-icon" aria-hidden="true">▤</span></article>
        <article class="card stat-card"><div><span class="stat-label">Pending</span><strong class="stat-value">${items.filter(item => normalizeStatus(item.status) === "Pending").length}</strong><span class="stat-caption">Needs staff action</span></div><span class="stat-icon" aria-hidden="true">◷</span></article>
        <article class="card stat-card"><div><span class="stat-label">Approved</span><strong class="stat-value">${items.filter(item => normalizeStatus(item.status) === "Approved").length}</strong><span class="stat-caption">Approved applications</span></div><span class="stat-icon" aria-hidden="true">✓</span></article>
        <article class="card stat-card"><div><span class="stat-label">Rejected</span><strong class="stat-value">${items.filter(item => normalizeStatus(item.status) === "Rejected").length}</strong><span class="stat-caption">With rejection reason</span></div><span class="stat-icon" aria-hidden="true">×</span></article>
      </div>
      <section class="card card-pad" style="margin-bottom:18px"><div class="section-head"><h2>All scholarship applications</h2><div class="button-row"><a class="button button-secondary button-small" href="admin-payouts.html">Manage Payout Schedule</a><a class="button button-secondary button-small" href="admin-reports.html">Active scholarship reports</a><button class="button button-secondary button-small" type="button" data-action="export">Export applicant records</button></div></div>
        <div class="admin-search-row"><label class="sr-only" for="admin-search">Search applicants by Student ID</label><input id="admin-search" type="search" placeholder="Search by Student ID…" data-filter="admin-search"><label class="sr-only" for="admin-status">Filter by status</label><select id="admin-status" data-filter="admin-status"><option value="">All statuses</option><option>Pending</option><option>Approved</option><option>Rejected</option></select><label class="sr-only" for="admin-program">Filter by scholarship</label><select id="admin-program" data-filter="admin-program"><option value="">All scholarships</option>${[...new Set(items.map(item => item.scholarship))].map(name => `<option>${escapeHtml(name)}</option>`).join("")}</select></div>
        <div class="table-wrap"><table><caption class="sr-only">All student scholarship applications and review decisions</caption><thead><tr><th scope="col">Applicant</th><th scope="col">Student ID / Course</th><th scope="col">Email / Phone</th><th scope="col">Scholarship</th><th scope="col">Submitted</th><th scope="col">Status</th><th scope="col">Review actions</th></tr></thead><tbody id="admin-applications">${items.map(applicationRow).join("")}</tbody></table></div>
        <p class="field-help">Showing all ${items.length} submitted application records. Click a student name or Student ID to open the student profile. Use the status dropdown to record Pending, Approved, or Rejected decisions.</p>
      </section>
      <div class="grid two-column">
        <section class="card card-pad"><div class="section-head"><h2>Post a scholarship opportunity</h2></div><form data-form="scholarship"><div class="form-grid"><div class="field field-full"><label for="program-name">Program name</label><input id="program-name" name="name" required></div><div class="field"><label for="program-sponsor">Sponsor</label><input id="program-sponsor" name="sponsor" required></div><div class="field"><label for="program-category">Category</label><select id="program-category" name="category"><option>Government</option><option>Provincial</option><option>LGU</option><option>University</option><option>Other</option></select></div><div class="field"><label for="program-deadline">Deadline</label><input id="program-deadline" name="deadline" type="date" required></div><div class="field"><label for="program-amount">Award / amount</label><input id="program-amount" name="amount"></div><div class="field field-full"><label for="program-description">Description and requirements (one per line)</label><textarea id="program-description" name="description" required></textarea></div></div><div class="form-actions"><button class="button" type="submit">Publish opportunity</button></div></form></section>
        <section class="card card-pad"><div class="section-head"><h2>Publish an announcement</h2></div><form data-form="announcement"><div class="field"><label for="announcement-title">Announcement title</label><input id="announcement-title" name="title" required></div><div class="field" style="margin-top:14px"><label for="announcement-body">Message</label><textarea id="announcement-body" name="body" required></textarea></div><div class="form-actions"><button class="button" type="submit">Publish announcement</button></div></form></section>
      </div>
      <section class="card card-pad" style="margin-top:18px"><div class="section-head"><h2>Manage student accounts</h2></div><form data-form="student-account"><div class="form-grid">      <div class="field"><label for="account-student-id">Assigned Student ID (any format)</label><input id="account-student-id" name="studentId" placeholder="Enter Student ID" required></div><div class="field"><label for="account-name">Student name</label><input id="account-name" name="name" required></div><div class="field"><label for="account-email">University email</label><input id="account-email" name="email" type="email" required></div><div class="field"><label for="account-phone">Contact number (11 digits)</label><input id="account-phone" name="phone" inputmode="numeric" placeholder="09171234567"></div><div class="field field-full"><label for="account-course">Program / course</label><input id="account-course" name="course" required></div></div><p class="form-error" id="student-account-error" role="alert"></p><div class="form-actions"><button class="button" type="submit">Add student record</button></div></form><div class="table-wrap" style="margin-top:17px"><table><caption class="sr-only">Student account access records</caption><thead><tr><th scope="col">Student</th><th scope="col">University account</th><th scope="col">Access</th></tr></thead><tbody>${studentAccounts().map(student => `<tr><td><button class="text-link clickable-cell" type="button" data-action="view-student-profile" data-student-id="${escapeHtml(student.studentId)}">${escapeHtml(student.name)}</button><br><span class="item-meta">${escapeHtml(student.studentId)} · ${escapeHtml(student.course)}</span></td><td>${escapeHtml(student.email)}<br><span class="item-meta">${escapeHtml(student.phone || "No contact saved")}</span></td><td><button class="button ${student.status === "Active" ? "button-secondary" : "button-small"} button-small" type="button" data-action="toggle-student" data-id="${escapeHtml(student.studentId)}">${escapeHtml(student.status)}</button></td></tr>`).join("")}</tbody></table></div><p class="field-help">Any Student ID format is accepted; no format validation is performed. Prototype sign-in does not verify student records or passwords against a server.</p></section>`;
  }

  function renderScholarships() {
    const list = scholarships();
    return `${pageTitle("Scholarship opportunities", "Explore MarSU-recognized programs and review eligibility, requirements, and deadlines.", "FIND SUPPORT")}
      <div class="callout" style="margin-bottom:18px">Program criteria and award amounts may change. Confirm the latest details with the scholarship sponsor before applying.</div>
      <div class="filters"><label class="sr-only" for="scholarship-search">Search scholarships</label><input id="scholarship-search" type="search" placeholder="Search programs or sponsors…" data-filter="scholarship-search"><label class="sr-only" for="scholarship-category">Filter by category</label><select id="scholarship-category" data-filter="scholarship-category"><option value="">All categories</option>${[...new Set(list.map(item => item.category))].map(category => `<option>${escapeHtml(category)}</option>`).join("")}</select></div>
      <div class="grid three-column" id="scholarship-list">${list.map(scholarshipCard).join("")}</div>`;
  }

  function scholarshipCard(item) {
    const past = item.deadline && new Date(`${item.deadline}T23:59:59`) < new Date();
    return `<article class="card scholarship-card" data-scholarship-card data-name="${escapeHtml(item.name)}" data-sponsor="${escapeHtml(item.sponsor)}" data-category="${escapeHtml(item.category)}">
      <div><span class="badge">${escapeHtml(item.category)}</span><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.description)}</p><p><strong>Sponsor:</strong> ${escapeHtml(item.sponsor)}<br><strong>Deadline:</strong> ${displayDate(item.deadline)}<br><strong>Award:</strong> ${escapeHtml(item.amount || "See sponsor guidelines")}</p></div>
      <div class="card-foot"><span class="item-meta">${past ? "Deadline passed" : "Requirements available"}</span>${past ? '<span class="badge badge-rejected">Closed</span>' : `<button class="button button-small" type="button" data-action="apply" data-id="${escapeHtml(item.id)}">View &amp; apply</button>`}</div>
      <details class="requirements"><summary class="text-link">View requirements</summary><ul>${(item.requirements || ["Confirm requirements with sponsor"]).map(req => `<li>${escapeHtml(req)}</li>`).join("")}</ul></details>
    </article>`;
  }

  function applicationChecklistHtml(program) {
    const reqs = program && Array.isArray(program.requirements) && program.requirements.length ? program.requirements : ["Certificate of Registration", "Latest Grades", "Valid Student ID"];
    const items = [
      ...reqs.map((req, i) => ({ id: `req-${i}`, label: `Prepare/upload: ${req}`, required: true })),
      { id: "check-id", label: "Student ID is entered", required: true },
      { id: "check-contact", label: "Contact number is exactly 11 digits", required: true },
      { id: "check-info", label: "Applicant information is complete and accurate", required: true },
      { id: "check-files", label: "Required documents/events photos are selected and previewed", required: true }
    ];
    return `<div class="checklist" id="application-checklist">${items.map(item => `<div class="checklist-item"><input type="checkbox" id="${item.id}" data-checklist-item ${item.required ? 'data-required="true"' : ""}><label for="${item.id}">${escapeHtml(item.label)}</label></div>`).join("")}</div><p class="checklist-progress" id="checklist-progress" aria-live="polite">Complete all checklist items before submitting.</p>`;
  }

  function renderApplication() {
    const programId = new URLSearchParams(location.search).get("program") || "";
    const selectedProgram = scholarships().find(item => item.id === programId);
    const options = scholarships().map(item => `<option value="${escapeHtml(item.id)}"${item.id === programId ? " selected" : ""}>${escapeHtml(item.name)}</option>`).join("");
    const profile = currentProfile();
    const contactValue = profile.phone || "";
    return `${pageTitle("Apply for a scholarship", "Complete your details, checklist, and attach clear copies of required documents and event photos.", "APPLICATION FORM")}
      ${selectedProgram ? `<div class="callout" style="margin-bottom:17px"><strong>${escapeHtml(selectedProgram.name)}</strong> — ${escapeHtml(selectedProgram.description)}<br><strong>Requirements:</strong> ${escapeHtml((selectedProgram.requirements || []).join(", "))}</div>` : `<div class="callout" style="margin-bottom:17px">Select a scholarship program to view its requirements and complete the application checklist.</div>`}
      <section class="card card-pad"><form data-form="application" novalidate><div class="form-grid">
        <div class="field field-full"><label for="application-program">Scholarship program <span aria-hidden="true">*</span></label><select id="application-program" name="program" required><option value="">Choose a program</option>${options}</select></div>
        <div class="field"><label for="applicant-student-id">Student ID <span aria-hidden="true">*</span></label><input id="applicant-student-id" name="studentId" value="${escapeHtml(profile.studentId)}" readonly required aria-describedby="student-id-help"><span class="field-help" id="student-id-help">Your Student ID is used as entered at sign-in. Any format is accepted; no record lookup is performed.</span></div>
        <div class="field"><label for="applicant-name">Full name <span aria-hidden="true">*</span></label><input id="applicant-name" name="student" value="${escapeHtml(profile.name)}" autocomplete="name" required></div>
        <div class="field"><label for="applicant-course">Program / course <span aria-hidden="true">*</span></label><input id="applicant-course" name="course" value="${escapeHtml(profile.course)}" required></div>
        <div class="field"><label for="applicant-email">University email <span aria-hidden="true">*</span></label><input id="applicant-email" name="email" type="email" value="${escapeHtml(profile.email)}" required></div>
        <div class="field"><label for="applicant-phone">Contact number (11 digits) <span aria-hidden="true">*</span></label><input id="applicant-phone" name="phone" type="tel" inputmode="numeric" maxlength="11" pattern="\\d{11}" value="${escapeHtml(contactValue)}" placeholder="09171234567" required aria-describedby="phone-help"><span class="field-help" id="phone-help">Enter exactly 11 digits (e.g., 09171234567).</span></div>
        <div class="field field-full"><label for="application-notes">Additional information</label><textarea id="application-notes" name="notes" placeholder="Add any relevant information for the scholarship office."></textarea></div>
        <div class="field field-full"><label>Application checklist <span aria-hidden="true">*</span></label><div id="checklist-wrap">${applicationChecklistHtml(selectedProgram)}</div></div>
        <div class="field field-full"><label for="application-documents">Upload required documents (multiple files) <span aria-hidden="true">*</span></label><input id="application-documents" name="documents" type="file" accept=".pdf,.jpg,.jpeg,.png" multiple required aria-describedby="document-help"><span id="document-help" class="field-help">Accepted formats: PDF, JPG, PNG. Use the eye icon to preview selected files before submitting.</span><div id="file-list" class="file-list" aria-live="polite"></div></div>
        <div class="field field-full"><label for="application-event-photos">Upload events photos (multiple images, if applicable)</label><input id="application-event-photos" name="eventPhotos" type="file" accept=".jpg,.jpeg,.png" multiple aria-describedby="event-photo-help"><span id="event-photo-help" class="field-help">Optional unless required by the scholarship. Upload clear event/activity photos (JPG/PNG). Eye-icon preview is available.</span><div id="event-photo-list" class="file-list" aria-live="polite"></div></div>
      </div><p class="form-error" id="application-error" role="alert"></p><div class="callout callout-maroon" style="margin-top:17px">Review your details and uploaded files before submitting. A submission record is created automatically and marked <strong>Pending</strong>.</div><div class="form-actions"><a class="button button-secondary" href="scholarships.html">Cancel</a><button class="button" type="button" data-action="review-application">Review before submitting</button></div></form></section>`;
  }

  function reviewApplication() {
    const form = document.querySelector('[data-form="application"]');
    if (!form) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const files = [
      ...Array.from(form.querySelector('[name="documents"]').files || []).map(file => `Requirement: ${file.name}`),
      ...Array.from(form.querySelector('[name="eventPhotos"]').files || []).map(file => `Event photo: ${file.name}`)
    ];
    const checklist = Array.from(form.querySelectorAll("#application-checklist .checklist-item"))
      .map(item => `<li>${item.querySelector("input").checked ? "✓" : "○"} ${escapeHtml(item.querySelector("label").textContent)}</li>`)
      .join("");
    openDialog(`<div class="section-head"><h2>Review your application</h2><button class="button button-secondary button-small" type="button" data-action="close-dialog">Close</button></div>
      <p class="item-meta">Check your details and attachments. Choose Edit to make changes before final submission.</p>
      <div class="grid two-column"><p><span class="item-meta">Scholarship</span><br><strong>${escapeHtml(scholarships().find(item => item.id === values.program)?.name || "Not selected")}</strong></p><p><span class="item-meta">Student ID</span><br><strong>${escapeHtml(values.studentId || "Not entered")}</strong></p><p><span class="item-meta">Applicant</span><br><strong>${escapeHtml(values.student || "Not entered")}</strong></p><p><span class="item-meta">Course</span><br><strong>${escapeHtml(values.course || "Not entered")}</strong></p><p><span class="item-meta">Email</span><br><strong>${escapeHtml(values.email || "Not entered")}</strong></p><p><span class="item-meta">Contact</span><br><strong>${escapeHtml(values.phone || "Not entered")}</strong></p><p class="field-full"><span class="item-meta">Additional information</span><br>${escapeHtml(values.notes || "None")}</p></div>
      <div class="grid two-column"><section><strong class="item-title">Requirements checklist</strong><ul class="report-list">${checklist}</ul></section><section><strong class="item-title">Selected files</strong><ul class="report-list">${files.map(file => `<li>${escapeHtml(file)}</li>`).join("") || "<li>No files selected</li>"}</ul></section></div>
      <div class="form-actions"><button class="button button-secondary" type="button" data-action="edit-application">Edit application</button><button class="button" type="button" data-action="confirm-application">Submit application</button></div>`, "preview-modal");
  }

  function renderProfile() {
    const user = currentProfile();
    return `${pageTitle("My profile", "Review and update your contact and academic details.", "STUDENT ACCOUNT")}
      <div class="grid two-column"><section class="card card-pad"><div class="section-head"><h2>Personal information</h2></div><form data-form="profile" novalidate><div class="form-grid">
        <div class="field field-full"><label for="profile-name">Full name</label><input id="profile-name" name="name" value="${escapeHtml(user.name)}" required></div>
        <div class="field"><label for="profile-id">Student ID</label><input id="profile-id" name="studentId" value="${escapeHtml(user.studentId)}" aria-describedby="profile-id-help"><span id="profile-id-help" class="field-help">Any Student ID format is accepted; no record lookup is performed.</span></div>
        <div class="field"><label for="profile-email">University email</label><input id="profile-email" name="email" type="email" value="${escapeHtml(user.email)}" required></div>
        <div class="field"><label for="profile-phone">Contact number (11 digits)</label><input id="profile-phone" name="phone" type="tel" inputmode="numeric" maxlength="11" pattern="\\d{11}" value="${escapeHtml(user.phone)}" placeholder="09171234567" required></div>
        <div class="field"><label for="profile-course">Program / course</label><input id="profile-course" name="course" value="${escapeHtml(user.course)}"></div>
        <div class="field"><label for="profile-year">Year level</label><select id="profile-year" name="year"><option value="">Select year</option>${["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"].map(year => `<option${year === user.year ? " selected" : ""}>${year}</option>`).join("")}</select></div>
        <div class="field field-full"><label for="profile-campus">Campus</label><input id="profile-campus" name="campus" value="${escapeHtml(user.campus)}"></div>
      </div><p class="form-error" id="profile-error" role="alert"></p><div class="form-actions"><button class="button" type="submit">Save profile</button></div></form></section>
      <aside class="card card-pad"><div class="section-head"><h2>Account access</h2></div><p class="page-description">Your Student ID is stored as entered; no format or student-register check is performed. For password changes, account recovery, or corrections to official identity details, contact your campus administrator.</p><div class="callout" style="margin-top:17px">Profile updates do not change scholarship decisions. Decisions are made by authorized scholarship staff and may include a rejection reason.</div></aside></div>`;
  }

  function timelineFor(status) {
    const normalized = normalizeStatus(status);
    const steps = ["Pending", "Decision recorded"];
    const active = normalized === "Approved" || normalized === "Rejected" ? 1 : 0;
    return steps.map((step, index) => `<div class="timeline-step ${index < active ? "complete" : index === active ? "current" : ""}"><span class="timeline-dot" aria-hidden="true">${index < active ? "✓" : index + 1}</span><div><h3>${step}${index === 1 && (normalized === "Approved" || normalized === "Rejected") ? ` — ${escapeHtml(normalized)}` : ""}</h3><p>${index === 0 ? "Your application has been received and auto-marked as Pending." : normalized === "Approved" || normalized === "Rejected" ? "The decision is recorded by Admin / Staff." : "A decision will appear here after staff review."}</p></div></div>`).join("");
  }

  function renderTracking() {
    const user = currentProfile();
    const mine = applications().filter(item => item.studentId === user.studentId);
    const submittedBanner = page === "status-tracking" ? `<div class="callout callout-maroon" style="margin-bottom:18px"><strong>Application submitted.</strong> Your application has been auto-marked as <strong>Pending</strong>. You can monitor review and decision updates here.</div>` : "";
    return `${pageTitle("Application tracking", "Check progress and view the decision recorded by scholarship staff.", "MY APPLICATIONS")}
      ${submittedBanner}
      <div class="callout" style="margin-bottom:18px">You can view your application information and results here. Students cannot approve, reject, or change decisions. If rejected, the staff reason will be shown and displayed in a popup.</div>
      <section class="card card-pad"><div class="section-head"><h2>My submitted applications</h2><a class="button button-small" href="scholarships.html">Find a scholarship</a></div>${mine.length ? `<div class="table-wrap"><table><caption class="sr-only">Your scholarship applications and current decisions</caption><thead><tr><th scope="col">Scholarship</th><th scope="col">Application ID</th><th scope="col">Date submitted</th><th scope="col">Decision</th><th scope="col">Details</th></tr></thead><tbody>${mine.map(item => `<tr><td><strong>${escapeHtml(item.scholarship)}</strong></td><td>${escapeHtml(item.id)}</td><td>${displayDate(item.submitted)}</td><td>${statusBadge(item.status)}${item.status === "Rejected" && item.rejectionReason ? `<div class="item-meta">Reason available</div>` : ""}</td><td><button class="button button-secondary button-small" type="button" data-action="view-application" data-id="${escapeHtml(item.id)}">View</button></td></tr>`).join("")}</tbody></table></div><div class="grid two-column" style="margin-top:22px">${mine.map(item => `<article class="card card-pad"><div class="section-head"><h3>${escapeHtml(item.scholarship)}</h3>${statusBadge(item.status)}</div>${item.status === "Rejected" && item.rejectionReason ? `<div class="reason-box"><strong>Rejected reason:</strong> ${escapeHtml(item.rejectionReason)}</div>` : ""}<div class="timeline" style="margin-top:12px">${timelineFor(item.status)}</div></article>`).join("")}</div>` : `<div class="empty-state">No applications are linked to your account yet. <a class="text-link" href="scholarships.html">Browse scholarships</a>.</div>`}</section>`;
  }

  function renderAnnouncements() {
    return `${pageTitle("Announcements", "Important scholarship notices, deadlines, and student reminders.", "STAY INFORMED")}
      <div class="grid two-column"><section class="card card-pad"><div class="section-head"><h2>Latest updates</h2></div>${announcements().map(item => `<article class="announcement"><span class="eyebrow">${escapeHtml(item.date)}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.body)}</p></article>`).join("")}</section>
      <aside class="card card-pad"><div class="section-head"><h2>Stay prepared</h2></div><p class="page-description">Check your student email and this page regularly for scholarship announcements. Use the application checklist, validate your 11-digit contact number and Student ID, and preview uploads before submitting.</p><div class="callout" style="margin-top:17px">Never pay a fee to apply for a scholarship unless the official sponsor explicitly requires it. Confirm questionable requests with the Scholarship Office.</div><p style="margin:18px 0 0"><a class="text-link" href="scholarships.html">Browse available scholarships →</a></p></aside></div>`;
  }

  function renderPayouts() {
    const user = currentProfile();
    const approvedMine = applications().filter(item => item.studentId === user.studentId && normalizeStatus(item.status) === "Approved");
    const schedules = payoutSchedules().slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
    return `${pageTitle("Payout schedule", "View published payout dates, locations, and collection reminders.", "PAYMENT INFORMATION")}
      <div class="callout" style="margin-bottom:18px">Schedules may change. Confirm your eligibility and the latest release instructions with the Scholarship Office before traveling.</div>
      ${approvedMine.length ? `<section class="card card-pad" style="margin-bottom:18px"><div class="section-head"><h2>Approved applications</h2></div>${approvedMine.map(item => `<div class="list-item"><div><p class="item-title">${escapeHtml(item.scholarship)}</p><p class="item-meta">Application ${escapeHtml(item.id)}</p></div>${statusBadge(item.status)}</div>`).join("")}</section>` : ""}
      <section class="card card-pad"><div class="section-head"><h2>Published payout schedules</h2></div><div class="list">${schedules.map(item => `<article class="list-item"><div class="payout-date" aria-label="${displayDate(item.date)}"><strong>${new Date(`${item.date}T00:00:00`).getDate()}</strong>${new Date(`${item.date}T00:00:00`).toLocaleDateString("en", { month: "short" })}</div><div style="flex:1"><p class="item-title">${escapeHtml(item.program)}</p><p class="item-meta">${displayDate(item.date)} · ${escapeHtml(item.venue)}</p><p class="item-meta" style="margin-top:5px">${escapeHtml(item.details)}</p></div><span class="badge ${new Date(`${item.date}T23:59:59`) < new Date() ? "badge-approved" : "badge-pending"}">${escapeHtml(item.status || (new Date(`${item.date}T23:59:59`) < new Date() ? "Released/Past" : "Scheduled"))}</span></article>`).join("") || '<div class="empty-state">No payout dates have been published.</div>'}</div></section>`;
  }

  function renderAdminPayouts() {
    const schedules = payoutSchedules().slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return `${pageTitle("Manage Payout Schedule", "View payout history and publish new payout schedules for scholarship releases.", "ADMIN / STAFF")}
      <div class="callout callout-maroon" style="margin-bottom:18px">Sidebar: <strong>Manage Payout Schedule</strong> provides payout history and an Add Payout Schedule action. Schedules are stored in browser localStorage.</div>
      <section class="card card-pad" style="margin-bottom:18px">
        <div class="section-head"><h2>Add Payout Schedule</h2><button class="button button-gold button-small" type="button" data-action="focus-payout-form">Add Payout Schedule</button></div>
        <form data-form="payout" id="payout-form"><input type="hidden" name="id"><div class="form-grid"><div class="field field-full"><label for="payout-program">Scholarship program</label><input id="payout-program" name="program" required></div><div class="field"><label for="payout-date">Release date</label><input id="payout-date" name="date" type="date" required></div><div class="field"><label for="payout-venue">Location / venue</label><input id="payout-venue" name="venue" required></div><div class="field field-full"><label for="payout-details">Instructions</label><textarea id="payout-details" name="details" required></textarea></div></div><p class="form-error" id="payout-error" role="alert"></p><div class="form-actions"><button class="button button-secondary" type="button" data-action="reset-payout-form">Clear</button><button class="button" type="submit">Save payout schedule</button></div></form>
      </section>
      <section class="card card-pad">
        <div class="section-head"><h2>Payout History</h2><span class="item-meta">${schedules.length} schedule(s)</span></div>
        ${schedules.length ? `<div class="table-wrap"><table><caption class="sr-only">Payout schedule history</caption><thead><tr><th scope="col">Program</th><th scope="col">Release date</th><th scope="col">Venue</th><th scope="col">Instructions</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>${schedules.map((item, index) => {
          const past = item.date && new Date(`${item.date}T23:59:59`) < new Date();
          const status = item.status || (past ? "Released/Past" : "Scheduled");
          return `<tr><td><strong>${escapeHtml(item.program)}</strong></td><td>${displayDate(item.date)}</td><td>${escapeHtml(item.venue)}</td><td>${escapeHtml(item.details)}</td><td><span class="badge ${past ? "badge-approved" : "badge-pending"}">${escapeHtml(status)}</span></td><td><div class="table-actions"><button class="button button-secondary button-small" type="button" data-action="edit-payout" data-id="${escapeHtml(item.id || "")}" data-index="${index}">Edit</button><button class="button button-danger button-small" type="button" data-action="remove-payout" data-index="${index}">Remove</button></div></td></tr>`;
        }).join("")}</tbody></table></div>` : `<div class="empty-state">No payout schedules have been added yet. Use the Add Payout Schedule button to create one.</div>`}
      </section>`;
  }

  function isActiveScholarship(item) {
    if (!item || !item.deadline) return true;
    const end = new Date(`${item.deadline}T23:59:59`);
    return Number.isNaN(end.getTime()) ? true : end >= new Date();
  }

  function buildActiveScholarshipReport() {
    const apps = applications();
    const list = scholarships();
    const rows = list.map(program => {
      const related = apps.filter(app => app.scholarship === program.name);
      const counts = {
        total: related.length,
        pending: related.filter(a => normalizeStatus(a.status) === "Pending").length,
        approved: related.filter(a => normalizeStatus(a.status) === "Approved").length,
        rejected: related.filter(a => normalizeStatus(a.status) === "Rejected").length
      };
      return { program, active: isActiveScholarship(program), counts };
    });
    const activeRows = rows.filter(r => r.active);
    return { generatedAt: new Date().toISOString(), rows, activeRows };
  }

  function renderAdminReports() {
    const report = buildActiveScholarshipReport();
    const totalApps = report.rows.reduce((sum, r) => sum + r.counts.total, 0);
    const activeApps = report.activeRows.reduce((sum, r) => sum + r.counts.total, 0);
    return `${pageTitle("Active Scholarship Reports", "Generate reports for active scholarships, applicant counts, and review outcomes.", "ADMIN / STAFF")}
      <div class="callout callout-maroon" style="margin-bottom:18px">Reports are generated from browser-local application records. Use this to monitor active scholarships and decision progress.</div>
      <section class="card card-pad" style="margin-bottom:18px">
        <div class="section-head"><h2>Report actions</h2><div class="button-row"><button class="button button-gold button-small" type="button" data-action="generate-report">Generate active-scholarship report</button><button class="button button-secondary button-small" type="button" data-action="export-report">Export report (CSV)</button></div></div>
        <p class="item-meta">Last generated: ${formatTimestamp(report.generatedAt)}</p>
      </section>
      <div class="report-grid">
        <article class="card report-card"><h3>Active scholarships</h3><strong class="stat-value">${report.activeRows.length}</strong><p class="item-meta">Programs with current/future deadlines</p></article>
        <article class="card report-card"><h3>Applications (active programs)</h3><strong class="stat-value">${activeApps}</strong><p class="item-meta">Total applications linked to active scholarships</p></article>
        <article class="card report-card"><h3>All applications</h3><strong class="stat-value">${totalApps}</strong><p class="item-meta">Across all scholarship programs</p></article>
      </div>
      <section class="card card-pad">
        <div class="section-head"><h2>Active scholarship report</h2></div>
        ${report.activeRows.length ? `<div class="table-wrap"><table id="active-report-table"><caption class="sr-only">Active scholarship report with application counts</caption><thead><tr><th scope="col">Scholarship</th><th scope="col">Sponsor</th><th scope="col">Deadline</th><th scope="col">Total</th><th scope="col">Pending</th><th scope="col">Approved</th><th scope="col">Rejected</th></tr></thead><tbody>${report.activeRows.map(row => `<tr><td><strong>${escapeHtml(row.program.name)}</strong><br><span class="item-meta">${escapeHtml(row.program.category || "")}</span></td><td>${escapeHtml(row.program.sponsor || "")}</td><td>${displayDate(row.program.deadline)}</td><td>${row.counts.total}</td><td>${row.counts.pending}</td><td>${row.counts.approved}</td><td>${row.counts.rejected}</td></tr>`).join("")}</tbody></table></div>` : `<div class="empty-state">No active scholarships found. Add or update scholarship deadlines to generate an active report.</div>`}
        <details class="requirements" style="margin-top:16px"><summary class="text-link">Include inactive/past scholarships</summary><div class="table-wrap" style="margin-top:10px"><table><thead><tr><th scope="col">Scholarship</th><th scope="col">Deadline</th><th scope="col">Active</th><th scope="col">Total apps</th></tr></thead><tbody>${report.rows.map(row => `<tr><td>${escapeHtml(row.program.name)}</td><td>${displayDate(row.program.deadline)}</td><td>${row.active ? "Yes" : "No"}</td><td>${row.counts.total}</td></tr>`).join("")}</tbody></table></div></details>
      </section>`;
  }

  function showToast(message) {
    const toast = document.querySelector(".toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => { toast.hidden = true; }, 4200);
  }

  function openDialog(html, dialogClass = "preview-modal") {
    const dialog = document.createElement("dialog");
    dialog.className = `card ${dialogClass}`;
    dialog.innerHTML = html;
    document.body.append(dialog);
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    dialog.showModal();
    dialog.querySelector("button,[href],input,select,textarea")?.focus();
    return dialog;
  }

  function showPreviewModal(title, src, type, name) {
    const safeTitle = escapeHtml(title || "File preview");
    let body = `<p class="item-meta">Preview unavailable for this file type.</p>`;
    if (src && ["image/jpeg", "image/png"].includes(type)) {
      body = `<img src="${src}" alt="${escapeHtml(name || "Preview image")}">`;
    } else if (src && type === "application/pdf") {
      body = `<iframe src="${src}" title="${escapeHtml(name || "PDF preview")}"></iframe><p class="preview-meta">If the PDF preview does not load in your browser, download the file to view it.</p>`;
    } else if (src) {
      body = `<p class="item-meta">Inline preview is limited for this file type.</p><p><a class="button button-secondary button-small" href="${src}" target="_blank" rel="noopener">Open file</a></p>`;
    }
    openDialog(`<div class="section-head"><h2>${safeTitle}</h2><button class="button button-secondary button-small" type="button" data-action="close-dialog">Close</button></div><div class="preview-body">${body}</div>`, "preview-modal");
  }

  function getSelectedPreviewFiles() {
    const docs = Array.from(document.getElementById("application-documents")?.files || []).map(file => ({ file, category: "Requirement document" }));
    const photos = Array.from(document.getElementById("application-event-photos")?.files || []).map(file => ({ file, category: "Events photo" }));
    return [...docs, ...photos];
  }

  function renderSelectedFiles() {
    const container = document.getElementById("file-list");
    const photoContainer = document.getElementById("event-photo-list");
    const renderList = (target, items) => {
      if (!target) return;
      target.innerHTML = items.length ? items.map((entry, index) => {
        const url = URL.createObjectURL(entry.file);
        entry.previewUrl = url;
        return `<div class="file-entry"><span><strong>${escapeHtml(entry.file.name)}</strong> <span class="item-meta">(${formatFileSize(entry.file.size)} · ${escapeHtml(entry.file.type || "unknown")})</span></span><div class="file-actions"><button class="button button-secondary button-small eye-button" type="button" data-action="preview-selected" data-kind="${escapeHtml(entry.category)}" data-index="${index}" title="Preview file" aria-label="Preview ${escapeHtml(entry.file.name)}">👁</button><span class="badge">Ready</span></div></div>`;
      }).join("") : "";
    };
    // Simpler: render both groups from live inputs independently
    if (container) {
      const docs = Array.from(document.getElementById("application-documents")?.files || []);
      container.innerHTML = docs.map((file, index) => `<div class="file-entry"><span><strong>${escapeHtml(file.name)}</strong> <span class="item-meta">(${formatFileSize(file.size)} · ${escapeHtml(file.type || "unknown")})</span></span><div class="file-actions"><button class="button button-secondary button-small eye-button" type="button" data-action="preview-selected" data-input="application-documents" data-index="${index}" title="Preview file" aria-label="Preview ${escapeHtml(file.name)}">👁</button><span class="badge">Ready</span></div></div>`).join("") || '<span class="item-meta">No required documents selected yet.</span>';
    }
    if (photoContainer) {
      const photos = Array.from(document.getElementById("application-event-photos")?.files || []);
      photoContainer.innerHTML = photos.map((file, index) => `<div class="file-entry"><span><strong>${escapeHtml(file.name)}</strong> <span class="item-meta">(${formatFileSize(file.size)} · ${escapeHtml(file.type || "unknown")})</span></span><div class="file-actions"><button class="button button-secondary button-small eye-button" type="button" data-action="preview-selected" data-input="application-event-photos" data-index="${index}" title="Preview file" aria-label="Preview ${escapeHtml(file.name)}">👁</button><span class="badge">Ready</span></div></div>`).join("") || '<span class="item-meta">No events photos selected.</span>';
    }
    updateChecklistState();
  }

  function updateChecklistState() {
    const checklist = document.getElementById("application-checklist");
    if (!checklist) return;
    const studentId = document.getElementById("applicant-student-id")?.value || "";
    const phone = document.getElementById("applicant-phone")?.value || "";
    const name = document.getElementById("applicant-name")?.value || "";
    const course = document.getElementById("applicant-course")?.value || "";
    const email = document.getElementById("applicant-email")?.value || "";
    const docs = document.getElementById("application-documents")?.files?.length || 0;
    const photos = document.getElementById("application-event-photos")?.files?.length || 0;
    const idOk = Boolean(studentId.trim());
    const phoneOk = isValidContact11(phone);
    const infoOk = Boolean(name.trim() && course.trim() && email.trim() && studentId.trim());
    const filesOk = docs > 0 || photos > 0;
    const byId = id => checklist.querySelector(`#${id}`);
    if (byId("check-id")) byId("check-id").checked = idOk;
    if (byId("check-contact")) byId("check-contact").checked = phoneOk;
    if (byId("check-info")) byId("check-info").checked = infoOk;
    if (byId("check-files")) byId("check-files").checked = filesOk;
    checklist.querySelectorAll(".checklist-item").forEach(item => {
      const input = item.querySelector("input[type='checkbox']");
      item.classList.toggle("is-ready", Boolean(input && input.checked));
    });
    const required = Array.from(checklist.querySelectorAll('[data-required="true"]'));
    const done = required.filter(input => input.checked).length;
    const progress = document.getElementById("checklist-progress");
    if (progress) progress.textContent = `${done}/${required.length} required checklist items complete. ${done === required.length ? "You may submit when all form fields are valid." : "Complete all checklist items before submitting."}`;
  }

  function refreshChecklistForProgram(programId) {
    const wrap = document.getElementById("checklist-wrap");
    if (!wrap) return;
    const program = scholarships().find(item => item.id === programId);
    wrap.innerHTML = applicationChecklistHtml(program);
    updateChecklistState();
  }

  async function showApplicationDetails(record, allowDownload = false) {
    const isBackendEnabled = window.iskolarBackend && window.iskolarBackend.enabled;
    const folderId = isBackendEnabled ? `Applicant-${record.id}` : record.applicantFolderId || `applicant-${encodeURIComponent(record.studentId || "unknown")}`;
    const folderLabel = isBackendEnabled ? "Private cloud folder" : "Applicant folder (prototype)";
    const dialog = openDialog(`<div class="section-head"><h2 id="application-detail-title">Application ${escapeHtml(record.id)}</h2><button class="button button-secondary button-small" type="button" data-action="close-dialog">Close</button></div>
      <div class="grid two-column"><p><span class="item-meta">Applicant</span><br><strong>${escapeHtml(record.student)}</strong></p><p><span class="item-meta">Student ID</span><br><strong>${escapeHtml(record.studentId)}</strong></p><p><span class="item-meta">Course</span><br><strong>${escapeHtml(record.course || "Not provided")}</strong></p><p><span class="item-meta">Scholarship</span><br><strong>${escapeHtml(record.scholarship)}</strong></p><p><span class="item-meta">Email</span><br><strong>${escapeHtml(record.email || "Not provided")}</strong></p><p><span class="item-meta">Phone (11-digit)</span><br><strong>${escapeHtml(record.phone || "Not provided")}</strong></p><p><span class="item-meta">Submitted</span><br><strong>${displayDate(record.submitted)}</strong></p><p><span class="item-meta">Current decision</span><br>${statusBadge(record.status)}</p><p class="field-full"><span class="item-meta">${folderLabel}</span><br><strong>${escapeHtml(folderId)}</strong></p></div>
      ${normalizeStatus(record.status) === "Rejected" && record.rejectionReason ? `<div class="reason-box" style="margin-top:14px"><strong>Rejected reason:</strong> ${escapeHtml(record.rejectionReason)}</div>` : ""}
      <div style="margin-top:12px"><strong class="item-title">Applicant notes</strong><p class="item-meta">${escapeHtml(record.notes || "No additional notes.")}</p></div>
      <div style="margin-top:14px"><strong class="item-title">Uploaded requirements &amp; events photos</strong><p class="field-help">Use the eye icon to preview files. ${allowDownload ? "Authorized staff can download originals when available." : ""}</p><div class="file-list">${renderApplicationDocuments(record, true, allowDownload)}</div></div>`, "profile-modal");
    return dialog;
  }

  function showStudentProfile(studentId) {
    const id = String(studentId || "").trim();
    const account = studentAccounts().find(s => String(s.studentId) === id) || {};
    const mine = applications().filter(a => String(a.studentId) === id);
    const profile = readStore(PROFILE_KEY, {});
    const profileMatch = profile && profile.studentId === id ? profile : {};
    const source = mine[0] || {};
    const name = account.name || profileMatch.name || source.student || "Unknown student";
    const email = account.email || profileMatch.email || source.email || "Not provided";
    const phone = account.phone || profileMatch.phone || source.phone || "Not provided";
    const course = account.course || profileMatch.course || source.course || "Not provided";
    const status = account.status || "Unregistered record";
    openDialog(`<div class="section-head"><h2>Student profile</h2><button class="button button-secondary button-small" type="button" data-action="close-dialog">Close</button></div>
      <div class="grid two-column"><p><span class="item-meta">Name</span><br><strong>${escapeHtml(name)}</strong></p><p><span class="item-meta">Student ID</span><br><strong>${escapeHtml(id || "Not provided")}</strong></p><p><span class="item-meta">Email</span><br><strong>${escapeHtml(email)}</strong></p><p><span class="item-meta">Contact (11-digit)</span><br><strong>${escapeHtml(phone)}</strong></p><p><span class="item-meta">Course / Program</span><br><strong>${escapeHtml(course)}</strong></p><p><span class="item-meta">Account status</span><br><strong>${escapeHtml(status)}</strong></p></div>
      <div style="margin-top:14px"><strong class="item-title">Applications (${mine.length})</strong>${mine.length ? `<div class="list" style="margin-top:8px">${mine.map(app => `<div class="list-item"><div><p class="item-title">${escapeHtml(app.scholarship)}</p><p class="item-meta">${escapeHtml(app.id)} · ${displayDate(app.submitted)}</p>${normalizeStatus(app.status) === "Rejected" && app.rejectionReason ? `<p class="item-meta">Reason: ${escapeHtml(app.rejectionReason)}</p>` : ""}</div><div>${statusBadge(app.status)}<div style="margin-top:6px"><button class="button button-secondary button-small" type="button" data-action="view-application" data-id="${escapeHtml(app.id)}">Open application</button></div></div></div>`).join("")}</div>` : `<p class="item-meta" style="margin-top:8px">No applications found for this Student ID.</p>`}</div>
      <p class="field-help" style="margin-top:14px">Student profile details are assembled from the application and local student records available in this browser.</p>`, "profile-modal");
  }

  function askRejectionReason(currentReason = "") {
    return new Promise(resolve => {
      const dialog = document.createElement("dialog");
      dialog.className = "card reason-modal";
      dialog.innerHTML = `<form method="dialog" id="rejection-reason-form"><div class="section-head"><h2>Rejected reason</h2></div><p class="item-meta">Enter the reason for rejection. This will be shown to the student in a popup and in application tracking.</p><div class="field"><label for="rejection-reason-input">Reason for rejection</label><textarea id="rejection-reason-input" name="reason" required>${escapeHtml(currentReason || "")}</textarea></div><p class="form-error" id="rejection-reason-error" role="alert"></p><div class="form-actions"><button class="button button-secondary" type="button" data-action="cancel-reject">Cancel</button><button class="button button-danger" type="submit">Save rejection</button></div></form>`;
      document.body.append(dialog);
      dialog.addEventListener("click", event => { if (event.target === dialog) { dialog.close(); resolve(null); } });
      dialog.querySelector('[data-action="cancel-reject"]').addEventListener("click", () => { dialog.close(); resolve(null); });
      dialog.querySelector("form").addEventListener("submit", event => {
        event.preventDefault();
        const reason = dialog.querySelector("#rejection-reason-input").value.trim();
        if (!reason) { dialog.querySelector("#rejection-reason-error").textContent = "Please provide a rejection reason."; return; }
        dialog.close();
        resolve(reason);
      });
      dialog.addEventListener("close", () => dialog.remove(), { once: true });
      dialog.showModal();
      dialog.querySelector("textarea")?.focus();
    });
  }

  function showRejectedReasonPopupForStudent() {
    const user = currentProfile();
    const mine = applications().filter(a => a.studentId === user.studentId && normalizeStatus(a.status) === "Rejected" && a.rejectionReason);
    if (!mine.length) return;
    const seen = readStore(REJECTION_SEEN_KEY, {});
    const unseen = mine.filter(a => !seen[a.id]);
    if (!unseen.length) return;
    const app = unseen[0];
    seen[app.id] = true;
    writeStore(REJECTION_SEEN_KEY, seen);
    openDialog(`<div class="section-head"><h2>Application rejected</h2><button class="button button-secondary button-small" type="button" data-action="close-dialog">Close</button></div><p class="item-meta"><strong>${escapeHtml(app.scholarship)}</strong> (${escapeHtml(app.id)})</p><div class="reason-box"><strong>Rejected reason:</strong> ${escapeHtml(app.rejectionReason)}</div><p class="field-help" style="margin-top:12px">You may review the reason, prepare corrected requirements/events photos, and contact the scholarship office if needed.</p>`, "reason-modal");
  }

  async function signOut() {
    const role = expectedRole;
    if (window.iskolarBackend && window.iskolarBackend.enabled) {
      try { await window.iskolarBackend.signOut(); }
      catch (error) { console.error("Backend sign-out failed.", error); showToast("Sign-out failed. Check your connection and try again."); return; }
    }
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem("userRole");
    window.location.href = role === "admin" ? "admin-login.html" : "student-login.html";
  }

  function bindForms() {
    document.querySelectorAll("form[data-form]").forEach(form => form.addEventListener("submit", async event => {
      event.preventDefault();
      const formType = form.dataset.form;
      const formData = new FormData(form);

      if (formType === "role-select") {
        location.href = formData.get("role") === "admin" ? "admin-login.html" : "student-login.html";
        return;
      }

      if (formType === "login") {
        const identifier = String(formData.get("identifier") || "").trim();
        const password = String(formData.get("password") || "");
        const role = form.dataset.loginRole;
        const errorEl = document.getElementById("login-error");
        if (!identifier || !password) { errorEl.textContent = "Enter your email/Student ID and password to continue."; return; }
        if (window.iskolarBackend && window.iskolarBackend.enabled) {
          try { await window.iskolarBackend.signIn(identifier, password, role); }
          catch (error) { console.error("Backend sign-in failed.", error); errorEl.textContent = error.message || "Unable to sign in. Check your credentials and try again."; return; }
          location.href = role === "admin" ? "admin-dashboard.html" : "student-dashboard.html";
          return;
        }
        if (role === "student") {
          const student = { role: "student", name: "Student", id: identifier, studentId: identifier, course: "", email: "", phone: "" };
          if (!writeStore(SESSION_KEY, student)) return;
          localStorage.setItem("userRole", "student");
          window.location.href = "student-dashboard.html";
          return;
        }
        const previewUser = { role: "admin", name: identifier.split("@")[0].replace(/[._-]+/g, " ").trim() || "Staff / Admin", id: identifier, email: identifier };
        if (!writeStore(SESSION_KEY, previewUser)) return;
        localStorage.setItem("userRole", "admin");
        location.href = "admin-dashboard.html";
        return;
      }

      if (formType === "profile") {
        const profileError = document.getElementById("profile-error");
        const updated = Object.fromEntries(formData.entries());
        const phone = normalizeDigits(updated.phone);
        if (!isValidContact11(phone)) { profileError.textContent = "Contact number must be exactly 11 digits."; return; }
        const profile = Object.assign({}, currentProfile(), updated, { phone, studentId: String(updated.studentId || "").trim() });
        if (!writeStore(PROFILE_KEY, profile)) return;
        const storedSession = session();
        if (storedSession) writeStore(SESSION_KEY, Object.assign({}, storedSession, { name: profile.name, studentId: profile.studentId, id: profile.studentId, email: profile.email, course: profile.course, year: profile.year, campus: profile.campus, phone: profile.phone }));
        showToast("Profile details saved.");
        window.setTimeout(() => location.reload(), 500);
        return;
      }

      if (formType === "application") {
        const errors = document.getElementById("application-error");
        const chosenProgram = scholarships().find(item => item.id === formData.get("program"));
        if (!chosenProgram) { errors.textContent = "Choose a valid scholarship program."; return; }
        const student = String(formData.get("student") || "").trim();
        const studentId = String(formData.get("studentId") || currentProfile().studentId).trim();
        const course = String(formData.get("course") || "").trim();
        const email = String(formData.get("email") || "").trim();
        const phone = normalizeDigits(formData.get("phone"));
        if (!student || !studentId || !course || !email || !phone) { errors.textContent = "Complete your name, Student ID, course, email, and 11-digit contact number."; return; }
        if (!isValidContact11(phone)) { errors.textContent = "Contact number must be exactly 11 digits."; return; }
        const requiredDocs = Array.from(form.querySelector('[name="documents"]').files || []);
        const eventPhotos = Array.from(form.querySelector('[name="eventPhotos"]').files || []);
        const allFiles = [...requiredDocs.map(file => ({ file, category: "Requirement document" })), ...eventPhotos.map(file => ({ file, category: "Events photo" }))];
        if (requiredDocs.length === 0) { errors.textContent = "Attach at least one required document file."; return; }
        // Checklist enforcement
        const checklistInputs = Array.from(document.querySelectorAll("#application-checklist [data-required='true']"));
        updateChecklistState();
        if (checklistInputs.some(input => !input.checked)) { errors.textContent = "Complete all application checklist items before submitting."; return; }

        const state = applicationState();
        const records = state.records;
        const applicationId = createApplicationId(records);
        const applicantFolderId = `applicant-${encodeURIComponent(studentId)}`;
        const uploadedAt = new Date().toISOString();

        let documents;
        if (window.iskolarBackend && window.iskolarBackend.enabled) {
          documents = allFiles.map(({ file, category }) => ({ applicationId, name: file.name, size: file.size, type: file.type || "application/octet-stream", uploadedAt, category }));
        } else {
          try {
            documents = await Promise.all(allFiles.map(async ({ file, category }) => {
              const type = file.type || (/\.png$/i.test(file.name) ? "image/png" : /\.(jpe?g)$/i.test(file.name) ? "image/jpeg" : "application/pdf");
              return { applicationId, name: file.name, size: file.size, type, uploadedAt, category, base64: await readFileAsBase64(file) };
            }));
          } catch (error) {
            console.error("Unable to read uploaded files.", error);
            errors.textContent = "One or more files could not be read. Please choose the files again and retry.";
            return;
          }
        }

        const newApplication = {
          id: applicationId,
          studentId,
          applicantFolderId,
          student,
          course,
          email,
          phone,
          scholarship: chosenProgram.name,
          status: "Pending",
          rejectionReason: "",
          submitted: new Date().toISOString().slice(0, 10),
          submittedAt: uploadedAt,
          notes: String(formData.get("notes") || "").trim()
        };

        if (window.iskolarBackend && window.iskolarBackend.enabled) {
          try { await window.iskolarBackend.submitApplication(newApplication, allFiles.map(x => x.file)); }
          catch (error) { console.error("Backend submission failed.", error); errors.textContent = error.message || "Your application could not be saved. Check your connection and try again."; return; }
          location.href = "status-tracking.html";
          return;
        }

        const applicantFolder = state.applicantFolders[applicantFolderId] || { id: applicantFolderId, studentId, applicant: student, files: [] };
        applicantFolder.applicant = student;
        applicantFolder.files.push(...documents.map(document => Object.assign({}, document, { status: "Pending" })));
        state.applicantFolders[applicantFolderId] = applicantFolder;
        records.unshift(newApplication);
        if (!saveApplicationState(state)) return;
        location.href = "status-tracking.html";
        return;
      }

      if (formType === "student-account") {
        const user = session();
        if (!user || user.role !== "admin") return;
        const values = Object.fromEntries(formData.entries());
        const errorEl = document.getElementById("student-account-error");
        const studentId = String(values.studentId || "").trim();
        const phone = normalizeDigits(values.phone);
        if (phone && !isValidContact11(phone)) { errorEl.textContent = "Contact number must be exactly 11 digits if provided."; return; }
        const records = studentAccounts();
        records.unshift({ studentId, name: String(values.name || "").trim(), email: String(values.email || "").trim(), course: String(values.course || "").trim(), phone, status: "Active" });
        if (writeStore(STUDENTS_KEY, records)) { showToast("Student record added and saved locally."); render(); }
        return;
      }

      if (formType === "scholarship") {
        const user = session();
        if (!user || user.role !== "admin") return;
        const values = Object.fromEntries(formData.entries());
        const updated = scholarships();
        updated.unshift({ id: `staff-${Date.now()}`, name: String(values.name || "").trim(), sponsor: String(values.sponsor || "").trim(), category: values.category, deadline: values.deadline, amount: String(values.amount || "").trim(), description: String(values.description || "").trim(), requirements: String(values.description || "").split(/\r?\n/).map(line => line.trim()).filter(Boolean).slice(0, 12) });
        if (writeStore(SCHOLARSHIPS_KEY, updated)) { showToast("Scholarship opportunity published."); form.reset(); }
        return;
      }

      if (formType === "announcement") {
        const user = session();
        if (!user || user.role !== "admin") return;
        const values = Object.fromEntries(formData.entries());
        const updated = announcements();
        updated.unshift({ title: String(values.title || "").trim(), body: String(values.body || "").trim(), date: new Date().toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" }) });
        if (writeStore(ANNOUNCEMENTS_KEY, updated)) { showToast("Announcement published."); form.reset(); }
        return;
      }

      if (formType === "payout") {
        const user = session();
        if (!user || user.role !== "admin") return;
        const values = Object.fromEntries(formData.entries());
        const schedules = payoutSchedules();
        const existing = values.id ? schedules.find(item => item.id === values.id) : null;
        const schedule = { id: existing ? existing.id : `payout-${Date.now()}`, program: String(values.program || "").trim(), date: values.date, venue: String(values.venue || "").trim(), details: String(values.details || "").trim(), status: existing ? existing.status : "Scheduled" };
        if (existing) Object.assign(existing, schedule); else schedules.unshift(schedule);
        if (writeStore(PAYOUTS_KEY, schedules)) { showToast(existing ? "Payout schedule updated." : "Payout schedule added."); render(); }
        return;
      }
    }));
  }

  let actionsBound = false;
  function bindActions() {
    if (actionsBound) return;
    actionsBound = true;

    document.addEventListener("click", async event => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const action = button.dataset.action;

      if (action === "menu") {
        const sidebar = document.getElementById("site-sidebar");
        if (!sidebar) return;
        const shouldOpen = !sidebar.classList.contains("is-open");
        sidebar.classList.toggle("is-open", shouldOpen);
        document.querySelectorAll('[data-action="menu"]').forEach(toggle => {
          toggle.setAttribute("aria-expanded", String(shouldOpen));
          toggle.setAttribute("aria-label", shouldOpen ? "Close navigation menu" : "Open navigation menu");
        });
      }
      if (action === "notifications") {
        const panel = document.getElementById("notification-panel");
        if (!panel) return;
        panel.hidden = !panel.hidden;
        button.setAttribute("aria-expanded", String(!panel.hidden));
        if (!panel.hidden) panel.querySelector("a,button")?.focus();
      }
      if (action === "logout") { event.preventDefault(); await signOut(); }
      if (action === "apply") location.href = `application.html?program=${encodeURIComponent(button.dataset.id)}`;
      if (action === "review-application") reviewApplication();
      if (action === "edit-application") {
        button.closest("dialog")?.close();
        document.getElementById("application-program")?.focus();
      }
      if (action === "confirm-application") {
        button.closest("dialog")?.close();
        document.querySelector('[data-form="application"]')?.requestSubmit();
      }
      if (action === "view-application") {
        const record = applications().find(item => item.id === button.dataset.id);
        if (record) await showApplicationDetails(record, (session() || {}).role === "admin");
      }
      if (action === "view-student-profile") { showStudentProfile(button.dataset.studentId); }
      if (action === "close-dialog") button.closest("dialog")?.close();
      if (action === "preview-document") {
        const record = applications().find(item => item.id === button.dataset.id);
        const fileRecord = record && applicationDocuments(record)[Number(button.dataset.fileIndex)];
        if (fileRecord) showPreviewModal(`Preview: ${fileRecord.name}`, filePreviewUrl(fileRecord), fileRecord.type, fileRecord.name);
      }
      if (action === "preview-selected") {
        const input = document.getElementById(button.dataset.input);
        const file = input && input.files ? input.files[Number(button.dataset.index)] : null;
        if (file) {
          const url = URL.createObjectURL(file);
          showPreviewModal(`Preview: ${file.name}`, url, file.type, file.name);
          // URL revoked when dialog removed? simple best-effort timeout
          window.setTimeout(() => URL.revokeObjectURL(url), 60000);
        }
      }
      if (action === "download-document") await downloadApplicationDocument(button.dataset.id, button.dataset.fileIndex);
      if (action === "export") exportApplications();
      if (action === "export-report") exportActiveScholarshipReport();
      if (action === "generate-report") { showToast("Active-scholarship report generated."); render(); }
      if (action === "toggle-student") {
        const user = session();
        if (!user || user.role !== "admin") return;
        const records = studentAccounts();
        const student = records.find(item => item.studentId === button.dataset.id);
        if (!student) return;
        student.status = student.status === "Active" ? "Inactive" : "Active";
        if (writeStore(STUDENTS_KEY, records)) render();
      }
      if (action === "edit-payout") {
        const schedules = payoutSchedules();
        const schedule = button.dataset.id ? schedules.find(item => item.id === button.dataset.id) : schedules[Number(button.dataset.index)];
        const form = document.querySelector('[data-form="payout"]');
        if (!schedule || !form) return;
        form.elements.id.value = schedule.id || "";
        form.elements.program.value = schedule.program;
        form.elements.date.value = schedule.date;
        form.elements.venue.value = schedule.venue;
        form.elements.details.value = schedule.details || "";
        form.scrollIntoView({ behavior: "smooth", block: "center" });
        form.elements.program.focus();
        showToast("Editing payout schedule. Save to apply changes.");
      }
      if (action === "remove-payout") {
        const schedules = payoutSchedules();
        const index = Number(button.dataset.index);
        if (!Number.isInteger(index) || !schedules[index]) return;
        if (window.confirm(`Remove the payout schedule for ${schedules[index].program}?`)) {
          schedules.splice(index, 1);
          if (writeStore(PAYOUTS_KEY, schedules)) render();
        }
      }
      if (action === "focus-payout-form") {
        document.getElementById("payout-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
        document.getElementById("payout-program")?.focus();
      }
      if (action === "reset-payout-form") {
        const form = document.getElementById("payout-form");
        if (form) { form.reset(); if (form.elements.id) form.elements.id.value = ""; }
      }
    });

    document.addEventListener("change", async event => {
      const target = event.target;
      if (target && target.dataset && target.dataset.action === "decision") {
        const user = session();
        if (!user || user.role !== "admin") { showToast("Only authorized Admin / Staff can change decisions."); render(); return; }
        const state = applicationState();
        const record = state.records.find(item => item.id === target.dataset.id);
        if (!record) { showToast("Application not found."); return; }
        const newStatus = normalizeStatus(target.value);
        const oldStatus = normalizeStatus(record.status);
        if (newStatus === oldStatus) return;
        let reason = record.rejectionReason || "";
        if (newStatus === "Rejected") {
          const entered = await askRejectionReason(reason);
          if (entered == null) { target.value = oldStatus; return; }
          reason = entered;
        } else {
          reason = "";
        }
        if (window.iskolarBackend && window.iskolarBackend.enabled) {
          try {
            await window.iskolarBackend.updateStatus(record.id, newStatus, reason);
            showToast(`Application ${record.id} marked as ${newStatus}.`);
            render();
          } catch (error) {
            console.error("Backend status update failed.", error);
            showToast(error.message || "Status could not be updated.");
            target.value = oldStatus;
          }
          return;
        }
        record.status = newStatus;
        record.rejectionReason = reason;
        const folder = state.applicantFolders[record.applicantFolderId];
        if (folder && Array.isArray(folder.files)) folder.files.forEach(file => { if (file.applicationId === record.id) file.status = newStatus; });
        if (saveApplicationState(state)) {
          showToast(`Application ${record.id} marked as ${newStatus}.`);
          render();
        } else {
          target.value = oldStatus;
        }
        return;
      }
      if (target && (target.dataset.filter === "admin-status" || target.dataset.filter === "admin-program")) filterAdminRows();
      if (target && target.dataset.filter === "scholarship-category") filterScholarships();
      if (target && (target.id === "application-documents" || target.id === "application-event-photos")) renderSelectedFiles();
      if (target && target.id === "application-program") refreshChecklistForProgram(target.value);
      if (target && target.matches("[data-checklist-item]")) updateChecklistState();
    });

    document.addEventListener("input", event => {
      const target = event.target;
      if (!target) return;
      if (target.dataset.filter === "admin-search" || target.dataset.filter === "admin-status" || target.dataset.filter === "admin-program") filterAdminRows();
      if (target.dataset.filter === "scholarship-search" || target.dataset.filter === "scholarship-category") filterScholarships();
      if (target.id === "applicant-phone" || target.id === "profile-phone") {
        target.value = normalizeDigits(target.value).slice(0, 11);
        updateChecklistState();
      }
      if (["applicant-name","applicant-course","applicant-email","applicant-student-id"].includes(target.id)) updateChecklistState();
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        const panel = document.getElementById("notification-panel");
        if (panel && !panel.hidden) { panel.hidden = true; document.querySelector('[data-action="notifications"]')?.setAttribute("aria-expanded", "false"); }
        const sidebar = document.getElementById("site-sidebar");
        if (sidebar && sidebar.classList.contains("is-open")) {
          sidebar.classList.remove("is-open");
          document.querySelectorAll('[data-action="menu"]').forEach(toggle => { toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Open navigation menu"); });
        }
      }
    });
  }

  function filterAdminRows() {
    const search = (document.getElementById("admin-search")?.value || "").trim().toLowerCase();
    const status = document.getElementById("admin-status")?.value || "";
    const program = document.getElementById("admin-program")?.value || "";
    document.querySelectorAll("[data-application-row]").forEach(row => {
      const studentId = String(row.dataset.studentId || "").toLowerCase();
      const matchesText = !search || studentId.includes(search);
      row.hidden = !(matchesText && (!status || row.dataset.status === status) && (!program || row.dataset.scholarship === program));
    });
  }

  function filterScholarships() {
    const search = (document.getElementById("scholarship-search")?.value || "").trim().toLowerCase();
    const category = document.getElementById("scholarship-category")?.value || "";
    document.querySelectorAll("[data-scholarship-card]").forEach(card => {
      const text = `${card.dataset.name || ""} ${card.dataset.sponsor || ""}`.toLowerCase();
      card.hidden = !((!search || text.includes(search)) && (!category || card.dataset.category === category));
    });
  }

  async function downloadApplicationDocument(applicationId, fileIndex) {
    const user = session();
    if (!user || user.role !== "admin") { showToast("Only Admin / Staff can download applicant documents."); return; }
    const record = applications().find(item => item.id === applicationId);
    const index = Number(fileIndex);
    const fileRecord = record && applicationDocuments(record)[index];
    if (!fileRecord || !Number.isInteger(index) || index < 0 || (!fileRecord.base64 && !fileRecord.storagePath && !fileRecord.signedUrl)) {
      showToast("The original file is not available for download.");
      return;
    }
    try {
      let blob;
      if (fileRecord.storagePath && window.iskolarBackend && window.iskolarBackend.enabled) {
        const signedUrl = await window.iskolarBackend.downloadUrl(fileRecord);
        const response = await fetch(signedUrl);
        if (!response.ok) throw new Error(`Download failed with status ${response.status}.`);
        blob = await response.blob();
      } else if (fileRecord.base64) {
        const binary = atob(fileRecord.base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        blob = new Blob([bytes], { type: fileRecord.type || "application/octet-stream" });
      } else {
        const response = await fetch(fileRecord.signedUrl);
        blob = await response.blob();
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = String(fileRecord.name || "requirement").split(/[\\/]/).pop() || "requirement";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error("Unable to download document.", error);
      showToast("The selected file could not be prepared for download.");
    }
  }

  function exportApplications() {
    const rows = applications();
    const columns = ["id", "student", "studentId", "course", "email", "phone", "scholarship", "submitted", "status", "rejectionReason"];
    const csv = [columns.join(","), ...rows.map(row => columns.map(key => `"${String(row[key] || "").replace(/"/g, '""')}"`).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = "iskolar-marsu-applicant-records.csv"; link.click();
    URL.revokeObjectURL(url);
  }

  function exportActiveScholarshipReport() {
    const report = buildActiveScholarshipReport();
    const columns = ["scholarship", "sponsor", "category", "deadline", "active", "totalApplications", "pending", "approved", "rejected"];
    const rows = report.rows.map(r => ({
      scholarship: r.program.name, sponsor: r.program.sponsor || "", category: r.program.category || "", deadline: r.program.deadline || "",
      active: r.active ? "Yes" : "No", totalApplications: r.counts.total, pending: r.counts.pending, approved: r.counts.approved, rejected: r.counts.rejected
    }));
    const csv = [columns.join(","), ...rows.map(row => columns.map(key => `"${String(row[key] ?? "").replace(/"/g, '""')}"`).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = "active-scholarship-report.csv"; link.click();
    URL.revokeObjectURL(url);
    showToast("Active-scholarship report exported.");
  }

  function render() {
    const user = session();
    const publicPages = ["landing", "login", "student-login", "admin-login", "register"];
    const studentPages = ["student-dashboard", "scholarships", "application", "profile", "tracking", "status-tracking", "announcements", "payouts"];
    const adminPages = ["admin-dashboard", "admin-payouts", "admin-reports"];

    if (adminPages.includes(page) && (!user || user.role !== "admin")) { location.replace(user && user.role === "student" ? "student-dashboard.html" : "admin-login.html"); return; }
    if (studentPages.includes(page) && (!user || user.role !== "student")) { location.replace(user && user.role === "admin" ? "admin-dashboard.html" : "student-login.html"); return; }
    if (publicPages.includes(page) && user && ["login", "student-login", "admin-login"].includes(page)) {
      location.replace(user.role === "admin" ? "admin-dashboard.html" : "student-dashboard.html"); return;
    }

    let html = "";
    switch (page) {
      case "landing": html = renderLanding(); break;
      case "login": html = renderRoleSelect(); break;
      case "student-login": html = renderLogin(false); break;
      case "admin-login": html = renderLogin(true); break;
      case "register": html = renderRegistration(); break;
      case "student-dashboard": html = renderStudentDashboard(); break;
      case "admin-dashboard": html = renderAdminDashboard(); break;
      case "admin-payouts": html = renderAdminPayouts(); break;
      case "admin-reports": html = renderAdminReports(); break;
      case "scholarships": html = renderScholarships(); break;
      case "application": html = renderApplication(); break;
      case "profile": html = renderProfile(); break;
      case "tracking":
      case "status-tracking": html = renderTracking(); break;
      case "announcements": html = renderAnnouncements(); break;
      case "payouts": html = renderPayouts(); break;
      default: html = renderLanding();
    }

    document.getElementById("app").innerHTML = publicPages.includes(page) ? html : shell(html, expectedRole === "admin" ? "admin" : "student");
    document.querySelectorAll("[data-marsu-logo]").forEach(image => {
      image.addEventListener("error", () => { image.replaceWith(Object.assign(document.createElement("span"), { className: "avatar", textContent: "M" })); }, { once: true });
    });
    bindForms();
    bindActions();
    applicationSnapshot = localStorage.getItem(APPLICATIONS_KEY) || "";
    if (page === "application") { renderSelectedFiles(); updateChecklistState(); }
    if ((page === "tracking" || page === "status-tracking" || page === "student-dashboard") && user && user.role === "student") {
      window.setTimeout(showRejectedReasonPopupForStudent, 250);
    }
  }

  async function refreshApplicationView() {
    const latestSnapshot = localStorage.getItem(APPLICATIONS_KEY) || "";
    if (latestSnapshot === applicationSnapshot) return;
    applicationSnapshot = latestSnapshot;
    if (["admin-dashboard", "student-dashboard", "tracking", "status-tracking", "admin-reports"].includes(page)) render();
  }

  window.addEventListener("storage", event => { if (event.key === APPLICATIONS_KEY) refreshApplicationView(); });
  window.addEventListener("focus", refreshApplicationView);

  render();
})();

/* ==========================================================================
   CarePulse Hospital — Doctor Appointment Management System
   Layered Application Logic:
     1. Data & Persistence Layer (localStorage + safe migration)
     2. UI Helpers (Theme, Toast, Modal, Navigation)
     3. Auth & Session Layer
     4. Layer 1: Public Hospital Website Renderers
     5. Layer 2: Admin / Doctor / Patient Dashboards
   ========================================================================== */

'use strict';

/* *********************** 1. DATA & PERSISTENCE LAYER ********************** */
const LS_KEY = 'dam_system_v1';
const THEME_KEY = 'dam_theme_v1';

const ALL_SLOTS = [
  '09:00-09:30', '09:30-10:00', '10:00-10:30', '10:30-11:00',
  '11:00-11:30', '11:30-12:00', '14:00-14:30', '14:30-15:00',
  '15:00-15:30', '15:30-16:00'
];

const MED_CATEGORIES = [
  'All', 'Antibiotic', 'Pain Relief', 'Cardiac',
  'Diabetes', 'Vitamins', 'Dermatology', 'Respiratory'
];

function createDefaultMedicines() {
  return [
    { id: 1, name: 'Amoxicillin 500mg', category: 'Antibiotic', form: 'Capsule', price: 145, stock: 64, expiry: '2027-08', rx: 'Yes', desc: 'Broad-spectrum bacterial infection treatment' },
    { id: 2, name: 'Paracetamol 650mg', category: 'Pain Relief', form: 'Tablet', price: 35, stock: 180, expiry: '2028-01', rx: 'No', desc: 'Fever reducer and mild-to-moderate pain relief' },
    { id: 3, name: 'Atorvastatin 10mg', category: 'Cardiac', form: 'Tablet', price: 210, stock: 12, expiry: '2027-05', rx: 'Yes', desc: 'Cholesterol management and cardiovascular support' },
    { id: 4, name: 'Metformin 500mg', category: 'Diabetes', form: 'Tablet', price: 95, stock: 92, expiry: '2027-11', rx: 'Yes', desc: 'Blood glucose control for Type 2 diabetes' },
    { id: 5, name: 'Vitamin D3 60K', category: 'Vitamins', form: 'Softgel', price: 120, stock: 48, expiry: '2028-03', rx: 'No', desc: 'Bone health and immunity supplementation' },
    { id: 6, name: 'Hydrocortisone Cream 1%', category: 'Dermatology', form: 'Cream', price: 110, stock: 8, expiry: '2027-04', rx: 'No', desc: 'Relieves skin irritation, rash, and itching' },
    { id: 7, name: 'Salbutamol Inhaler', category: 'Respiratory', form: 'Inhaler', price: 265, stock: 0, expiry: '2027-09', rx: 'Yes', desc: 'Fast-acting bronchodilator for asthma relief' },
    { id: 8, name: 'Ibuprofen 400mg', category: 'Pain Relief', form: 'Tablet', price: 52, stock: 115, expiry: '2027-12', rx: 'No', desc: 'Anti-inflammatory relief for pain and swelling' }
  ];
}

function createDefaultMaintenance() {
  const d = today();
  return [
    { id: 1, unit: 'ICU Wing — Beds 1 to 12', department: 'Critical Care', category: 'Ward / Bed', priority: 'High', status: 'Operational', team: 'Facility Ops A', notes: 'All ventilators and monitors verified.', updated: d },
    { id: 2, unit: 'MRI Scanner Room 2', department: 'Radiology', category: 'Equipment', priority: 'Critical', status: 'Under Maintenance', team: 'Biomed Team B', notes: 'Coil calibration in progress; Room 1 active.', updated: d },
    { id: 3, unit: 'Central HVAC Chiller Unit', department: 'Infrastructure', category: 'HVAC / Power', priority: 'Medium', status: 'Scheduled', team: 'Engineering Team', notes: 'Quarterly filter & pressure check scheduled.', updated: d },
    { id: 4, unit: 'Emergency Trauma Bay', department: 'Emergency', category: 'Emergency', priority: 'High', status: 'Operational', team: 'ER Response Desk', notes: '24/7 ambulance bay and triage ready.', updated: d },
    { id: 5, unit: 'Backup Diesel Generator #2', department: 'Utilities', category: 'HVAC / Power', priority: 'Medium', status: 'Resolved', team: 'Power Systems', notes: 'Load transfer test completed cleanly.', updated: d },
    { id: 6, unit: 'Pharmacy Cold Chain Unit', department: 'Pharmacy', category: 'Equipment', priority: 'High', status: 'Operational', team: 'Biomed Team A', notes: 'Temperature steady at 4.0°C for vaccines.', updated: d }
  ];
}

function createDefaultDoctorsExtra() {
  return [
    { name: 'Dr. R Nair', specialty: 'Cardiology', exp: 14, rating: 4.9, locality: 'Jaipur', fee: 800, hours: '09:00 - 15:00', username: 'drrnair', password: 'pass123' },
    { name: 'Dr. M Verma', specialty: 'Pediatrics', exp: 10, rating: 4.8, locality: 'Malviya Nagar', fee: 550, hours: '10:00 - 16:00', username: 'drmverma', password: 'pass123' },
    { name: 'Dr. S Kulkarni', specialty: 'Orthopedics', exp: 12, rating: 4.9, locality: 'Vaishali Nagar', fee: 700, hours: '09:30 - 15:30', username: 'drskulkarni', password: 'pass123' }
  ];
}

function createDefaultSupportTickets() {
  return [
    { id: 1, patient_id: null, name: 'Ananya Mehta', contact: '+91 98290-11223', topic: '24/7 Emergency Info', urgency: 'High', message: 'Confirming 24-hour emergency bed & ECG availability tonight.', status: 'Open', date: today() }
  ];
}

function loadState() {
  const raw = localStorage.getItem(LS_KEY);
  let state;
  if (raw) {
    try {
      state = JSON.parse(raw);
    } catch {
      state = null;
    }
  }
  if (!state) {
    state = {
      admins: [{ id: 1, username: 'admin', password: 'admin123' }],
      doctors: [
        { id: 1, name: 'Dr. A Sharma', specialty: 'Dermatology', exp: 11, rating: 4.9, locality: 'Jaipur', fee: 600, hours: '09:00 - 16:00', username: 'drasharma', password: 'pass123' }
      ],
      patients: [],
      appointments: [],
      treatments: [],
      feedback: [],
      medicines: createDefaultMedicines(),
      maintenance: createDefaultMaintenance(),
      medRequests: [],
      supportTickets: createDefaultSupportTickets(),
      seq: { doctor: 2, patient: 1, appt: 1, treat: 1, fb: 1, med: 9, maint: 7, medReq: 1, support: 2 },
      _seededV2: false
    };
  }
  migrateState(state);
  localStorage.setItem(LS_KEY, JSON.stringify(state));
  return state;
}

function migrateState(state) {
  state.admins = Array.isArray(state.admins) && state.admins.length ? state.admins : [{ id: 1, username: 'admin', password: 'admin123' }];
  state.doctors = Array.isArray(state.doctors) ? state.doctors : [];
  state.patients = Array.isArray(state.patients) ? state.patients : [];
  state.appointments = Array.isArray(state.appointments) ? state.appointments : [];
  state.treatments = Array.isArray(state.treatments) ? state.treatments : [];
  state.feedback = Array.isArray(state.feedback) ? state.feedback : [];

  if (!Array.isArray(state.medicines)) state.medicines = createDefaultMedicines();
  if (!Array.isArray(state.maintenance)) state.maintenance = createDefaultMaintenance();
  if (!Array.isArray(state.medRequests)) state.medRequests = [];
  if (!Array.isArray(state.supportTickets)) state.supportTickets = createDefaultSupportTickets();

  state.seq = state.seq || {};
  state.seq.doctor = Math.max(state.seq.doctor || 1, nextSeq(state.doctors));
  state.seq.patient = Math.max(state.seq.patient || 1, nextSeq(state.patients));
  state.seq.appt = Math.max(state.seq.appt || 1, nextSeq(state.appointments));
  state.seq.treat = Math.max(state.seq.treat || 1, nextSeq(state.treatments));
  state.seq.fb = Math.max(state.seq.fb || 1, nextSeq(state.feedback));
  state.seq.med = Math.max(state.seq.med || 1, nextSeq(state.medicines));
  state.seq.maint = Math.max(state.seq.maint || 1, nextSeq(state.maintenance));
  state.seq.medReq = Math.max(state.seq.medReq || 1, nextSeq(state.medRequests));
  state.seq.support = Math.max(state.seq.support || 1, nextSeq(state.supportTickets));

  // Ensure existing doctors have fee, hours, exp & rating fields
  state.doctors.forEach(d => {
    if (d.fee == null) d.fee = 600;
    if (!d.hours) d.hours = '09:00 - 16:00';
    if (d.exp == null) d.exp = 10;
    if (d.rating == null) d.rating = 4.9;
  });

  // One-time upgrade: enrich default single-doctor seed with 3 specialists
  if (!state._seededV2) {
    if (state.doctors.length === 1 && state.doctors[0].username === 'drasharma') {
      createDefaultDoctorsExtra().forEach(doc => {
        if (!state.doctors.some(x => x.username === doc.username)) {
          state.doctors.push({ id: state.seq.doctor++, ...doc });
        }
      });
    }
    state._seededV2 = true;
  }
}

function nextSeq(list) {
  if (!list || !list.length) return 1;
  return Math.max(...list.map(x => Number(x.id) || 0)) + 1;
}

function saveState() {
  localStorage.setItem(LS_KEY, JSON.stringify(DB));
  refreshPublicLayer();
}

let DB = loadState();
let SESSION = { role: null, id: null };
let CURRENT_LAYER = 'public'; // 'public' | 'dashboard'
let ACTIVE_PUB_MED_CAT = 'All';
let PENDING_BOOK_DOCTOR_ID = null;

/* *********************** 2. UI INFRASTRUCTURE LAYER *********************** */
const SUN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
const MOON_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(THEME_KEY, next);
  const icon = document.getElementById('themeIcon');
  const label = document.getElementById('themeLabel');
  if (icon && label) {
    icon.innerHTML = next === 'dark' ? SUN_ICON : MOON_ICON;
    label.textContent = next === 'dark' ? 'Light' : 'Dark';
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

function toast(message, type = 'info') {
  const box = document.getElementById('toastContainer');
  if (!box) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${escapeHtml(message)}</span>`;
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all .2s ease';
    setTimeout(() => el.remove(), 220);
  }, 3200);
}

function openModal(title, htmlContent) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = htmlContent;
  document.getElementById('appModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('appModal').classList.add('hidden');
  document.getElementById('modalBody').innerHTML = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

function setLayerUI(layer) {
  CURRENT_LAYER = layer;
  const pub = document.getElementById('publicLayer');
  const dash = document.getElementById('dashboardLayer');
  const ind = document.getElementById('layerIndicator');
  const btnDash = document.getElementById('btnGoDashboard');
  const btnWeb = document.getElementById('btnGoWebsite');
  const nav = document.querySelector('.main-nav');

  if (layer === 'dashboard' && SESSION.role) {
    pub.classList.add('hidden');
    dash.classList.remove('hidden');
    ind.classList.add('layer-2');
    ind.innerHTML = '<span class="layer-dot"></span>Layer 2 • Portal';
    btnDash.classList.add('hidden');
    btnWeb.classList.remove('hidden');
    if (nav) nav.classList.add('hidden');
    document.getElementById('dashDateLabel').textContent = `Today: ${today()}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    CURRENT_LAYER = 'public';
    dash.classList.add('hidden');
    pub.classList.remove('hidden');
    ind.classList.remove('layer-2');
    ind.innerHTML = '<span class="layer-dot"></span>Layer 1 • Website';
    btnWeb.classList.add('hidden');
    btnDash.classList.toggle('hidden', !SESSION.role);
    if (nav) nav.classList.remove('hidden');
    refreshPublicLayer();
  }
}

function openWebsiteLayer() {
  setLayerUI('public');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openDashboardLayer() {
  if (!SESSION.role) {
    openWebsiteLayer();
    scrollToSection('authSection');
    return;
  }
  setLayerUI('dashboard');
  showRolePanel(SESSION.role);
}

function goHome() {
  if (CURRENT_LAYER === 'dashboard') {
    openWebsiteLayer();
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function scrollToSection(id) {
  if (CURRENT_LAYER !== 'public') {
    setLayerUI('public');
  }
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.querySelectorAll('.nav-link').forEach(link => {
      const target = link.getAttribute('data-nav');
      const map = {
        home: 'heroSection',
        services24: 'services24Section',
        doctors: 'doctorsSection',
        medicines: 'medicinesSection',
        maintenance: 'maintenanceSection',
        support: 'supportSection',
        patients: 'patientsSection',
        portal: 'authSection'
      };
      link.classList.toggle('active', map[target] === id);
    });
  }, 40);
}

function setActiveTab(panelId, tabId) {
  document.querySelectorAll(`#${panelId} .tabs .btn`).forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
  });
}

/* ************************* 3. AUTH & SESSION LAYER ************************ */
function currentAdmin() { return DB.admins.find(a => a.id === SESSION.id); }
function currentDoctor() { return DB.doctors.find(d => d.id === SESSION.id); }
function currentPatient() { return DB.patients.find(p => p.id === SESSION.id); }

function setWho() {
  const who = document.getElementById('whoami');
  const btnLogout = document.getElementById('btnLogout');
  const btnDash = document.getElementById('btnGoDashboard');
  if (!SESSION.role) {
    who.textContent = 'Guest';
    btnLogout.classList.add('hidden');
    btnDash.classList.add('hidden');
    return;
  }
  if (SESSION.role === 'admin') {
    who.textContent = `Admin: ${currentAdmin().username}`;
  } else if (SESSION.role === 'doctor') {
    who.textContent = `${currentDoctor().name}`;
  } else if (SESSION.role === 'patient') {
    who.textContent = `Patient: ${currentPatient().name}`;
  }
  btnLogout.classList.remove('hidden');
  if (CURRENT_LAYER === 'public') btnDash.classList.remove('hidden');
}

function showRolePanel(role) {
  ['adminPanel', 'doctorPanel', 'patientPanel'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  const sub = document.getElementById('dashboardSubtitle');
  if (role === 'admin') {
    document.getElementById('adminPanel').classList.remove('hidden');
    sub.textContent = 'Administrator Workspace';
    renderAdminKpis();
    showAdminTab('tabDoctors');
  } else if (role === 'doctor') {
    document.getElementById('doctorPanel').classList.remove('hidden');
    sub.textContent = `Doctor Workspace — ${currentDoctor().name}`;
    loadDoctorProfile();
    renderDoctorKpis();
    showDoctorTab('dAppts');
  } else if (role === 'patient') {
    document.getElementById('patientPanel').classList.remove('hidden');
    sub.textContent = `Patient Portal — ${currentPatient().name}`;
    loadPatientProfile();
    renderPatientKpis();
    initBookingForm(PENDING_BOOK_DOCTOR_ID);
    PENDING_BOOK_DOCTOR_ID = null;
    showPatientTab('pNewBooking');
  }
}

function login(role) {
  if (role === 'admin') {
    const u = document.getElementById('adminUser').value.trim();
    const p = document.getElementById('adminPass').value;
    const row = DB.admins.find(a => a.username === u && a.password === p);
    if (!row) return toast('Invalid admin credentials', 'error');
    SESSION = { role: 'admin', id: row.id };
    setWho();
    setLayerUI('dashboard');
    showRolePanel('admin');
    toast('Welcome to the Admin Control Center', 'success');
    return;
  }
  if (role === 'doctor') {
    const u = document.getElementById('doctorUser').value.trim();
    const p = document.getElementById('doctorPass').value;
    const row = DB.doctors.find(d => d.username === u && d.password === p);
    if (!row) return toast('Invalid doctor credentials', 'error');
    SESSION = { role: 'doctor', id: row.id };
    setWho();
    setLayerUI('dashboard');
    showRolePanel('doctor');
    toast(`Signed in as ${row.name}`, 'success');
    return;
  }
  if (role === 'patient') {
    const u = document.getElementById('patUser').value.trim();
    const p = document.getElementById('patPass').value;
    const row = DB.patients.find(x => x.username === u && x.password === p);
    if (!row) return toast('Invalid patient credentials', 'error');
    SESSION = { role: 'patient', id: row.id };
    setWho();
    setLayerUI('dashboard');
    showRolePanel('patient');
    toast(`Welcome back, ${row.name}`, 'success');
    return;
  }
}

function patientRegister() {
  const name = document.getElementById('patName').value.trim();
  const age = parseInt(document.getElementById('patAge').value || '0', 10);
  const gender = document.getElementById('patGender').value;
  const username = document.getElementById('patUser').value.trim();
  const password = document.getElementById('patPass').value;
  if (!name || !username || !password) return toast('Name, username, and password are required', 'error');
  if (DB.patients.some(p => p.username === username)) return toast('Username already exists', 'error');
  const id = DB.seq.patient++;
  DB.patients.push({ id, name, age, gender, username, password });
  saveState();
  toast('Registration successful! Logging you in...', 'success');
  SESSION = { role: 'patient', id };
  setWho();
  setLayerUI('dashboard');
  showRolePanel('patient');
}

function logout() {
  SESSION = { role: null, id: null };
  PENDING_BOOK_DOCTOR_ID = null;
  setWho();
  setLayerUI('public');
  toast('Signed out successfully', 'info');
}

/* ******************** 4. LAYER 1: PUBLIC WEBSITE RENDERERS **************** */
function refreshPublicLayer() {
  renderPublicStats();
  renderPublicDoctorCards();
  renderPublicMedCategoryPills();
  renderPublicMedicines();
  renderPublicMaintenance();
}

function renderPublicStats() {
  const okUnits = DB.maintenance.filter(m => m.status === 'Operational' || m.status === 'Resolved').length;
  const alerts = DB.maintenance.filter(m => m.status === 'Under Maintenance' || m.status === 'Scheduled').length;
  setText('pubStatDoctors', DB.doctors.length);
  setText('pubStatMedicines', DB.medicines.length);
  setText('pubStatOps', okUnits);
  setText('pubStatAppts', DB.appointments.length);
  setText('pubStatMaintAlerts', alerts);
}

function renderPublicDoctorCards() {
  const q = (document.getElementById('pubDocSearch')?.value || '').toLowerCase();
  const grid = document.getElementById('pubDoctorsGrid');
  if (!grid) return;
  const list = DB.doctors.filter(d => !q || `${d.name} ${d.specialty} ${d.locality}`.toLowerCase().includes(q));
  if (!list.length) {
    grid.innerHTML = '<div class="card muted center" style="grid-column:1/-1">No doctors match your search.</div>';
    return;
  }
  grid.innerHTML = list.map(d => {
    const initials = getInitials(d.name);
    return `
      <article class="card doc-card card-hover">
        <div class="doc-head">
          <div class="avatar" aria-hidden="true">${escapeHtml(initials)}</div>
          <div>
            <div class="title">${escapeHtml(d.name)}</div>
            <div class="row mt-8" style="gap:6px">
              <span class="chip accent" style="padding:3px 9px;font-size:11.5px">${escapeHtml(d.specialty || 'General')}</span>
              <span class="rating-badge">★ ${Number(d.rating || 4.9).toFixed(1)}</span>
            </div>
          </div>
        </div>
        <div class="doc-meta">
          <div class="doc-meta-row"><span class="muted">Experience</span><strong>${Number(d.exp || 10)}+ Years</strong></div>
          <div class="doc-meta-row"><span class="muted">Location</span><strong>${escapeHtml(d.locality || 'Main Campus')}</strong></div>
          <div class="doc-meta-row"><span class="muted">OPD Hours</span><span>${escapeHtml(d.hours || '09:00 - 16:00')}</span></div>
          <div class="doc-meta-row"><span class="muted">Consultation Fee</span><strong>₹${Number(d.fee || 600)}</strong></div>
        </div>
        <button class="btn accent" type="button" onclick="handleQuickBook(${d.id})">Book Appointment</button>
      </article>
    `;
  }).join('');
}

function handleQuickBook(doctorId) {
  if (SESSION.role === 'patient') {
    setLayerUI('dashboard');
    showRolePanel('patient');
    if (doctorId) initBookingForm(doctorId);
    showPatientTab('pNewBooking');
    return;
  }
  PENDING_BOOK_DOCTOR_ID = doctorId || null;
  scrollToSection('authSection');
  toast('Please login or register as a Patient to book a slot', 'info');
}

function renderPublicMedCategoryPills() {
  const bar = document.getElementById('pubMedCategories');
  if (!bar) return;
  bar.innerHTML = MED_CATEGORIES.map(cat => `
    <button type="button" class="filter-pill ${ACTIVE_PUB_MED_CAT === cat ? 'active' : ''}" onclick="setPubMedCategory('${cat}')">${escapeHtml(cat)}</button>
  `).join('');
}

function setPubMedCategory(cat) {
  ACTIVE_PUB_MED_CAT = cat;
  renderPublicMedCategoryPills();
  renderPublicMedicines();
}

function renderPublicMedicines() {
  const q = (document.getElementById('pubMedSearch')?.value || '').toLowerCase();
  const grid = document.getElementById('pubMedicinesGrid');
  if (!grid) return;
  const list = DB.medicines.filter(m => {
    const matchCat = ACTIVE_PUB_MED_CAT === 'All' || m.category === ACTIVE_PUB_MED_CAT;
    const matchQ = !q || `${m.name} ${m.category} ${m.form} ${m.desc || ''}`.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
  if (!list.length) {
    grid.innerHTML = '<div class="card muted center" style="grid-column:1/-1">No medicines found for this filter.</div>';
    return;
  }
  grid.innerHTML = list.map(m => {
    const stock = stockBadge(m.stock);
    return `
      <article class="card med-card card-hover">
        <div class="row-between" style="align-items:flex-start">
          <div class="med-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.5 20.5 3.5 13.5a4.95 4.95 0 1 1 7-7l7 7a4.95 4.95 0 1 1-7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>
          </div>
          <span class="status-pill ${stock.cls}">${stock.label}</span>
        </div>
        <div>
          <div class="title">${escapeHtml(m.name)}</div>
          <div class="muted small mt-8">${escapeHtml(m.category)} • ${escapeHtml(m.form)}${m.rx === 'Yes' ? ' • Rx Required' : ' • OTC'}</div>
          <p class="muted mt-8">${escapeHtml(m.desc || '')}</p>
        </div>
        <div class="med-footer">
          <div>
            <div class="med-price">₹${Number(m.price || 0)}</div>
            <div class="muted small">${m.stock} units left</div>
          </div>
          <button class="btn sm ${m.stock > 0 ? 'accent' : ''}" type="button" ${m.stock <= 0 ? 'disabled' : ''} onclick="handleQuickMedRequest(${m.id})">
            ${m.stock > 0 ? 'Request' : 'Unavailable'}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function handleQuickMedRequest(medId) {
  if (SESSION.role === 'patient') {
    setLayerUI('dashboard');
    showRolePanel('patient');
    showPatientTab('pMedicines');
    openMedRequestModal(medId);
    return;
  }
  scrollToSection('authSection');
  toast('Sign in as a Patient to request medicines from the pharmacy', 'info');
}

function renderPublicMaintenance() {
  const filter = document.getElementById('pubMaintFilter')?.value || 'All';
  const tbody = document.getElementById('pubMaintenanceTbody');
  if (!tbody) return;

  const ok = DB.maintenance.filter(m => m.status === 'Operational').length;
  const sched = DB.maintenance.filter(m => m.status === 'Scheduled').length;
  const down = DB.maintenance.filter(m => m.status === 'Under Maintenance').length;
  const res = DB.maintenance.filter(m => m.status === 'Resolved').length;
  setText('maintKpiOk', ok);
  setText('maintKpiSched', sched);
  setText('maintKpiDown', down);
  setText('maintKpiResolved', res);

  const list = DB.maintenance.filter(m => filter === 'All' || m.status === filter);
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-row">No facility records match this status.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(m => `
    <tr>
      <td>#${m.id}</td>
      <td><strong>${escapeHtml(m.unit)}</strong></td>
      <td>${escapeHtml(m.department || '')}</td>
      <td>${escapeHtml(m.category || '')}</td>
      <td><span class="status-pill ${priorityCls(m.priority)}">${escapeHtml(m.priority || 'Medium')}</span></td>
      <td><span class="status-pill ${maintStatusCls(m.status)}">${escapeHtml(m.status)}</span></td>
      <td>${escapeHtml(m.team || '—')}</td>
      <td>${escapeHtml(m.updated || today())}</td>
    </tr>
  `).join('');
}

/* ******************** 5. LAYER 2: ADMIN DASHBOARD ************************* */
function renderAdminKpis() {
  const box = document.getElementById('adminKpis');
  if (!box) return;
  const lowStock = DB.medicines.filter(m => m.stock <= 15).length;
  const openMaint = DB.maintenance.filter(m => m.status === 'Under Maintenance' || m.status === 'Scheduled').length;
  const openSupport = DB.supportTickets.filter(t => t.status !== 'Resolved').length;
  const pendingReqs = DB.medRequests.filter(r => r.status === 'Pending').length;
  box.innerHTML = `
    <div class="kpi-card teal"><div class="kpi-label">Doctors</div><div class="kpi-value">${DB.doctors.length}</div><div class="kpi-note">Verified specialists</div></div>
    <div class="kpi-card indigo"><div class="kpi-label">Patients</div><div class="kpi-value">${DB.patients.length}</div><div class="kpi-note">Registered accounts</div></div>
    <div class="kpi-card green"><div class="kpi-label">Appointments</div><div class="kpi-value">${DB.appointments.filter(a => a.status === 'Booked').length}</div><div class="kpi-note">${DB.appointments.length} total records</div></div>
    <div class="kpi-card amber"><div class="kpi-label">Low Stock Meds</div><div class="kpi-value">${lowStock}</div><div class="kpi-note">${DB.medicines.length} total medicines</div></div>
    <div class="kpi-card red"><div class="kpi-label">Open Maintenance</div><div class="kpi-value">${openMaint}</div><div class="kpi-note">${DB.maintenance.length} facility records</div></div>
    <div class="kpi-card"><div class="kpi-label">24/7 Support Open</div><div class="kpi-value">${openSupport}</div><div class="kpi-note">${pendingReqs} pending med reqs</div></div>
  `;
}

function showAdminTab(id) {
  ['tabDoctors', 'tabMedicines', 'tabMaintenance', 'tabSupport', 'tabPatients', 'tabAppts', 'tabMedReqs', 'tabFeedback'].forEach(x => {
    document.getElementById(x).classList.add('hidden');
  });
  document.getElementById(id).classList.remove('hidden');
  setActiveTab('adminPanel', id);
  renderAdminKpis();
  if (id === 'tabDoctors') renderDoctors();
  if (id === 'tabMedicines') renderMedicinesAdmin();
  if (id === 'tabMaintenance') renderMaintenanceAdmin();
  if (id === 'tabSupport') renderSupportAdmin();
  if (id === 'tabPatients') renderPatientsAdmin();
  if (id === 'tabAppts') renderApptsAdmin();
  if (id === 'tabMedReqs') renderMedReqsAdmin();
  if (id === 'tabFeedback') renderFeedback();
}

/* Admin: Doctors CRUD */
function renderDoctors() {
  const q = (document.getElementById('docSearch').value || '').toLowerCase();
  const tbody = document.getElementById('doctorsTbody');
  const list = DB.doctors.filter(d => !q || `${d.name} ${d.specialty} ${d.locality} ${d.username}`.toLowerCase().includes(q));
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="10" class="empty-row">No doctors found.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(d => `
    <tr>
      <td>${d.id}</td>
      <td><strong>${escapeHtml(d.name)}</strong></td>
      <td>${escapeHtml(d.specialty || '')}</td>
      <td>${Number(d.exp || 10)} yrs</td>
      <td><span class="rating-badge">★ ${Number(d.rating || 4.9).toFixed(1)}</span></td>
      <td>${escapeHtml(d.locality || '')}</td>
      <td>₹${Number(d.fee || 600)}</td>
      <td>${escapeHtml(d.hours || '09:00 - 16:00')}</td>
      <td>${escapeHtml(d.username)}</td>
      <td class="right">
        <button class="btn sm" type="button" onclick="editDoctor(${d.id})">Edit</button>
        <button class="btn sm warn" type="button" onclick="deleteDoctor(${d.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function openDoctorForm() {
  document.getElementById('doctorForm').classList.remove('hidden');
  document.getElementById('doctorFormTitle').textContent = 'Add New Doctor';
  ['fDocId', 'fDocName', 'fDocSpec', 'fDocLoc', 'fDocUser', 'fDocPass'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('fDocExp').value = 10;
  document.getElementById('fDocRating').value = 4.9;
  document.getElementById('fDocFee').value = 600;
  document.getElementById('fDocHours').value = '09:00 - 16:00';
}

function cancelDoctorForm() {
  document.getElementById('doctorForm').classList.add('hidden');
}

function saveDoctor() {
  const id = document.getElementById('fDocId').value;
  const name = document.getElementById('fDocName').value.trim();
  const specialty = document.getElementById('fDocSpec').value.trim();
  const exp = Math.max(0, parseInt(document.getElementById('fDocExp').value || '10', 10));
  const rating = Math.min(5, Math.max(1, Number(document.getElementById('fDocRating').value || 4.9)));
  const locality = document.getElementById('fDocLoc').value.trim();
  const fee = Math.max(0, Number(document.getElementById('fDocFee').value || 600));
  const hours = document.getElementById('fDocHours').value.trim() || '09:00 - 16:00';
  const username = document.getElementById('fDocUser').value.trim();
  const password = document.getElementById('fDocPass').value;

  if (!name || !username) return toast('Name and username are required', 'error');
  if (id) {
    const d = DB.doctors.find(x => x.id == id);
    if (!d) return;
    if (username !== d.username && DB.doctors.some(x => x.username === username)) return toast('Username already exists', 'error');
    Object.assign(d, { name, specialty, exp, rating, locality, fee, hours, username });
    if (password) d.password = password;
    toast('Doctor updated', 'success');
  } else {
    if (DB.doctors.some(x => x.username === username)) return toast('Username already exists', 'error');
    DB.doctors.push({ id: DB.seq.doctor++, name, specialty, exp, rating, locality, fee, hours, username, password: password || 'pass123' });
    toast('Doctor added and published on website', 'success');
  }
  saveState();
  cancelDoctorForm();
  renderDoctors();
  renderAdminKpis();
}

function editDoctor(id) {
  const d = DB.doctors.find(x => x.id === id);
  if (!d) return;
  openDoctorForm();
  document.getElementById('doctorFormTitle').textContent = `Edit ${d.name}`;
  document.getElementById('fDocId').value = d.id;
  document.getElementById('fDocName').value = d.name;
  document.getElementById('fDocSpec').value = d.specialty || '';
  document.getElementById('fDocExp').value = d.exp != null ? d.exp : 10;
  document.getElementById('fDocRating').value = d.rating != null ? d.rating : 4.9;
  document.getElementById('fDocLoc').value = d.locality || '';
  document.getElementById('fDocFee').value = d.fee != null ? d.fee : 600;
  document.getElementById('fDocHours').value = d.hours || '09:00 - 16:00';
  document.getElementById('fDocUser').value = d.username;
}

function deleteDoctor(id) {
  if (!confirm('Delete this doctor and their appointments?')) return;
  DB.doctors = DB.doctors.filter(d => d.id !== id);
  DB.appointments = DB.appointments.filter(a => a.doctor_id !== id);
  saveState();
  renderDoctors();
  renderAdminKpis();
  toast('Doctor removed', 'info');
}

/* Admin: Medicines CRUD */
function renderMedicinesAdmin() {
  const q = (document.getElementById('admMedSearch').value || '').toLowerCase();
  const cat = document.getElementById('admMedCat').value || 'All';
  const tbody = document.getElementById('medicinesAdminTbody');
  const list = DB.medicines.filter(m => {
    const matchCat = cat === 'All' || m.category === cat;
    const matchQ = !q || `${m.name} ${m.category} ${m.form} ${m.desc || ''}`.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="10" class="empty-row">No medicines match your filter.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(m => {
    const sb = stockBadge(m.stock);
    return `
      <tr>
        <td>${m.id}</td>
        <td><strong>${escapeHtml(m.name)}</strong><div class="muted small">${escapeHtml(m.desc || '')}</div></td>
        <td>${escapeHtml(m.category)}</td>
        <td>${escapeHtml(m.form)}</td>
        <td>₹${Number(m.price || 0)}</td>
        <td>
          <div class="row" style="gap:6px;flex-wrap:nowrap">
            <button class="btn sm" type="button" title="Decrease stock" onclick="adjustMedStock(${m.id}, -1)">-</button>
            <strong>${m.stock}</strong>
            <button class="btn sm" type="button" title="Restock +10" onclick="adjustMedStock(${m.id}, 10)">+10</button>
          </div>
        </td>
        <td><span class="status-pill ${sb.cls}">${sb.label}</span></td>
        <td>${m.rx === 'Yes' ? '<span class="status-pill status-warn">Rx</span>' : '<span class="status-pill status-neutral">OTC</span>'}</td>
        <td>${escapeHtml(m.expiry || '—')}</td>
        <td class="right">
          <button class="btn sm" type="button" onclick="editMedicine(${m.id})">Edit</button>
          <button class="btn sm warn" type="button" onclick="deleteMedicine(${m.id})">Delete</button>
        </td>
      </tr>
    `;
  }).join('');
}

function openMedicineForm() {
  document.getElementById('medicineForm').classList.remove('hidden');
  document.getElementById('medicineFormTitle').textContent = 'Add New Medicine';
  ['fMedId', 'fMedName', 'fMedForm', 'fMedDesc'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('fMedCat').value = 'Antibiotic';
  document.getElementById('fMedPrice').value = '';
  document.getElementById('fMedStock').value = 50;
  document.getElementById('fMedExp').value = '2027-12';
  document.getElementById('fMedRx').value = 'No';
}

function cancelMedicineForm() {
  document.getElementById('medicineForm').classList.add('hidden');
}

function saveMedicine() {
  const id = document.getElementById('fMedId').value;
  const name = document.getElementById('fMedName').value.trim();
  const category = document.getElementById('fMedCat').value;
  const form = document.getElementById('fMedForm').value.trim() || 'Tablet';
  const price = Math.max(0, Number(document.getElementById('fMedPrice').value || 0));
  const stock = Math.max(0, parseInt(document.getElementById('fMedStock').value || '0', 10));
  const expiry = document.getElementById('fMedExp').value || '';
  const rx = document.getElementById('fMedRx').value;
  const desc = document.getElementById('fMedDesc').value.trim();

  if (!name) return toast('Medicine name is required', 'error');
  if (id) {
    const m = DB.medicines.find(x => x.id == id);
    if (!m) return;
    Object.assign(m, { name, category, form, price, stock, expiry, rx, desc });
    toast('Medicine updated', 'success');
  } else {
    DB.medicines.push({ id: DB.seq.med++, name, category, form, price, stock, expiry, rx, desc });
    toast('Medicine added to pharmacy catalog', 'success');
  }
  saveState();
  cancelMedicineForm();
  renderMedicinesAdmin();
  renderAdminKpis();
}

function editMedicine(id) {
  const m = DB.medicines.find(x => x.id === id);
  if (!m) return;
  openMedicineForm();
  document.getElementById('medicineFormTitle').textContent = `Edit ${m.name}`;
  document.getElementById('fMedId').value = m.id;
  document.getElementById('fMedName').value = m.name;
  document.getElementById('fMedCat').value = m.category;
  document.getElementById('fMedForm').value = m.form || '';
  document.getElementById('fMedPrice').value = m.price || 0;
  document.getElementById('fMedStock').value = m.stock || 0;
  document.getElementById('fMedExp').value = m.expiry || '';
  document.getElementById('fMedRx').value = m.rx || 'No';
  document.getElementById('fMedDesc').value = m.desc || '';
}

function adjustMedStock(id, delta) {
  const m = DB.medicines.find(x => x.id === id);
  if (!m) return;
  m.stock = Math.max(0, (Number(m.stock) || 0) + delta);
  saveState();
  renderMedicinesAdmin();
  renderAdminKpis();
  toast(`${m.name} stock: ${m.stock}`, 'info');
}

function deleteMedicine(id) {
  if (!confirm('Delete this medicine from inventory?')) return;
  DB.medicines = DB.medicines.filter(m => m.id !== id);
  saveState();
  renderMedicinesAdmin();
  renderAdminKpis();
  toast('Medicine deleted', 'info');
}

/* Admin: Hospital Maintenance CRUD */
function renderMaintenanceAdmin() {
  const filter = document.getElementById('admMaintStatus').value || 'All';
  const tbody = document.getElementById('maintenanceAdminTbody');
  const list = DB.maintenance.filter(m => filter === 'All' || m.status === filter);
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="9" class="empty-row">No maintenance records found.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(m => `
    <tr>
      <td>#${m.id}</td>
      <td><strong>${escapeHtml(m.unit)}</strong><div class="muted small">${escapeHtml(m.notes || '')}</div></td>
      <td>${escapeHtml(m.department || '')}</td>
      <td>${escapeHtml(m.category || '')}</td>
      <td><span class="status-pill ${priorityCls(m.priority)}">${escapeHtml(m.priority || 'Medium')}</span></td>
      <td><span class="status-pill ${maintStatusCls(m.status)}">${escapeHtml(m.status)}</span></td>
      <td>${escapeHtml(m.team || '—')}</td>
      <td>${escapeHtml(m.updated || today())}</td>
      <td class="right">
        ${m.status !== 'Operational' && m.status !== 'Resolved' ? `<button class="btn sm green" type="button" onclick="quickResolveMaint(${m.id})">Resolve</button>` : ''}
        <button class="btn sm" type="button" onclick="editMaintenance(${m.id})">Edit</button>
        <button class="btn sm warn" type="button" onclick="deleteMaintenance(${m.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function openMaintenanceForm() {
  document.getElementById('maintenanceForm').classList.remove('hidden');
  document.getElementById('maintFormTitle').textContent = 'Add Maintenance / Facility Record';
  ['fMaintId', 'fMaintUnit', 'fMaintDept', 'fMaintTeam', 'fMaintNotes'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('fMaintCat').value = 'Equipment';
  document.getElementById('fMaintPrio').value = 'Medium';
  document.getElementById('fMaintStatus').value = 'Scheduled';
}

function cancelMaintenanceForm() {
  document.getElementById('maintenanceForm').classList.add('hidden');
}

function saveMaintenance() {
  const id = document.getElementById('fMaintId').value;
  const unit = document.getElementById('fMaintUnit').value.trim();
  const department = document.getElementById('fMaintDept').value.trim() || 'General';
  const category = document.getElementById('fMaintCat').value;
  const priority = document.getElementById('fMaintPrio').value;
  const status = document.getElementById('fMaintStatus').value;
  const team = document.getElementById('fMaintTeam').value.trim() || 'Facility Ops';
  const notes = document.getElementById('fMaintNotes').value.trim();
  if (!unit) return toast('Unit / Equipment name is required', 'error');

  if (id) {
    const m = DB.maintenance.find(x => x.id == id);
    if (!m) return;
    Object.assign(m, { unit, department, category, priority, status, team, notes, updated: today() });
    toast('Maintenance record updated', 'success');
  } else {
    DB.maintenance.push({ id: DB.seq.maint++, unit, department, category, priority, status, team, notes, updated: today() });
    toast('Maintenance record added & synced to website', 'success');
  }
  saveState();
  cancelMaintenanceForm();
  renderMaintenanceAdmin();
  renderAdminKpis();
}

function editMaintenance(id) {
  const m = DB.maintenance.find(x => x.id === id);
  if (!m) return;
  openMaintenanceForm();
  document.getElementById('maintFormTitle').textContent = `Edit Record #${m.id}`;
  document.getElementById('fMaintId').value = m.id;
  document.getElementById('fMaintUnit').value = m.unit;
  document.getElementById('fMaintDept').value = m.department || '';
  document.getElementById('fMaintCat').value = m.category || 'Equipment';
  document.getElementById('fMaintPrio').value = m.priority || 'Medium';
  document.getElementById('fMaintStatus').value = m.status || 'Operational';
  document.getElementById('fMaintTeam').value = m.team || '';
  document.getElementById('fMaintNotes').value = m.notes || '';
}

function quickResolveMaint(id) {
  const m = DB.maintenance.find(x => x.id === id);
  if (!m) return;
  m.status = 'Resolved';
  m.updated = today();
  saveState();
  renderMaintenanceAdmin();
  renderAdminKpis();
  toast(`${m.unit} marked Resolved`, 'success');
}

function deleteMaintenance(id) {
  if (!confirm('Delete this maintenance record?')) return;
  DB.maintenance = DB.maintenance.filter(m => m.id !== id);
  saveState();
  renderMaintenanceAdmin();
  renderAdminKpis();
  toast('Record deleted', 'info');
}

/* Admin: Patients */
function renderPatientsAdmin() {
  const q = (document.getElementById('patSearchAdmin').value || '').toLowerCase();
  const tbody = document.getElementById('patientsAdminTbody');
  const list = DB.patients.filter(p => !q || `${p.id} ${p.name} ${p.username}`.toLowerCase().includes(q));
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No patients registered yet.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(p => {
    const past = DB.treatments.filter(t => t.patient_id === p.id).length;
    const reqs = DB.medRequests.filter(r => r.patient_id === p.id).length;
    return `
      <tr>
        <td>${p.id}</td>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td>${p.age || '—'}</td>
        <td>${escapeHtml(p.gender || '')}</td>
        <td>${escapeHtml(p.username)}</td>
        <td>${past} record(s)</td>
        <td>${reqs} request(s)</td>
      </tr>
    `;
  }).join('');
}

/* Admin: Appointments */
function renderApptsAdmin() {
  const from = document.getElementById('admFrom').value;
  const to = document.getElementById('admTo').value;
  const statusFilter = document.getElementById('admApptStatus').value || 'All';
  const tbody = document.getElementById('apptsAdminTbody');
  const list = DB.appointments
    .filter(a => withinRange(a.date, from, to) && (statusFilter === 'All' || a.status === statusFilter))
    .sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No appointments found.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(a => {
    const d = DB.doctors.find(x => x.id === a.doctor_id);
    const p = DB.patients.find(x => x.id === a.patient_id);
    return `
      <tr>
        <td>${a.id}</td>
        <td>${a.date}</td>
        <td>${a.slot}</td>
        <td><span class="status-pill ${a.status === 'Booked' ? 'status-booked' : 'status-cancelled'}">${a.status}</span></td>
        <td>${d ? escapeHtml(d.name) : '—'}</td>
        <td>${p ? escapeHtml(p.name) : '—'}</td>
        <td class="right">${a.status === 'Booked' ? `<button class="btn sm warn" type="button" onclick="adminCancelAppt(${a.id})">Cancel</button>` : ''}</td>
      </tr>
    `;
  }).join('');
}

function adminCancelAppt(id) {
  const a = DB.appointments.find(x => x.id === id);
  if (!a) return;
  a.status = 'Cancelled';
  saveState();
  renderApptsAdmin();
  renderAdminKpis();
  toast(`Appointment #${id} cancelled`, 'info');
}

/* Admin: Medicine Requests */
function renderMedReqsAdmin() {
  const tbody = document.getElementById('medReqsAdminTbody');
  const list = DB.medRequests.slice().sort((a, b) => b.id - a.id);
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-row">No medicine requests yet.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(r => {
    const p = DB.patients.find(x => x.id === r.patient_id);
    const m = DB.medicines.find(x => x.id === r.medicine_id);
    return `
      <tr>
        <td>#${r.id}</td>
        <td>${r.date}</td>
        <td>${p ? escapeHtml(p.name) : '—'}</td>
        <td><strong>${m ? escapeHtml(m.name) : escapeHtml(r.medicine_name || 'Removed')}</strong></td>
        <td>${r.qty}</td>
        <td>${escapeHtml(r.notes || '—')}</td>
        <td><span class="status-pill ${reqStatusCls(r.status)}">${r.status}</span></td>
        <td class="right">
          ${r.status === 'Pending' ? `
            <button class="btn sm green" type="button" onclick="processMedReq(${r.id}, 'Fulfilled')">Approve</button>
            <button class="btn sm warn" type="button" onclick="processMedReq(${r.id}, 'Rejected')">Reject</button>
          ` : ''}
        </td>
      </tr>
    `;
  }).join('');
}

function processMedReq(id, nextStatus) {
  const r = DB.medRequests.find(x => x.id === id);
  if (!r) return;
  if (nextStatus === 'Fulfilled') {
    const m = DB.medicines.find(x => x.id === r.medicine_id);
    if (!m) return toast('Medicine no longer exists in catalog', 'error');
    if (m.stock < r.qty) return toast(`Insufficient stock (${m.stock} available)`, 'error');
    m.stock -= r.qty;
  }
  r.status = nextStatus;
  saveState();
  renderMedReqsAdmin();
  renderAdminKpis();
  toast(`Request #${id} marked ${nextStatus}`, nextStatus === 'Fulfilled' ? 'success' : 'info');
}

/* Admin: Feedback */
function renderFeedback() {
  const tbody = document.getElementById('feedbackTbody');
  const list = DB.feedback.slice().sort((a, b) => b.id - a.id);
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-row">No feedback submitted yet.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(f => {
    const p = DB.patients.find(x => x.id === f.patient_id);
    return `
      <tr>
        <td>#${f.id}</td>
        <td>${f.date}</td>
        <td>${p ? escapeHtml(p.name) : '—'}</td>
        <td>${escapeHtml(f.message)}</td>
        <td class="right"><button class="btn sm warn" type="button" onclick="deleteFeedback(${f.id})">Delete</button></td>
      </tr>
    `;
  }).join('');
}

function deleteFeedback(id) {
  DB.feedback = DB.feedback.filter(f => f.id !== id);
  saveState();
  renderFeedback();
  renderAdminKpis();
  toast('Feedback deleted', 'info');
}

/* ******************** 5B. LAYER 2: DOCTOR DASHBOARD *********************** */
function renderDoctorKpis() {
  const d = currentDoctor();
  const box = document.getElementById('doctorKpis');
  if (!d || !box) return;
  const myAppts = DB.appointments.filter(a => a.doctor_id === d.id);
  const myBooked = myAppts.filter(a => a.status === 'Booked').length;
  const myPatients = new Set(myAppts.map(a => a.patient_id)).size;
  const myTreats = DB.treatments.filter(t => t.doctor_id === d.id).length;
  const openMaint = DB.maintenance.filter(m => m.status === 'Under Maintenance' || m.status === 'Scheduled').length;
  box.innerHTML = `
    <div class="kpi-card teal"><div class="kpi-label">Active Appointments</div><div class="kpi-value">${myBooked}</div><div class="kpi-note">${myAppts.length} total assigned</div></div>
    <div class="kpi-card indigo"><div class="kpi-label">My Patients</div><div class="kpi-value">${myPatients}</div><div class="kpi-note">Unique patients seen</div></div>
    <div class="kpi-card green"><div class="kpi-label">Treatments Added</div><div class="kpi-value">${myTreats}</div><div class="kpi-note">Digital prescriptions</div></div>
    <div class="kpi-card amber"><div class="kpi-label">Open Facility Alerts</div><div class="kpi-value">${openMaint}</div><div class="kpi-note">Hospital maintenance queue</div></div>
  `;
}

function showDoctorTab(id) {
  ['dAppts', 'dPatients', 'dMedicines', 'dMaintenance', 'dProfile'].forEach(x => {
    document.getElementById(x).classList.add('hidden');
  });
  document.getElementById(id).classList.remove('hidden');
  setActiveTab('doctorPanel', id);
  renderDoctorKpis();
  if (id === 'dAppts') renderDoctorAppts();
  if (id === 'dPatients') renderDoctorPatients();
  if (id === 'dMedicines') renderDoctorMedicines();
  if (id === 'dMaintenance') renderDoctorMaintenance();
  if (id === 'dProfile') loadDoctorProfile();
}

function loadDoctorProfile() {
  const d = currentDoctor();
  if (!d) return;
  document.getElementById('dName').value = d.name;
  document.getElementById('dSpec').value = d.specialty || '';
  document.getElementById('dExp').value = d.exp != null ? d.exp : 10;
  document.getElementById('dRating').value = d.rating != null ? d.rating : 4.9;
  document.getElementById('dLoc').value = d.locality || '';
  document.getElementById('dFee').value = d.fee != null ? d.fee : 600;
  document.getElementById('dHours').value = d.hours || '09:00 - 16:00';
  document.getElementById('dUser').value = d.username;
  document.getElementById('dPass').value = '';
}

function saveDoctorProfile() {
  const d = currentDoctor();
  if (!d) return;
  d.name = document.getElementById('dName').value.trim() || d.name;
  d.specialty = document.getElementById('dSpec').value.trim();
  d.exp = Math.max(0, parseInt(document.getElementById('dExp').value || '10', 10));
  d.rating = Math.min(5, Math.max(1, Number(document.getElementById('dRating').value || 4.9)));
  d.locality = document.getElementById('dLoc').value.trim();
  d.fee = Math.max(0, Number(document.getElementById('dFee').value || 600));
  d.hours = document.getElementById('dHours').value.trim() || '09:00 - 16:00';
  const newPass = document.getElementById('dPass').value;
  if (newPass) d.password = newPass;
  saveState();
  setWho();
  toast('Profile updated', 'success');
}

function renderDoctorAppts() {
  const d = currentDoctor();
  const from = document.getElementById('dFrom').value;
  const to = document.getElementById('dTo').value;
  const tbody = document.getElementById('dApptsTbody');
  const list = DB.appointments
    .filter(a => a.doctor_id === d.id && withinRange(a.date, from, to))
    .sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No appointments found in this range.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(a => {
    const p = DB.patients.find(x => x.id === a.patient_id);
    return `
      <tr>
        <td>#${a.id}</td>
        <td>${a.date}</td>
        <td>${a.slot}</td>
        <td><span class="status-pill ${a.status === 'Booked' ? 'status-booked' : 'status-cancelled'}">${a.status}</span></td>
        <td>${p ? escapeHtml(p.name) : '—'}</td>
        <td class="right"><button class="btn sm accent" type="button" onclick="openAddTreatment(${a.id})">Add Treatment</button></td>
      </tr>
    `;
  }).join('');
}

function openAddTreatment(apptId) {
  const a = DB.appointments.find(x => x.id === apptId);
  if (!a) return;
  const p = DB.patients.find(x => x.id === a.patient_id);
  const medOptions = '<option value="">None / Advice only</option>' + DB.medicines.map(m =>
    `<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)} (${m.stock} in stock)</option>`
  ).join('');
  openModal(`Add Treatment — ${p ? p.name : 'Patient'}`, `
    <div class="grid" style="grid-template-columns:1fr; gap:12px">
      <div class="muted small">Appointment #${a.id} • ${a.date} • ${a.slot}</div>
      <div class="field">
        <label for="mTreatMed">Prescribed Medicine (from Pharmacy)</label>
        <select id="mTreatMed">${medOptions}</select>
      </div>
      <div class="field">
        <label for="mTreatDetails">Diagnosis / Prescription / Notes</label>
        <textarea id="mTreatDetails" placeholder="Enter diagnosis, dosage instructions, and follow-up advice..."></textarea>
      </div>
      <div class="row">
        <button class="btn green" type="button" onclick="saveTreatmentModal(${a.id})">Save Treatment</button>
        <button class="btn" type="button" onclick="closeModal()">Cancel</button>
      </div>
    </div>
  `);
}

function saveTreatmentModal(apptId) {
  const a = DB.appointments.find(x => x.id === apptId);
  if (!a) return;
  const medicine = document.getElementById('mTreatMed').value;
  const details = document.getElementById('mTreatDetails').value.trim();
  if (!details) return toast('Please enter treatment details', 'error');
  DB.treatments.push({
    id: DB.seq.treat++,
    appointment_id: a.id,
    doctor_id: a.doctor_id,
    patient_id: a.patient_id,
    medicine,
    details,
    date: today()
  });
  saveState();
  closeModal();
  renderDoctorKpis();
  renderDoctorAppts();
  toast('Treatment & prescription saved', 'success');
}

function renderDoctorPatients() {
  const d = currentDoctor();
  const q = (document.getElementById('dPatSearch').value || '').toLowerCase();
  const tbody = document.getElementById('dPatientsTbody');
  const patientIds = new Set(DB.appointments.filter(a => a.doctor_id === d.id).map(a => a.patient_id));
  const list = DB.patients.filter(p => patientIds.has(p.id) || (!!q && `${p.id} ${p.name}`.toLowerCase().includes(q)));
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No patients yet.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(p => {
    const cnt = DB.treatments.filter(t => t.patient_id === p.id).length;
    return `
      <tr>
        <td>${p.id}</td>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td>${p.age || '—'}</td>
        <td>${escapeHtml(p.gender || '')}</td>
        <td>${cnt} record(s)</td>
        <td class="right"><button class="btn sm" type="button" onclick="viewPatientHistoryModal(${p.id})">View History</button></td>
      </tr>
    `;
  }).join('');
}

function viewPatientHistoryModal(patientId) {
  const p = DB.patients.find(x => x.id === patientId);
  if (!p) return;
  const treats = DB.treatments.filter(t => t.patient_id === patientId).sort((a, b) => b.date.localeCompare(a.date));
  const body = treats.length
    ? treats.map(t => {
        const doc = DB.doctors.find(x => x.id === t.doctor_id);
        return `
          <div class="subform" style="margin-top:8px">
            <div class="row-between"><strong>${t.date}</strong><span class="chip">${doc ? escapeHtml(doc.name) : 'Doctor'}</span></div>
            ${t.medicine ? `<div class="mt-8"><span class="status-pill status-instock">Rx: ${escapeHtml(t.medicine)}</span></div>` : ''}
            <p class="muted mt-8">${escapeHtml(t.details)}</p>
          </div>
        `;
      }).join('')
    : '<p class="muted">No past treatment records for this patient yet.</p>';
  openModal(`Patient History — ${p.name}`, body);
}

function renderDoctorMedicines() {
  const q = (document.getElementById('dMedSearch').value || '').toLowerCase();
  const tbody = document.getElementById('dMedicinesTbody');
  const list = DB.medicines.filter(m => !q || `${m.name} ${m.category} ${m.desc || ''}`.toLowerCase().includes(q));
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No matching medicines.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(m => {
    const sb = stockBadge(m.stock);
    return `
      <tr>
        <td><strong>${escapeHtml(m.name)}</strong></td>
        <td>${escapeHtml(m.category)}</td>
        <td>${escapeHtml(m.form)}</td>
        <td>${m.stock}</td>
        <td><span class="status-pill ${sb.cls}">${sb.label}</span></td>
        <td>${m.rx === 'Yes' ? 'Rx' : 'OTC'}</td>
        <td class="muted">${escapeHtml(m.desc || '')}</td>
      </tr>
    `;
  }).join('');
}

function renderDoctorMaintenance() {
  const tbody = document.getElementById('dMaintenanceTbody');
  tbody.innerHTML = DB.maintenance.map(m => `
    <tr>
      <td><strong>${escapeHtml(m.unit)}</strong><div class="muted small">${escapeHtml(m.notes || '')}</div></td>
      <td>${escapeHtml(m.department || '')}</td>
      <td>${escapeHtml(m.category || '')}</td>
      <td><span class="status-pill ${priorityCls(m.priority)}">${escapeHtml(m.priority || 'Medium')}</span></td>
      <td><span class="status-pill ${maintStatusCls(m.status)}">${escapeHtml(m.status)}</span></td>
      <td>${escapeHtml(m.updated || today())}</td>
    </tr>
  `).join('');
}

function doctorReportMaintenance() {
  const unit = document.getElementById('dMaintUnit').value.trim();
  const department = document.getElementById('dMaintDept').value.trim() || (currentDoctor()?.specialty || 'OPD');
  const category = document.getElementById('dMaintCat').value;
  const priority = document.getElementById('dMaintPrio').value;
  const notes = document.getElementById('dMaintNotes').value.trim();
  if (!unit) return toast('Please specify the unit, room, or equipment', 'error');

  DB.maintenance.unshift({
    id: DB.seq.maint++,
    unit,
    department,
    category,
    priority,
    status: 'Under Maintenance',
    team: `Reported by ${currentDoctor()?.name || 'Doctor'}`,
    notes,
    updated: today()
  });
  saveState();
  document.getElementById('dMaintUnit').value = '';
  document.getElementById('dMaintDept').value = '';
  document.getElementById('dMaintNotes').value = '';
  renderDoctorMaintenance();
  renderDoctorKpis();
  toast('Maintenance alert submitted to Admin', 'success');
}

/* ******************** 5C. LAYER 2: PATIENT DASHBOARD ********************** */
function renderPatientKpis() {
  const p = currentPatient();
  const box = document.getElementById('patientKpis');
  if (!p || !box) return;
  const booked = DB.appointments.filter(a => a.patient_id === p.id && a.status === 'Booked').length;
  const treats = DB.treatments.filter(t => t.patient_id === p.id).length;
  const medReqs = DB.medRequests.filter(r => r.patient_id === p.id).length;
  box.innerHTML = `
    <div class="kpi-card teal"><div class="kpi-label">Active Bookings</div><div class="kpi-value">${booked}</div><div class="kpi-note">Upcoming consultations</div></div>
    <div class="kpi-card green"><div class="kpi-label">Past Treatments</div><div class="kpi-value">${treats}</div><div class="kpi-note">Digital prescriptions</div></div>
    <div class="kpi-card indigo"><div class="kpi-label">Medicine Requests</div><div class="kpi-value">${medReqs}</div><div class="kpi-note">Pharmacy orders</div></div>
    <div class="kpi-card"><div class="kpi-label">Available Doctors</div><div class="kpi-value">${DB.doctors.length}</div><div class="kpi-note">Across specialties</div></div>
  `;
}

function showPatientTab(id) {
  ['pNewBooking', 'pBookings', 'pSearchDoc', 'pMedicines', 'pTreatments', 'pHospital', 'pSupport', 'pFeedback', 'pProfile'].forEach(x => {
    document.getElementById(x).classList.add('hidden');
  });
  document.getElementById(id).classList.remove('hidden');
  setActiveTab('patientPanel', id);
  renderPatientKpis();
  if (id === 'pNewBooking') { initBookingForm(); }
  if (id === 'pBookings') renderPatientBookings();
  if (id === 'pSearchDoc') renderPublicDoctors();
  if (id === 'pMedicines') { renderPatientMedicines(); renderPatientMedReqs(); }
  if (id === 'pTreatments') renderPatientTreatments();
  if (id === 'pHospital') renderPatientHospital();
  if (id === 'pSupport') renderPatientSupport();
  if (id === 'pFeedback') renderPatientFeedback();
  if (id === 'pProfile') loadPatientProfile();
}

function loadPatientProfile() {
  const p = currentPatient();
  if (!p) return;
  document.getElementById('pName').value = p.name;
  document.getElementById('pAge').value = p.age || '';
  document.getElementById('pGender').value = p.gender || 'Male';
  document.getElementById('pUser').value = p.username;
  document.getElementById('pPass').value = '';
}

function savePatientProfile() {
  const p = currentPatient();
  if (!p) return;
  p.name = document.getElementById('pName').value.trim() || p.name;
  p.age = parseInt(document.getElementById('pAge').value || '0', 10);
  p.gender = document.getElementById('pGender').value;
  const newPass = document.getElementById('pPass').value;
  if (newPass) p.password = newPass;
  saveState();
  setWho();
  toast('Profile updated', 'success');
}

function initBookingForm(preselectDoctorId) {
  const sel = document.getElementById('bkDoctor');
  const prev = preselectDoctorId || sel.value;
  sel.innerHTML = DB.doctors.map(d =>
    `<option value="${d.id}">${escapeHtml(d.name)} • ${escapeHtml(d.specialty)} • ₹${Number(d.fee || 600)}</option>`
  ).join('');
  if (prev && DB.doctors.some(d => String(d.id) === String(prev))) {
    sel.value = String(prev);
  }
  const dateInput = document.getElementById('bkDate');
  if (!dateInput.value) dateInput.value = today();
  updateAvailableSlots();
}

function updateAvailableSlots() {
  const did = parseInt(document.getElementById('bkDoctor').value, 10);
  const dt = document.getElementById('bkDate').value;
  const taken = new Set(DB.appointments.filter(a => a.doctor_id === did && a.date === dt && a.status === 'Booked').map(a => a.slot));
  const free = ALL_SLOTS.filter(s => !taken.has(s));
  const sel = document.getElementById('bkSlot');
  sel.innerHTML = free.length ? free.map(s => `<option>${s}</option>`).join('') : '<option disabled value="">No slots available</option>';

  const btnGrid = document.getElementById('bkSlotButtons');
  if (btnGrid) {
    btnGrid.innerHTML = ALL_SLOTS.map(s => {
      const isTaken = taken.has(s);
      const isSelected = !isTaken && sel.value === s;
      return `<button type="button" class="slot-btn ${isSelected ? 'selected' : ''}" ${isTaken ? 'disabled' : ''} onclick="pickSlot('${s}')">${s}</button>`;
    }).join('');
  }
}

function pickSlot(slot) {
  const sel = document.getElementById('bkSlot');
  sel.value = slot;
  document.querySelectorAll('#bkSlotButtons .slot-btn').forEach(btn => {
    btn.classList.toggle('selected', btn.textContent === slot);
  });
}

function bookAppointment() {
  const p = currentPatient();
  if (!p) return;
  const did = parseInt(document.getElementById('bkDoctor').value, 10);
  const dt = document.getElementById('bkDate').value;
  const slot = document.getElementById('bkSlot').value;
  if (!did || !dt || !slot) return toast('Please pick a doctor, date, and available slot', 'error');
  if (DB.appointments.some(a => a.doctor_id === did && a.date === dt && a.slot === slot && a.status === 'Booked')) {
    return toast('Slot is already booked', 'error');
  }
  DB.appointments.push({ id: DB.seq.appt++, doctor_id: did, patient_id: p.id, date: dt, slot, status: 'Booked', created_at: new Date().toISOString() });
  saveState();
  updateAvailableSlots();
  renderPatientKpis();
  toast(`Appointment booked for ${dt} (${slot})`, 'success');
}

function renderPatientBookings() {
  const p = currentPatient();
  const tbody = document.getElementById('pBookingsTbody');
  const list = DB.appointments.filter(a => a.patient_id === p.id).sort((a, b) => (b.date + b.slot).localeCompare(a.date + a.slot));
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No bookings yet. Book your first consultation!</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(a => {
    const d = DB.doctors.find(x => x.id === a.doctor_id);
    return `
      <tr>
        <td>#${a.id}</td>
        <td>${a.date}</td>
        <td>${a.slot}</td>
        <td><span class="status-pill ${a.status === 'Booked' ? 'status-booked' : 'status-cancelled'}">${a.status}</span></td>
        <td>${d ? escapeHtml(d.name) : '—'}</td>
        <td class="right">${a.status === 'Booked' ? `<button class="btn sm warn" type="button" onclick="cancelBooking(${a.id})">Cancel</button>` : ''}</td>
      </tr>
    `;
  }).join('');
}

function cancelBooking(id) {
  const a = DB.appointments.find(x => x.id === id);
  if (!a) return;
  a.status = 'Cancelled';
  saveState();
  renderPatientBookings();
  renderPatientKpis();
  toast(`Booking #${id} cancelled`, 'info');
}

function renderPublicDoctors() {
  const q = (document.getElementById('pDocSearch').value || '').toLowerCase();
  const tbody = document.getElementById('pDoctorsTbody');
  const list = DB.doctors.filter(d => !q || `${d.name} ${d.specialty} ${d.locality}`.toLowerCase().includes(q));
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No doctors match your search.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(d => `
    <tr>
      <td>${d.id}</td>
      <td><strong>${escapeHtml(d.name)}</strong></td>
      <td>${escapeHtml(d.specialty || '')}</td>
      <td>${escapeHtml(d.locality || '')}</td>
      <td>₹${Number(d.fee || 600)}</td>
      <td>${escapeHtml(d.hours || '09:00 - 16:00')}</td>
      <td class="right"><button class="btn sm accent" type="button" onclick="initBookingForm(${d.id});showPatientTab('pNewBooking')">Book</button></td>
    </tr>
  `).join('');
}

function renderPatientMedicines() {
  const q = (document.getElementById('pMedSearch').value || '').toLowerCase();
  const tbody = document.getElementById('pMedicinesTbody');
  const list = DB.medicines.filter(m => !q || `${m.name} ${m.category} ${m.desc || ''}`.toLowerCase().includes(q));
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No medicines found.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(m => {
    const sb = stockBadge(m.stock);
    return `
      <tr>
        <td><strong>${escapeHtml(m.name)}</strong><div class="muted small">${escapeHtml(m.desc || '')}</div></td>
        <td>${escapeHtml(m.category)}</td>
        <td>${escapeHtml(m.form)}</td>
        <td>₹${Number(m.price || 0)}</td>
        <td>${m.stock}</td>
        <td><span class="status-pill ${sb.cls}">${sb.label}</span></td>
        <td class="right">
          <button class="btn sm accent" type="button" ${m.stock <= 0 ? 'disabled' : ''} onclick="openMedRequestModal(${m.id})">
            ${m.stock > 0 ? 'Request' : 'Out'}
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function openMedRequestModal(medId) {
  const m = DB.medicines.find(x => x.id === medId);
  if (!m) return;
  openModal(`Request Medicine — ${m.name}`, `
    <div class="grid" style="grid-template-columns:1fr; gap:12px">
      <div class="muted small">${escapeHtml(m.category)} • ${escapeHtml(m.form)} • ₹${Number(m.price)} each • ${m.stock} available</div>
      <div class="field">
        <label for="mReqQty">Quantity</label>
        <input id="mReqQty" type="number" min="1" max="${m.stock}" value="1" />
      </div>
      <div class="field">
        <label for="mReqNotes">Prescription Ref / Pickup Notes (optional)</label>
        <input id="mReqNotes" placeholder="e.g. Prescribed by Dr. Sharma" />
      </div>
      <div class="row">
        <button class="btn green" type="button" onclick="submitMedRequest(${m.id})">Submit Request</button>
        <button class="btn" type="button" onclick="closeModal()">Cancel</button>
      </div>
    </div>
  `);
}

function submitMedRequest(medId) {
  const p = currentPatient();
  const m = DB.medicines.find(x => x.id === medId);
  if (!p || !m) return;
  const qty = Math.max(1, parseInt(document.getElementById('mReqQty').value || '1', 10));
  if (qty > m.stock) return toast(`Only ${m.stock} unit(s) available`, 'error');
  const notes = document.getElementById('mReqNotes').value.trim();
  DB.medRequests.push({
    id: DB.seq.medReq++,
    patient_id: p.id,
    medicine_id: m.id,
    medicine_name: m.name,
    qty,
    notes,
    status: 'Pending',
    date: today()
  });
  saveState();
  closeModal();
  renderPatientMedReqs();
  renderPatientKpis();
  toast('Medicine request sent to pharmacy', 'success');
}

function renderPatientMedReqs() {
  const p = currentPatient();
  const tbody = document.getElementById('pMedReqsTbody');
  const list = DB.medRequests.filter(r => r.patient_id === p.id).sort((a, b) => b.id - a.id);
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No medicine requests yet.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(r => {
    const m = DB.medicines.find(x => x.id === r.medicine_id);
    return `
      <tr>
        <td>#${r.id}</td>
        <td>${r.date}</td>
        <td><strong>${m ? escapeHtml(m.name) : escapeHtml(r.medicine_name || '—')}</strong></td>
        <td>${r.qty}</td>
        <td>${escapeHtml(r.notes || '—')}</td>
        <td><span class="status-pill ${reqStatusCls(r.status)}">${r.status}</span></td>
      </tr>
    `;
  }).join('');
}

function renderPatientTreatments() {
  const p = currentPatient();
  const tbody = document.getElementById('pTreatmentsTbody');
  const list = DB.treatments.filter(t => t.patient_id === p.id).sort((a, b) => b.date.localeCompare(a.date));
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-row">No treatment records yet.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(t => {
    const d = DB.doctors.find(x => x.id === t.doctor_id);
    return `
      <tr>
        <td>#${t.id}</td>
        <td>${t.date}</td>
        <td>${d ? escapeHtml(d.name) : '—'}</td>
        <td>${t.medicine ? `<span class="status-pill status-instock">${escapeHtml(t.medicine)}</span>` : '<span class="muted">—</span>'}</td>
        <td>${escapeHtml(t.details)}</td>
      </tr>
    `;
  }).join('');
}

function renderPatientHospital() {
  const tbody = document.getElementById('pHospitalTbody');
  tbody.innerHTML = DB.maintenance.map(m => `
    <tr>
      <td><strong>${escapeHtml(m.unit)}</strong></td>
      <td>${escapeHtml(m.department || '')}</td>
      <td>${escapeHtml(m.category || '')}</td>
      <td><span class="status-pill ${maintStatusCls(m.status)}">${escapeHtml(m.status)}</span></td>
      <td class="muted">${escapeHtml(m.notes || '—')}</td>
      <td>${escapeHtml(m.updated || today())}</td>
    </tr>
  `).join('');
}

function submitFeedback() {
  const p = currentPatient();
  if (!p) return;
  const message = document.getElementById('fbMessage').value.trim();
  if (!message) return toast('Please write your feedback', 'error');
  DB.feedback.push({ id: DB.seq.fb++, patient_id: p.id, message, date: today() });
  saveState();
  document.getElementById('fbMessage').value = '';
  renderPatientFeedback();
  toast('Feedback submitted — thank you!', 'success');
}

function renderPatientFeedback() {
  const p = currentPatient();
  const tbody = document.getElementById('pFeedbackTbody');
  const list = DB.feedback.filter(f => f.patient_id === p.id).sort((a, b) => b.id - a.id);
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="3" class="empty-row">You have not submitted feedback yet.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(f => `
    <tr><td>#${f.id}</td><td>${f.date}</td><td>${escapeHtml(f.message)}</td></tr>
  `).join('');
}

/* ******************* 24/7 CUSTOMER SUPPORT MODULE ************************ */
function submitPublicSupport() {
  const name = document.getElementById('pubSupName').value.trim();
  const contact = document.getElementById('pubSupPhone').value.trim();
  const topic = document.getElementById('pubSupTopic').value;
  const urgency = document.getElementById('pubSupUrgency').value;
  const message = document.getElementById('pubSupMsg').value.trim();
  if (!name || !contact || !message) return toast('Please fill in your name, contact, and message', 'error');

  DB.supportTickets.unshift({
    id: DB.seq.support++,
    patient_id: SESSION.role === 'patient' ? SESSION.id : null,
    name,
    contact,
    topic,
    urgency,
    message,
    status: 'Open',
    date: today()
  });
  saveState();
  document.getElementById('pubSupName').value = '';
  document.getElementById('pubSupPhone').value = '';
  document.getElementById('pubSupMsg').value = '';
  toast('24/7 Support ticket submitted! Our team will respond right away.', 'success');
}

function openQuickSupportModal() {
  const pName = SESSION.role === 'patient' ? currentPatient().name : '';
  openModal('24/7 Live Customer Support', `
    <div class="grid" style="grid-template-columns:1fr; gap:12px">
      <div class="subform" style="margin-top:0">
        <div class="row-between">
          <strong>Emergency Helpline (24 Hours)</strong>
          <span class="badge-24">Live Now</span>
        </div>
        <div style="font-size:20px;font-weight:800;color:var(--accent-hover);margin-top:4px">+91 1800-102-4090</div>
        <div class="muted small mt-8">WhatsApp Desk: +91 98290-24007 • support@carepulsehospital.in</div>
      </div>
      <div class="field"><label for="qSupName">Your Name</label><input id="qSupName" value="${escapeHtml(pName)}" placeholder="Full name" /></div>
      <div class="field"><label for="qSupContact">Phone / Email</label><input id="qSupContact" placeholder="+91 98xxxxxx" /></div>
      <div class="field"><label for="qSupTopic">Topic</label>
        <select id="qSupTopic">
          <option>24/7 Emergency Info</option>
          <option>Appointment Help</option>
          <option>Medicine / Pharmacy</option>
          <option>Doctor Consultation</option>
          <option>Hospital Facility</option>
        </select>
      </div>
      <div class="field"><label for="qSupUrgency">Urgency</label>
        <select id="qSupUrgency"><option>Normal</option><option selected>High</option><option>Critical</option></select>
      </div>
      <div class="field"><label for="qSupMsg">Message</label><textarea id="qSupMsg" placeholder="Describe how our 24/7 team can help..."></textarea></div>
      <div class="row">
        <button class="btn accent grow" type="button" onclick="submitQuickSupport()">Submit Urgent Request</button>
        <button class="btn" type="button" onclick="closeModal()">Close</button>
      </div>
    </div>
  `);
}

function submitQuickSupport() {
  const name = document.getElementById('qSupName').value.trim();
  const contact = document.getElementById('qSupContact').value.trim();
  const topic = document.getElementById('qSupTopic').value;
  const urgency = document.getElementById('qSupUrgency').value;
  const message = document.getElementById('qSupMsg').value.trim();
  if (!name || !contact || !message) return toast('Name, contact, and message are required', 'error');

  DB.supportTickets.unshift({
    id: DB.seq.support++,
    patient_id: SESSION.role === 'patient' ? SESSION.id : null,
    name,
    contact,
    topic,
    urgency,
    message,
    status: 'Open',
    date: today()
  });
  saveState();
  closeModal();
  if (SESSION.role === 'admin') { renderSupportAdmin(); renderAdminKpis(); }
  if (SESSION.role === 'patient') renderPatientSupport();
  toast('Support ticket sent to 24/7 Care Desk!', 'success');
}

function renderSupportAdmin() {
  const filter = document.getElementById('admSupStatus')?.value || 'All';
  const tbody = document.getElementById('supportAdminTbody');
  if (!tbody) return;
  const list = DB.supportTickets.filter(t => filter === 'All' || t.status === filter);
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="9" class="empty-row">No support tickets found.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(t => `
    <tr>
      <td>#${t.id}</td>
      <td>${t.date}</td>
      <td><strong>${escapeHtml(t.name)}</strong></td>
      <td>${escapeHtml(t.contact)}</td>
      <td>${escapeHtml(t.topic)}</td>
      <td><span class="status-pill ${priorityCls(t.urgency)}">${escapeHtml(t.urgency)}</span></td>
      <td>${escapeHtml(t.message)}</td>
      <td><span class="status-pill ${supportStatusCls(t.status)}">${escapeHtml(t.status)}</span></td>
      <td class="right">
        ${t.status === 'Open' ? `<button class="btn sm" type="button" onclick="updateSupportStatus(${t.id}, 'In Progress')">Start</button>` : ''}
        ${t.status !== 'Resolved' ? `<button class="btn sm green" type="button" onclick="updateSupportStatus(${t.id}, 'Resolved')">Resolve</button>` : ''}
        <button class="btn sm warn" type="button" onclick="deleteSupportTicket(${t.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function updateSupportStatus(id, status) {
  const t = DB.supportTickets.find(x => x.id === id);
  if (!t) return;
  t.status = status;
  saveState();
  renderSupportAdmin();
  renderAdminKpis();
  toast(`Ticket #${id} marked ${status}`, status === 'Resolved' ? 'success' : 'info');
}

function deleteSupportTicket(id) {
  DB.supportTickets = DB.supportTickets.filter(x => x.id !== id);
  saveState();
  renderSupportAdmin();
  renderAdminKpis();
  toast('Support ticket removed', 'info');
}

function submitPatientSupport() {
  const p = currentPatient();
  if (!p) return;
  const contact = document.getElementById('pSupContact').value.trim();
  const topic = document.getElementById('pSupTopic').value;
  const urgency = document.getElementById('pSupUrgency').value;
  const message = document.getElementById('pSupMsg').value.trim();
  if (!contact || !message) return toast('Contact and message are required', 'error');

  DB.supportTickets.unshift({
    id: DB.seq.support++,
    patient_id: p.id,
    name: p.name,
    contact,
    topic,
    urgency,
    message,
    status: 'Open',
    date: today()
  });
  saveState();
  document.getElementById('pSupMsg').value = '';
  renderPatientSupport();
  toast('Support ticket sent to 24/7 desk', 'success');
}

function renderPatientSupport() {
  const p = currentPatient();
  const tbody = document.getElementById('pSupportTbody');
  if (!p || !tbody) return;
  const list = DB.supportTickets.filter(t => t.patient_id === p.id);
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No support tickets submitted yet.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(t => `
    <tr>
      <td>#${t.id}</td>
      <td>${t.date}</td>
      <td>${escapeHtml(t.topic)}</td>
      <td><span class="status-pill ${priorityCls(t.urgency)}">${escapeHtml(t.urgency)}</span></td>
      <td>${escapeHtml(t.message)}</td>
      <td><span class="status-pill ${supportStatusCls(t.status)}">${escapeHtml(t.status)}</span></td>
    </tr>
  `).join('');
}

function supportStatusCls(status) {
  if (status === 'Resolved') return 'status-resolved';
  if (status === 'In Progress') return 'status-booked';
  return 'status-warn';
}

/* ***************************** UTILITIES ********************************** */
function today() {
  return new Date().toISOString().slice(0, 10);
}

function withinRange(dateStr, from, to) {
  if (from && dateStr < from) return false;
  if (to && dateStr > to) return false;
  return true;
}

function escapeHtml(str) {
  return String(str == null ? '' : str).replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function getInitials(name) {
  const parts = String(name || 'DR').replace(/^Dr\.?\s*/i, '').trim().split(/\s+/);
  return (parts[0]?.[0] || 'D') + (parts[1]?.[0] || '');
}

function stockBadge(qty) {
  const n = Number(qty) || 0;
  if (n <= 0) return { label: 'Out of Stock', cls: 'status-outofstock' };
  if (n <= 15) return { label: 'Low Stock', cls: 'status-lowstock' };
  return { label: 'In Stock', cls: 'status-instock' };
}

function maintStatusCls(status) {
  if (status === 'Operational') return 'status-operational';
  if (status === 'Resolved') return 'status-resolved';
  if (status === 'Scheduled') return 'status-scheduled';
  return 'status-maintenance';
}

function priorityCls(prio) {
  if (prio === 'Critical') return 'status-critical';
  if (prio === 'High') return 'status-warn';
  if (prio === 'Medium') return 'status-booked';
  return 'status-neutral';
}

function reqStatusCls(status) {
  if (status === 'Fulfilled') return 'status-fulfilled';
  if (status === 'Rejected') return 'status-rejected';
  return 'status-pending';
}

/* ***************************** BOOTSTRAP ********************************** */
applyTheme(localStorage.getItem(THEME_KEY) || 'light');
setWho();
setLayerUI('public');

// AutoPulse AI Static Frontend Controller (Netlify-ready, mirrors Flask backend logic)
const DEFAULT_SERVICE_CENTRES = [
  {
    id: 1,
    name: "AutoCare Pro Hub",
    address: "42 Anna Salai, Teynampet, Chennai",
    phone: "+91 98400 11223",
    rating: 4.8,
    working_hours: "08:00 AM - 08:00 PM",
    services: ["General Service", "Brake Repair", "AC Repair", "Diagnostics"],
    lat: 13.0418,
    lng: 80.2496,
  },
  {
    id: 2,
    name: "SpeedFix Motors",
    address: "18 OMR IT Expressway, Thoraipakkam, Chennai",
    phone: "+91 98400 44556",
    rating: 4.6,
    working_hours: "09:00 AM - 07:30 PM",
    services: ["Engine Tune-up", "Oil Change", "Battery Check", "Wheel Alignment"],
    lat: 12.9388,
    lng: 80.2330,
  },
  {
    id: 3,
    name: "Metro Auto Experts",
    address: "95 Velachery Main Rd, Chennai",
    phone: "+91 98400 77889",
    rating: 4.5,
    working_hours: "08:30 AM - 08:00 PM",
    services: ["Suspension", "Denting & Painting", "Tyre Replacement", "EV Check"],
    lat: 12.9756,
    lng: 80.2207,
  },
];

const DEFAULT_HEALTH_RECORDS = [
  {
    id: 101,
    date: "2026-08-14",
    centre: "AutoCare Pro Hub",
    repair_details: "Periodic 30,000 km service & brake pad inspection",
    replaced_parts: "Engine Oil (5W-30), Oil Filter, Air Filter",
    inspection_summary: "All systems normal; front brake pads at 45%.",
    cost: 6450,
  },
  {
    id: 102,
    date: "2026-02-10",
    centre: "SpeedFix Motors",
    repair_details: "Wheel alignment, balancing & battery load test",
    replaced_parts: "Wiper Blades (Set)",
    inspection_summary: "Battery voltage healthy at 12.6V; tyres rotated.",
    cost: 2100,
  },
];

const STATUS_STEPS = [
  "Vehicle received",
  "Inspection in progress",
  "Repair in progress",
  "Service completed",
  "Ready for delivery",
];

const PROBLEM_KNOWLEDGE_BASE = [
  {
    keywords: ["squeak", "grind", "brake", "stopping", "pedal soft"],
    problem: "Worn Brake Pads / Brake Fluid Issue",
    causes: "Brake pad thickness below 3mm, warped rotors, or air/moisture in brake lines.",
    solutions: "Inspect brake pads and rotors immediately. Replace worn pads and bleed/flush brake fluid.",
    severity: "High",
    professional_required: true,
  },
  {
    keywords: ["smoke", "overheat", "temperature", "coolant", "steam", "radiator"],
    problem: "Engine Overheating / Cooling System Leak",
    causes: "Low coolant level, stuck thermostat, radiator leak, or failing water pump.",
    solutions: "Pull over safely and let the engine cool. Check coolant reservoir for leaks and tow to a service centre if overheating persists.",
    severity: "High",
    professional_required: true,
  },
  {
    keywords: ["battery", "won't start", "clicking", "dim light", "crank"],
    problem: "Weak Battery or Faulty Alternator",
    causes: "Aged battery (3+ years), corroded terminals, or insufficient alternator charging output.",
    solutions: "Test battery voltage (should be ~12.6V off, ~14.2V running). Clean terminals or replace battery.",
    severity: "Medium",
    professional_required: true,
  },
  {
    keywords: ["vibration", "shake", "steering", "pulling", "uneven tyre"],
    problem: "Wheel Misalignment or Unbalanced Tyres",
    causes: "Pothole impact, uneven tyre wear, low tyre pressure, or worn tie-rod ends.",
    solutions: "Check tyre pressure immediately and schedule wheel balancing and alignment.",
    severity: "Medium",
    professional_required: true,
  },
  {
    keywords: ["oil", "leak", "puddle", "burning smell"],
    problem: "Engine Oil Leak / Low Lubrication",
    causes: "Worn valve cover gasket, loose drain plug, or degraded oil filter seal.",
    solutions: "Check dipstick level. Top up with recommended grade oil temporarily and repair the leak promptly.",
    severity: "High",
    professional_required: true,
  },
];

const STORAGE_KEYS = {
  users: "autopulse_users",
  currentUser: "autopulse_current_user",
  tracking: "autopulse_live_tracking",
};

function formatEta(hoursFromNow) {
  const dt = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, "0");
  const day = String(dt.getDate()).padStart(2, "0");
  let hours = dt.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const mins = String(dt.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${String(hours).padStart(2, "0")}:${mins} ${ampm}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getStoredUsers() {
  const defaults = {
    "demo@autopulse.ai": { name: "Demo User", password: "demo123", role: "user" },
    "centre@autopulse.ai": { name: "AutoCare Pro Hub", password: "centre123", role: "service_centre" },
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || "{}");
    return { ...defaults, ...saved };
  } catch {
    return defaults;
  }
}

function registerLocalUser({ name, email, password, role }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, error: "Email and password are required." };
  }
  const users = getStoredUsers();
  if (users[cleanEmail]) {
    return { ok: false, error: "Account already exists." };
  }
  users[cleanEmail] = { name: name || "Vehicle Owner", password, role: role || "user" };
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  return { ok: true, message: "Registration successful!", email: cleanEmail, role: role || "user" };
}

function loginLocalUser({ email, password, role }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  const users = getStoredUsers();
  const user = users[cleanEmail];
  if (!user || user.password !== password) {
    return { ok: false, error: "Invalid email or password." };
  }
  if (user.role !== role) {
    return { ok: false, error: `Please use the ${user.role} login tab.` };
  }
  const sessionUser = { email: cleanEmail, name: user.name, role: user.role };
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(sessionUser));
  return { ok: true, message: "Login successful!", user: sessionUser };
}

function getTrackingState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.tracking) || "null");
    if (saved && typeof saved.step_index === "number" && saved.estimated_completion) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  const initial = {
    step_index: 1,
    status: STATUS_STEPS[1],
    estimated_completion: formatEta(3),
    lat: 13.0418,
    lng: 80.2496,
    gps_mode: "Simulated GPS Tracking",
  };
  localStorage.setItem(STORAGE_KEYS.tracking, JSON.stringify(initial));
  return initial;
}

function detectProblemLocal(symptoms = "", imageFilename = "") {
  const text = `${symptoms} ${imageFilename}`.toLowerCase();
  let bestMatch = null;
  let bestScore = 0;

  for (const item of PROBLEM_KNOWLEDGE_BASE) {
    const score = item.keywords.reduce((acc, kw) => acc + (text.includes(kw) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = item;
    }
  }

  if (bestMatch) {
    return {
      detected_problem: bestMatch.problem,
      possible_causes: bestMatch.causes,
      suggested_solutions: bestMatch.solutions,
      severity: bestMatch.severity,
      professional_service_required: bestMatch.professional_required,
      confidence: Math.min(0.96, 0.72 + bestScore * 0.08),
    };
  }

  return {
    detected_problem: "General Inspection Recommended",
    possible_causes: "Minor sensor drift, routine wear and tear, or unspecified mechanical noise.",
    suggested_solutions: "Run an OBD-II diagnostic scan and perform a visual inspection at a nearby service centre.",
    severity: "Low",
    professional_service_required: false,
    confidence: 0.65,
  };
}

function predictMaintenanceLocal(brand, model, year, kmDriven) {
  const currentYear = new Date().getFullYear();
  const parsedYear = parseInt(year, 10) || currentYear;
  const age = Math.max(0, currentYear - parsedYear);
  const km = Math.max(0, parseInt(kmDriven, 10) || 0);

  const oilRemaining = 10000 - (km % 10000);
  const brakeRemaining = 15000 - (km % 15000);
  const tyreRemaining = 45000 - (km % 45000);
  const generalRemaining = 20000 - (km % 20000);

  const alerts = [
    {
      component: "Engine Oil Change",
      due_in_km: oilRemaining,
      status: oilRemaining <= 1500 ? "Urgent" : (oilRemaining <= 3500 ? "Upcoming" : "Good"),
      recommendation: "Replace engine oil and oil filter to maintain engine efficiency.",
    },
    {
      component: "Brake Inspection",
      due_in_km: brakeRemaining,
      status: brakeRemaining <= 2000 ? "Urgent" : (brakeRemaining <= 4500 ? "Upcoming" : "Good"),
      recommendation: "Check brake pad thickness, discs, and brake fluid level.",
    },
    {
      component: "Battery Health Check",
      due_in_km: Math.max(0, 40000 - (km % 40000)),
      status: age >= 4 ? "Urgent" : (age === 3 ? "Upcoming" : "Good"),
      recommendation: "Load-test battery cells and inspect terminals for corrosion.",
    },
    {
      component: "Tyre Replacement / Rotation",
      due_in_km: tyreRemaining,
      status: tyreRemaining <= 4000 ? "Urgent" : (tyreRemaining <= 10000 ? "Upcoming" : "Good"),
      recommendation: "Inspect tread depth and rotate tyres for even wear.",
    },
    {
      component: "General Servicing",
      due_in_km: generalRemaining,
      status: generalRemaining <= 2500 ? "Urgent" : (generalRemaining <= 6000 ? "Upcoming" : "Good"),
      recommendation: "Full multi-point inspection, air/cabin filter check, and fluid top-up.",
    },
  ];

  const healthScore = Math.max(45, 100 - age * 3 - Math.floor(km / 15000) * 4);

  return {
    vehicle: `${brand} ${model} (${parsedYear})`,
    age_years: age,
    kilometers_driven: km,
    health_score: healthScore,
    alerts,
  };
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("centresList")) {
    loadServiceCentres();
    loadLiveTracking();
    loadHealthRecords();
    runPredictiveMaintenance();
  }
});

function loadServiceCentres() {
  const container = document.getElementById("centresList");
  container.innerHTML = DEFAULT_SERVICE_CENTRES.map(c => `
    <div class="col-md-4 mb-3">
      <div class="card-modern p-3 h-100">
        <div class="d-flex justify-content-between">
          <h6 class="fw-bold mb-1">${escapeHtml(c.name)}</h6>
          <span class="badge bg-warning text-dark">★ ${escapeHtml(c.rating)}</span>
        </div>
        <p class="small text-muted mb-1">${escapeHtml(c.address)}</p>
        <p class="small mb-1"><strong>Phone:</strong> ${escapeHtml(c.phone)}</p>
        <p class="small mb-2"><strong>Hours:</strong> ${escapeHtml(c.working_hours)}</p>
        <p class="small text-primary mb-3">${c.services.map(escapeHtml).join(" • ")}</p>
        <button class="btn btn-sm btn-primary w-100" onclick="bookService(${c.id})">Book Service</button>
      </div>
    </div>
  `).join("");
}

function bookService(centreId) {
  const tracking = {
    step_index: 0,
    status: STATUS_STEPS[0],
    estimated_completion: formatEta(4),
    lat: 13.0418,
    lng: 80.2496,
    gps_mode: "Simulated GPS Tracking",
  };
  localStorage.setItem(STORAGE_KEYS.tracking, JSON.stringify(tracking));
  alert(`Booking confirmed at centre #${centreId}!`);
  loadLiveTracking();
}

function loadLiveTracking() {
  const data = getTrackingState();
  const box = document.getElementById("trackingSteps");
  document.getElementById("etaText").textContent = data.estimated_completion;
  box.innerHTML = STATUS_STEPS.map((s, idx) => {
    const cls = idx < data.step_index ? "done" : (idx === data.step_index ? "active" : "");
    return `<div class="col-md-2 col-6 mb-2"><div class="step-item ${cls}">${idx + 1}. ${escapeHtml(s)}</div></div>`;
  }).join("");
}

function advanceStatus() {
  const data = getTrackingState();
  const idx = (data.step_index + 1) % STATUS_STEPS.length;
  data.step_index = idx;
  data.status = STATUS_STEPS[idx];
  localStorage.setItem(STORAGE_KEYS.tracking, JSON.stringify(data));
  loadLiveTracking();
}

function runProblemDetection(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  const symptoms = String(formData.get("symptoms") || "");
  const imageFile = formData.get("image");
  const filename = imageFile && imageFile.name ? imageFile.name : "";
  const data = detectProblemLocal(symptoms, filename);
  const badgeColor = data.severity === "High" ? "danger" : (data.severity === "Medium" ? "warning text-dark" : "success");
  document.getElementById("aiResult").innerHTML = `
    <div class="alert alert-light border mt-3">
      <h6>${escapeHtml(data.detected_problem)} <span class="badge bg-${badgeColor} ms-2">${escapeHtml(data.severity)} Severity</span></h6>
      <p class="small mb-1"><strong>Causes:</strong> ${escapeHtml(data.possible_causes)}</p>
      <p class="small mb-1"><strong>Suggested Solution:</strong> ${escapeHtml(data.suggested_solutions)}</p>
      <p class="small mb-0"><strong>Professional Service Required:</strong> ${data.professional_service_required ? "Yes" : "Optional"}</p>
    </div>
  `;
}

function runPredictiveMaintenance(e) {
  if (e) e.preventDefault();
  const brand = document.getElementById("pmBrand").value;
  const model = document.getElementById("pmModel").value;
  const year = document.getElementById("pmYear").value;
  const kmDriven = document.getElementById("pmKm").value;
  const data = predictMaintenanceLocal(brand, model, year, kmDriven);
  document.getElementById("healthScore").textContent = `${data.health_score}%`;
  document.getElementById("pmAlerts").innerHTML = data.alerts.map(a => `
    <tr>
      <td>${escapeHtml(a.component)}</td>
      <td>${a.due_in_km.toLocaleString()} km</td>
      <td><span class="badge bg-${a.status === "Urgent" ? "danger" : (a.status === "Upcoming" ? "warning text-dark" : "success")}">${escapeHtml(a.status)}</span></td>
      <td class="small">${escapeHtml(a.recommendation)}</td>
    </tr>
  `).join("");
}

function loadHealthRecords() {
  document.getElementById("recordsBody").innerHTML = DEFAULT_HEALTH_RECORDS.map(r => `
    <tr>
      <td>${escapeHtml(r.date)}</td>
      <td>${escapeHtml(r.centre)}</td>
      <td>${escapeHtml(r.repair_details)}</td>
      <td>${escapeHtml(r.replaced_parts)}</td>
      <td>₹${r.cost.toLocaleString()}</td>
    </tr>
  `).join("");
}

window.registerLocalUser = registerLocalUser;
window.loginLocalUser = loginLocalUser;
window.bookService = bookService;
window.advanceStatus = advanceStatus;
window.runProblemDetection = runProblemDetection;
window.runPredictiveMaintenance = runPredictiveMaintenance;

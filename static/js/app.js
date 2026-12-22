// AutoPulse AI Frontend Controller
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("centresList")) {
    loadServiceCentres();
    loadLiveTracking();
    loadHealthRecords();
    runPredictiveMaintenance();
  }
});

async function loadServiceCentres() {
  const res = await fetch("/api/service-centres");
  const centres = await res.json();
  const container = document.getElementById("centresList");
  container.innerHTML = centres.map(c => `
    <div class="col-md-4 mb-3">
      <div class="card-modern p-3 h-100">
        <div class="d-flex justify-content-between">
          <h6 class="fw-bold mb-1">${c.name}</h6>
          <span class="badge bg-warning text-dark">★ ${c.rating}</span>
        </div>
        <p class="small text-muted mb-1">${c.address}</p>
        <p class="small mb-1"><strong>Phone:</strong> ${c.phone}</p>
        <p class="small mb-2"><strong>Hours:</strong> ${c.working_hours}</p>
        <p class="small text-primary mb-3">${c.services.join(" • ")}</p>
        <button class="btn btn-sm btn-primary w-100" onclick="bookService(${c.id})">Book Service</button>
      </div>
    </div>
  `).join("");
}

async function bookService(centreId) {
  const res = await fetch("/api/book-service", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ centre_id: centreId })
  });
  const data = await res.json();
  alert(data.message);
  loadLiveTracking();
}

async function loadLiveTracking() {
  const res = await fetch("/api/live-tracking");
  const data = await res.json();
  const box = document.getElementById("trackingSteps");
  document.getElementById("etaText").textContent = data.estimated_completion;
  box.innerHTML = data.steps.map((s, idx) => {
    const cls = idx < data.step_index ? "done" : (idx === data.step_index ? "active" : "");
    return `<div class="col-md-2 col-6 mb-2"><div class="step-item ${cls}">${idx + 1}. ${s}</div></div>`;
  }).join("");
}

async function advanceStatus() {
  await fetch("/api/live-tracking/advance", { method: "POST" });
  loadLiveTracking();
}

async function runProblemDetection(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  const res = await fetch("/api/detect-problem", { method: "POST", body: formData });
  const data = await res.json();
  const badgeColor = data.severity === "High" ? "danger" : (data.severity === "Medium" ? "warning text-dark" : "success");
  document.getElementById("aiResult").innerHTML = `
    <div class="alert alert-light border mt-3">
      <h6>${data.detected_problem} <span class="badge bg-${badgeColor} ms-2">${data.severity} Severity</span></h6>
      <p class="small mb-1"><strong>Causes:</strong> ${data.possible_causes}</p>
      <p class="small mb-1"><strong>Suggested Solution:</strong> ${data.suggested_solutions}</p>
      <p class="small mb-0"><strong>Professional Service Required:</strong> ${data.professional_service_required ? "Yes" : "Optional"}</p>
    </div>
  `;
}

async function runPredictiveMaintenance(e) {
  if (e) e.preventDefault();
  const payload = {
    brand: document.getElementById("pmBrand").value,
    model: document.getElementById("pmModel").value,
    year: document.getElementById("pmYear").value,
    km_driven: document.getElementById("pmKm").value
  };
  const res = await fetch("/api/predict-maintenance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  document.getElementById("healthScore").textContent = `${data.health_score}%`;
  document.getElementById("pmAlerts").innerHTML = data.alerts.map(a => `
    <tr>
      <td>${a.component}</td>
      <td>${a.due_in_km.toLocaleString()} km</td>
      <td><span class="badge bg-${a.status === 'Urgent' ? 'danger' : (a.status === 'Upcoming' ? 'warning text-dark' : 'success')}">${a.status}</span></td>
      <td class="small">${a.recommendation}</td>
    </tr>
  `).join("");
}

async function loadHealthRecords() {
  const res = await fetch("/api/health-records");
  const records = await res.json();
  document.getElementById("recordsBody").innerHTML = records.map(r => `
    <tr>
      <td>${r.date}</td>
      <td>${r.centre}</td>
      <td>${r.repair_details}</td>
      <td>${r.replaced_parts}</td>
      <td>₹${r.cost.toLocaleString()}</td>
    </tr>
  `).join("");
}

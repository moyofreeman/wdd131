/* Halisupi High School – site scripts */

const events = [
  { term: 1, period: "January", title: "School opens and learner registration", type: "Academic" },
  { term: 1, period: "February", title: "Form 1 orientation and parents' meeting", type: "Community" },
  { term: 1, period: "March", title: "Inter-house athletics", type: "Sport" },
  { term: 2, period: "May", title: "Mid-year assessments", type: "Academic" },
  { term: 2, period: "June", title: "Career guidance and open day", type: "Community" },
  { term: 2, period: "July", title: "Inter-school sports competitions", type: "Sport" },
  { term: 3, period: "September", title: "Mock examinations for Form 4", type: "Academic" },
  { term: 3, period: "October", title: "ZIMSEC examinations begin", type: "Academic" },
  { term: 3, period: "November", title: "Prize-giving and end-of-year closing", type: "Community" }
];

const subjects = [
  { name: "English Language", area: "Languages" },
  { name: "Ndebele", area: "Languages" },
  { name: "Mathematics", area: "Sciences" },
  { name: "Combined Science", area: "Sciences" },
  { name: "Agriculture", area: "Sciences" },
  { name: "Computer Science", area: "Sciences" },
  { name: "History", area: "Humanities" },
  { name: "Geography", area: "Humanities" },
  { name: "Heritage Studies", area: "Humanities" },
  { name: "Food Technology", area: "Practical" },
  { name: "Technical Graphics", area: "Practical" },
  { name: "Physical Education and Arts", area: "Practical" }
];

/* amount: null means the bursar must be contacted for the current figure */
const fees = [
  { item: "Tuition (per term)", amount: null },
  { item: "Development levy (per term)", amount: null },
  { item: "Examination fees (per subject)", amount: null }
];

const results = [
  { year: 2023, passRate: null },
  { year: 2024, passRate: null },
  { year: 2025, passRate: null }
];

const STORAGE_KEY = "halisupiEnquiries";
const DRAFT_KEY = "halisupiDraft";

/* ---------- Navigation ---------- */
function setupNav() {
  const toggle = document.querySelector("#nav-toggle");
  const nav = document.querySelector("#site-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  });
}

/* ---------- Events (home page) ---------- */
function renderEvents(term) {
  const list = document.querySelector("#event-list");
  if (!list) return;
  const shown = term === "all" ? events : events.filter((e) => e.term === Number(term));
  list.innerHTML = shown
    .map((e) => `<li><span class="when">Term ${e.term} – ${e.period}</span>${e.title}<span class="tag">${e.type}</span></li>`)
    .join("");
  const count = document.querySelector("#event-count");
  if (count) {
    count.textContent = `Showing ${shown.length} ${shown.length === 1 ? "event" : "events"}`;
  }
}

function setupEvents() {
  const select = document.querySelector("#term-filter");
  if (!select) return;
  select.addEventListener("change", () => renderEvents(select.value));
  renderEvents(select.value);
}

/* ---------- Subjects (curriculum page) ---------- */
function renderSubjects(area) {
  const list = document.querySelector("#subject-list");
  if (!list) return;
  const shown = area === "all" ? subjects : subjects.filter((s) => s.area === area);
  list.innerHTML = shown
    .map((s) => `<li>${s.name}<span class="tag">${s.area}</span></li>`)
    .join("");
  const count = document.querySelector("#subject-count");
  if (count) count.textContent = `${shown.length} of ${subjects.length} subjects`;
}

function setupSubjects() {
  const select = document.querySelector("#area-filter");
  if (!select) return;
  select.addEventListener("change", () => renderSubjects(select.value));
  renderSubjects(select.value);
}

/* ---------- Fees and results tables ---------- */
function renderFees() {
  const body = document.querySelector("#fee-body");
  if (!body) return;
  body.innerHTML = fees
    .map((f) => `<tr><td>${f.item}</td><td>${f.amount === null ? "Confirm with the school bursar" : `US$${f.amount.toFixed(2)}`}</td></tr>`)
    .join("");
}

function renderResults() {
  const body = document.querySelector("#results-body");
  if (!body) return;
  body.innerHTML = results
    .map((r) => `<tr><td>${r.year}</td><td>${r.passRate === null ? "Available from the school office" : `${r.passRate}%`}</td></tr>`)
    .join("");
}

/* ---------- Enquiry form with localStorage ---------- */
function getEnquiries() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function showMessage(text, type) {
  const box = document.querySelector("#form-message");
  box.textContent = text;
  box.className = `form-message ${type}`;
}

function setupEnquiryForm() {
  const form = document.querySelector("#enquiry-form");
  if (!form) return;

  const draft = JSON.parse(localStorage.getItem(DRAFT_KEY)) || {};
  Object.entries(draft).forEach(([name, value]) => {
    const field = form.elements[name];
    if (field && field.type !== "radio") field.value = value;
  });

  form.addEventListener("input", () => {
    const data = Object.fromEntries(new FormData(form));
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!form.checkValidity()) {
      showMessage("Please complete all required fields with valid details.", "error");
      return;
    }
    const saved = getEnquiries();
    saved.push({ ...data, sent: new Date().toISOString() });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    localStorage.removeItem(DRAFT_KEY);
    showMessage(`Thank you, ${data.parent}. Your enquiry for ${data.learner} (Form ${data.form}) has been recorded. The school will contact you on ${data.phone}.`, "ok");
    form.reset();
  });
}

/* ---------- Footer year ---------- */
function setYear() {
  const year = document.querySelector("#year");
  if (year) year.textContent = `${new Date().getFullYear()}`;
}

setupNav();
setupEvents();
setupSubjects();
renderFees();
renderResults();
setupEnquiryForm();
setYear();

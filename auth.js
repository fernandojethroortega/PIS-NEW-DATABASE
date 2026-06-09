/*
  auth.js
  Handles login, registration, logout, and role-based page protection.
*/

document.addEventListener("DOMContentLoaded", () => {
  seedDemoData();

  const loginForm = document.getElementById("loginForm");
  if (loginForm) loginForm.addEventListener("submit", handleLogin);

  const registerForm = document.getElementById("registerForm");
  if (registerForm) registerForm.addEventListener("submit", handleRegister);

  if (window.location.pathname.endsWith("dashboard.html")) {
    initializeDashboardApp();
  }
});

function handleLogin(event) {
  event.preventDefault();

  const email = sanitizeInput(document.getElementById("email").value).toLowerCase();
  const password = document.getElementById("password").value;
  const users = getData(STORAGE_KEYS.users);

  const user = users.find(account =>
    account.email.toLowerCase() === email &&
    account.password === password &&
    account.status === "Active"
  );

  if (!user) {
    alert("Invalid account, inactive account, or wrong password.");
    return;
  }

  saveData(STORAGE_KEYS.session, {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    teacherId: user.teacherId
  });

  window.location.href = "dashboard.html";
}

function fileToBase64(file) {
  return new Promise((resolve) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

async function handleRegister(event) {
  event.preventDefault();

  const profilePicture = await fileToBase64(document.getElementById("profilePicture").files[0]);

  const users = getData(STORAGE_KEYS.users);
  const teachers = getData(STORAGE_KEYS.teachers);
  const email = sanitizeInput(document.getElementById("email").value).toLowerCase();

  if (users.some(user => user.email.toLowerCase() === email)) {
    alert("This email is already registered.");
    return;
  }

  const userId = generateId("user");
  const teacherId = generateId("teacher");
  const name = sanitizeInput(document.getElementById("name").value);

  users.push({
    id: userId,
    name,
    email,
    password: document.getElementById("password").value,
    role: "Teacher",
    status: "Pending",
    teacherId
  });

  teachers.push({
    id: teacherId,
    userId,
    employeeNumber: sanitizeInput(document.getElementById("employeeNumber").value),
    name,
    sex: "",
    birthDate: "",
    age: "",
    address: "",
    contactNumber: "",
    email,
    position: sanitizeInput(document.getElementById("position").value),
    department: sanitizeInput(document.getElementById("department").value),
    specialization: sanitizeInput(document.getElementById("specialization").value),
    advisoryClass: "",
    gradeLevel: "",
    yearsInService: "",
    employmentStatus: "",
    status: "Pending",
    profilePicture
  });

  saveData(STORAGE_KEYS.users, users);
  saveData(STORAGE_KEYS.teachers, teachers);

  alert("Registration submitted. Demo note: Admin must activate the account before login.");
  window.location.href = "login.html";
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.session);
  window.location.href = "login.html";
}

function initializeDashboardApp() {
  const session = requireLogin();
  if (!session) return;

  document.getElementById("currentUserName").textContent = session.name;
  document.getElementById("currentUserRole").textContent = session.role;

  applyRoleAccess(session);
  setupNavigation();
  setupClock();

  renderDashboard();
  renderProfileForm();
  renderTeacherTable();
  renderScheduleTable();
  renderReportPreview();
  loadSettingsForm();
}

function applyRoleAccess(session) {
  document.querySelectorAll(".admin-only").forEach(element => {
    if (session.role !== "Administrator") element.classList.add("hidden");
  });
}

function setupNavigation() {
  document.querySelectorAll("[data-page]").forEach(link => {
    link.addEventListener("click", (event) => {
      event.preventDefault();

      document.querySelectorAll("[data-page]").forEach(nav => nav.classList.remove("active"));
      link.classList.add("active");

      const pageName = link.dataset.page;
      document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
      document.getElementById(`${pageName}Page`).classList.add("active");

      document.getElementById("pageTitle").textContent = link.textContent;
    });
  });
}

function setupClock() {
  const clock = document.getElementById("clock");
  const updateClock = () => {
    const now = new Date();
    clock.textContent = now.toLocaleString("en-PH", {
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  };

  updateClock();
  setInterval(() => {
    updateClock();
    renderDashboard();
  }, 30000);
}

function renderDashboard() {
  const teachers = getData(STORAGE_KEYS.teachers);
  const activeTeachers = teachers.filter(t => t.status === "Active");
  const pendingTeachers = teachers.filter(t => t.status === "Pending");
  const live = getLiveAvailability();

  document.getElementById("totalTeachers").textContent = activeTeachers.length;
  document.getElementById("vacantNowCount").textContent = live.vacant.length;
  document.getElementById("busyNowCount").textContent = live.busy.length;
  document.getElementById("pendingCount").textContent = pendingTeachers.length;

  renderPersonList("vacantNowList", live.vacant, "vacant");
  renderPersonList("busyNowList", live.busy, "busy");
}

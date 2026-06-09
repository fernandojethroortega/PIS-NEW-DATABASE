/*
  Faculty Management System - app.js
  This file contains shared helper functions and demo data.

  IMPORTANT SECURITY REMINDER:
  localStorage is only for beginner demo projects.
  For real school use with personal information, use a secure backend,
  database, HTTPS server, proper password hashing, server-side sessions,
  and DepEd/data privacy compliance review.
*/

const STORAGE_KEYS = {
  users: "pis_fms_users",
  teachers: "pis_fms_teachers",
  schedules: "pis_fms_schedules",
  session: "pis_fms_session",
  settings: "pis_fms_settings"
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function sanitizeInput(value) {
  return String(value || "")
    .replace(/[<>]/g, "")
    .trim();
}

function getData(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch (error) {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function seedDemoData(force = false) {
  if (!force && localStorage.getItem(STORAGE_KEYS.users)) return;

  const users = [
    {
      id: "user_admin",
      name: "System Administrator",
      email: "admin@pis.edu.ph",
      password: "admin123",
      role: "Administrator",
      status: "Active",
      teacherId: null
    },
    {
      id: "user_teacher",
      name: "Juan Dela Cruz",
      email: "teacher@pis.edu.ph",
      password: "teacher123",
      role: "Teacher",
      status: "Active",
      teacherId: "teacher_001"
    }
  ];

  const teachers = [
    {
      id: "teacher_001",
      userId: "user_teacher",
      employeeNumber: "PIS-2026-001",
      name: "Juan Dela Cruz",
      sex: "Male",
      birthDate: "1990-01-15",
      age: "36",
      address: "San Fernando City, La Union",
      contactNumber: "09123456789",
      email: "teacher@pis.edu.ph",
      position: "Teacher III",
      department: "Junior High School",
      specialization: "English",
      advisoryClass: "Grade 9 - Rizal",
      gradeLevel: "Grade 9",
      yearsInService: "10",
      employmentStatus: "Permanent",
      status: "Active",
      profilePicture: ""
    },
    {
      id: "teacher_002",
      userId: null,
      employeeNumber: "PIS-2026-002",
      name: "Maria Santos",
      sex: "Female",
      birthDate: "1988-07-22",
      age: "38",
      address: "Pagudpud, City of San Fernando, La Union",
      contactNumber: "09987654321",
      email: "maria.santos@deped.gov.ph",
      position: "Master Teacher I",
      department: "Senior High School",
      specialization: "Mathematics",
      advisoryClass: "Grade 12 - STEM",
      gradeLevel: "Grade 12",
      yearsInService: "14",
      employmentStatus: "Permanent",
      status: "Active",
      profilePicture: ""
    },
    {
      id: "teacher_003",
      userId: null,
      employeeNumber: "PIS-2026-003",
      name: "Pedro Reyes",
      sex: "Male",
      birthDate: "1993-03-09",
      age: "33",
      address: "San Fernando City, La Union",
      contactNumber: "09221234567",
      email: "pedro.reyes@deped.gov.ph",
      position: "Teacher II",
      department: "Elementary",
      specialization: "Science",
      advisoryClass: "Grade 6 - Mabini",
      gradeLevel: "Grade 6",
      yearsInService: "7",
      employmentStatus: "Permanent",
      status: "Active",
      profilePicture: ""
    }
  ];

  const schedules = [
    { id: "sched_001", teacherId: "teacher_001", day: "Monday", startTime: "07:30", endTime: "08:30", subject: "English 9", room: "Room 201" },
    { id: "sched_002", teacherId: "teacher_001", day: "Tuesday", startTime: "09:00", endTime: "10:00", subject: "English 9", room: "Room 201" },
    { id: "sched_003", teacherId: "teacher_001", day: "Wednesday", startTime: "10:00", endTime: "11:00", subject: "Reading", room: "Room 201" },
    { id: "sched_004", teacherId: "teacher_002", day: "Monday", startTime: "08:30", endTime: "09:30", subject: "General Mathematics", room: "SHS 1" },
    { id: "sched_005", teacherId: "teacher_002", day: "Tuesday", startTime: "13:00", endTime: "14:00", subject: "Statistics", room: "SHS 1" },
    { id: "sched_006", teacherId: "teacher_003", day: "Monday", startTime: "10:00", endTime: "11:00", subject: "Science 6", room: "Room 101" },
    { id: "sched_007", teacherId: "teacher_003", day: "Friday", startTime: "14:00", endTime: "15:00", subject: "Science 6", room: "Room 101" }
  ];

  const settings = {
    schoolYear: "SY 2026-2027",
    quarter: "1st Quarter"
  };

  saveData(STORAGE_KEYS.users, users);
  saveData(STORAGE_KEYS.teachers, teachers);
  saveData(STORAGE_KEYS.schedules, schedules);
  saveData(STORAGE_KEYS.settings, settings);
}

function getCurrentSession() {
  return getData(STORAGE_KEYS.session, null);
}

function requireLogin() {
  const session = getCurrentSession();
  if (!session) {
    window.location.href = "login.html";
    return null;
  }
  return session;
}

function timeToMinutes(timeString) {
  const [hours, minutes] = String(timeString).split(":").map(Number);
  return (hours * 60) + minutes;
}

function isTimeInsideSchedule(time, startTime, endTime) {
  const selected = timeToMinutes(time);
  return selected >= timeToMinutes(startTime) && selected < timeToMinutes(endTime);
}

function getTodayName() {
  return new Date().toLocaleDateString("en-US", { weekday: "long" });
}

function getCurrentTimeValue() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function checkAvailability(day, time) {
  const teachers = getData(STORAGE_KEYS.teachers).filter(t => t.status === "Active");
  const schedules = getData(STORAGE_KEYS.schedules);
  const busy = [];
  const vacant = [];

  teachers.forEach(teacher => {
    const currentClass = schedules.find(schedule =>
      schedule.teacherId === teacher.id &&
      schedule.day === day &&
      isTimeInsideSchedule(time, schedule.startTime, schedule.endTime)
    );

    if (currentClass) {
      busy.push({ teacher, schedule: currentClass });
    } else {
      vacant.push({ teacher });
    }
  });

  return { vacant, busy };
}

function getLiveAvailability() {
  return checkAvailability(getTodayName(), getCurrentTimeValue());
}

function getTeacherById(id) {
  return getData(STORAGE_KEYS.teachers).find(t => t.id === id);
}

function getTeacherName(id) {
  return getTeacherById(id)?.name || "Unknown Teacher";
}

function initials(name) {
  return String(name || "T").split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase();
}

function avatarHtml(teacher) {
  if (teacher.profilePicture) {
    return `<span class="avatar"><img src="${teacher.profilePicture}" alt="${teacher.name}"></span>`;
  }
  return `<span class="avatar">${initials(teacher.name)}</span>`;
}

function renderPersonList(containerId, items, type = "vacant") {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!items.length) {
    container.innerHTML = `<p class="note">No teachers found.</p>`;
    return;
  }

  container.innerHTML = items.map(item => {
    const teacher = item.teacher;
    const detail = item.schedule
      ? `${item.schedule.subject} • ${item.schedule.startTime}-${item.schedule.endTime} • ${item.schedule.room}`
      : `${teacher.position || "Teacher"} • ${teacher.department || "Department not set"}`;

    return `
      <div class="person-card">
        ${avatarHtml(teacher)}
        <div>
          <strong>${teacher.name}</strong>
          <p class="note">${detail}</p>
          <span class="badge ${type}">${type === "busy" ? "Busy" : "Vacant"}</span>
        </div>
      </div>
    `;
  }).join("");
}

function downloadCSV(filename, rows) {
  const csv = rows.map(row =>
    row.map(value => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")
  ).join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function resetDemoData() {
  if (!confirm("Reset all demo data? This will remove your current localStorage records.")) return;
  seedDemoData(true);
  alert("Demo data has been reset.");
  window.location.reload();
}

function toggleSidebar() {
  const nav = document.getElementById("sideNav");
  if (nav) nav.classList.toggle("collapsed");
}

seedDemoData();

/*
  reports.js
  Handles CSV export, settings, and printable report preview.
*/

function exportTeachersCSV() {
  const teachers = getData(STORAGE_KEYS.teachers);
  const rows = [
    ["Employee Number", "Name", "Sex", "Birth Date", "Age", "Address", "Contact", "Email", "Position", "Department", "Specialization", "Advisory Class", "Grade Level", "Years in Service", "Employment Status", "Status"],
    ...teachers.map(t => [
      t.employeeNumber, t.name, t.sex, t.birthDate, t.age, t.address, t.contactNumber, t.email,
      t.position, t.department, t.specialization, t.advisoryClass, t.gradeLevel,
      t.yearsInService, t.employmentStatus, t.status
    ])
  ];

  downloadCSV("pis-teacher-records.csv", rows);
}

function exportSchedulesCSV() {
  const schedules = getData(STORAGE_KEYS.schedules);
  const rows = [
    ["Teacher", "Day", "Start Time", "End Time", "Subject", "Room"],
    ...schedules.map(s => [getTeacherName(s.teacherId), s.day, s.startTime, s.endTime, s.subject, s.room])
  ];

  downloadCSV("pis-schedules.csv", rows);
}

function renderReportPreview() {
  const preview = document.getElementById("reportPreview");
  if (!preview) return;

  const settings = getData(STORAGE_KEYS.settings, {});
  const teachers = getData(STORAGE_KEYS.teachers);
  const schedules = getData(STORAGE_KEYS.schedules);

  preview.innerHTML = `
    <hr>
    <h2>Pagudpud Integrated School Faculty Report</h2>
    <p><strong>School Year:</strong> ${settings.schoolYear || ""}</p>
    <p><strong>Quarter:</strong> ${settings.quarter || ""}</p>
    <p><strong>Total Teachers:</strong> ${teachers.length}</p>
    <p><strong>Total Schedule Entries:</strong> ${schedules.length}</p>
    <h3>Teacher Summary</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Name</th><th>Position</th><th>Department</th><th>Specialization</th><th>Status</th></tr>
        </thead>
        <tbody>
          ${teachers.map(t => `<tr><td>${t.name}</td><td>${t.position}</td><td>${t.department}</td><td>${t.specialization}</td><td>${t.status}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function loadSettingsForm() {
  const form = document.getElementById("settingsForm");
  if (!form) return;

  const settings = getData(STORAGE_KEYS.settings, {});
  document.getElementById("schoolYear").value = settings.schoolYear || "SY 2026-2027";
  document.getElementById("quarter").value = settings.quarter || "1st Quarter";

  form.onsubmit = (event) => {
    event.preventDefault();

    saveData(STORAGE_KEYS.settings, {
      schoolYear: sanitizeInput(document.getElementById("schoolYear").value),
      quarter: document.getElementById("quarter").value
    });

    alert("Settings saved.");
    renderReportPreview();
  };
}

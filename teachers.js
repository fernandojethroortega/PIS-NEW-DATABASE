/*
  teachers.js
  Handles teacher profile and admin teacher records.
*/

const TEACHER_FIELDS = [
  ["employeeNumber", "Employee Number"],
  ["name", "Complete Name"],
  ["sex", "Sex"],
  ["birthDate", "Birth Date"],
  ["age", "Age"],
  ["address", "Address"],
  ["contactNumber", "Contact Number"],
  ["email", "Email"],
  ["position", "Position"],
  ["department", "Department"],
  ["specialization", "Specialization"],
  ["advisoryClass", "Advisory Class"],
  ["gradeLevel", "Grade Level Handled"],
  ["yearsInService", "Years in Service"],
  ["employmentStatus", "Employment Status"],
  ["status", "Account Status"]
];

function renderProfileForm() {
  const form = document.getElementById("profileForm");
  if (!form) return;

  const session = getCurrentSession();
  const teachers = getData(STORAGE_KEYS.teachers);
  let teacher = teachers.find(t => t.id === session.teacherId);

  if (session.role === "Administrator") {
    form.innerHTML = `<p class="note span-2">Administrators manage teacher records through the Manage Teachers page.</p>`;
    return;
  }

  if (!teacher) {
    form.innerHTML = `<p class="note span-2">No teacher profile linked to this account.</p>`;
    return;
  }

  form.innerHTML = `
    <div class="span-2 person-card">
      ${avatarHtml(teacher)}
      <div>
        <strong>${teacher.name}</strong>
        <p class="note">${teacher.position || "Position not set"} • ${teacher.department || "Department not set"}</p>
      </div>
    </div>
    ${profileInput("employeeNumber", "Employee Number", teacher.employeeNumber)}
    ${profileInput("name", "Complete Name", teacher.name)}
    ${profileInput("sex", "Sex", teacher.sex)}
    ${profileInput("birthDate", "Birth Date", teacher.birthDate, "date")}
    ${profileInput("age", "Age", teacher.age, "number")}
    ${profileInput("address", "Address", teacher.address)}
    ${profileInput("contactNumber", "Contact Number", teacher.contactNumber)}
    ${profileInput("email", "Email", teacher.email, "email")}
    ${profileInput("position", "Position", teacher.position)}
    ${profileInput("department", "Department", teacher.department)}
    ${profileInput("specialization", "Specialization", teacher.specialization)}
    ${profileInput("advisoryClass", "Advisory Class", teacher.advisoryClass)}
    ${profileInput("gradeLevel", "Grade Level Handled", teacher.gradeLevel)}
    ${profileInput("yearsInService", "Years in Service", teacher.yearsInService, "number")}
    ${profileInput("employmentStatus", "Employment Status", teacher.employmentStatus)}
    <label class="span-2">Profile Picture
      <input type="file" id="profilePictureUpdate" accept="image/*" />
    </label>
    <button class="btn primary span-2" type="submit">Save My Profile</button>
  `;

  form.onsubmit = async (event) => {
    event.preventDefault();

    const file = document.getElementById("profilePictureUpdate").files[0];
    const profilePicture = await fileToBase64(file);

    const updatedTeachers = getData(STORAGE_KEYS.teachers).map(item => {
      if (item.id !== teacher.id) return item;
      const updated = { ...item };
      TEACHER_FIELDS.forEach(([key]) => {
        const input = document.getElementById(`profile_${key}`);
        if (input && key !== "status") updated[key] = sanitizeInput(input.value);
      });
      if (profilePicture) updated.profilePicture = profilePicture;
      return updated;
    });

    saveData(STORAGE_KEYS.teachers, updatedTeachers);
    alert("Profile saved.");
    renderProfileForm();
    renderDashboard();
  };
}

function profileInput(key, label, value = "", type = "text") {
  const disabled = key === "status" ? "disabled" : "";
  return `<label>${label}<input ${disabled} type="${type}" id="profile_${key}" value="${value || ""}" /></label>`;
}

function renderTeacherTable() {
  const table = document.getElementById("teacherTable");
  if (!table) return;

  const search = document.getElementById("teacherSearch");
  const status = document.getElementById("teacherStatusFilter");

  if (search) search.oninput = renderTeacherTable;
  if (status) status.onchange = renderTeacherTable;

  const query = sanitizeInput(search?.value).toLowerCase();
  const statusFilter = status?.value || "";

  const teachers = getData(STORAGE_KEYS.teachers).filter(teacher => {
    const text = `${teacher.name} ${teacher.position} ${teacher.department} ${teacher.specialization}`.toLowerCase();
    const matchesText = text.includes(query);
    const matchesStatus = !statusFilter || teacher.status === statusFilter;
    return matchesText && matchesStatus;
  });

  table.innerHTML = teachers.map(teacher => `
    <tr>
      <td>${avatarHtml(teacher)}<strong>${teacher.name}</strong><br><small>${teacher.email}</small></td>
      <td>${teacher.position || ""}</td>
      <td>${teacher.department || ""}</td>
      <td>${teacher.specialization || ""}</td>
      <td><span class="badge ${String(teacher.status).toLowerCase()}">${teacher.status}</span></td>
      <td>
        <div class="action-buttons">
          <button class="btn ghost" onclick="openTeacherEditor('${teacher.id}')">Edit</button>
          <button class="btn secondary" onclick="setTeacherStatus('${teacher.id}', 'Active')">Approve/Activate</button>
          <button class="btn danger" onclick="setTeacherStatus('${teacher.id}', 'Deactivated')">Deactivate</button>
          <button class="btn danger" onclick="deleteTeacher('${teacher.id}')">Delete</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function openTeacherEditor(teacherId = null) {
  const modal = document.getElementById("teacherModal");
  const body = document.getElementById("teacherModalBody");
  const title = document.getElementById("teacherModalTitle");
  const teachers = getData(STORAGE_KEYS.teachers);
  const teacher = teachers.find(t => t.id === teacherId) || {};

  title.textContent = teacherId ? "Edit Teacher" : "Add Teacher";

  body.innerHTML = TEACHER_FIELDS.map(([key, label]) => {
    if (key === "status") {
      return `<label>${label}
        <select id="edit_${key}">
          ${["Active", "Pending", "Deactivated"].map(option => `<option ${teacher[key] === option ? "selected" : ""}>${option}</option>`).join("")}
        </select>
      </label>`;
    }
    const type = key === "birthDate" ? "date" : key === "email" ? "email" : "text";
    return `<label>${label}<input type="${type}" id="edit_${key}" value="${teacher[key] || ""}" /></label>`;
  }).join("") + `
    <label class="span-2">Profile Picture
      <input type="file" id="edit_profilePicture" accept="image/*" />
    </label>
  `;

  document.getElementById("saveTeacherBtn").onclick = async (event) => {
    event.preventDefault();
    await saveTeacherFromModal(teacherId);
    modal.close();
  };

  modal.showModal();
}

async function saveTeacherFromModal(teacherId) {
  const teachers = getData(STORAGE_KEYS.teachers);
  const file = document.getElementById("edit_profilePicture").files[0];
  const profilePicture = await fileToBase64(file);

  const teacherData = {};
  TEACHER_FIELDS.forEach(([key]) => {
    teacherData[key] = sanitizeInput(document.getElementById(`edit_${key}`).value);
  });

  if (teacherId) {
    const updated = teachers.map(teacher =>
      teacher.id === teacherId
        ? { ...teacher, ...teacherData, profilePicture: profilePicture || teacher.profilePicture }
        : teacher
    );
    saveData(STORAGE_KEYS.teachers, updated);
  } else {
    teachers.push({
      id: generateId("teacher"),
      userId: null,
      ...teacherData,
      profilePicture
    });
    saveData(STORAGE_KEYS.teachers, teachers);
  }

  renderTeacherTable();
  renderDashboard();
}

function setTeacherStatus(teacherId, status) {
  const teachers = getData(STORAGE_KEYS.teachers).map(teacher =>
    teacher.id === teacherId ? { ...teacher, status } : teacher
  );

  const targetTeacher = teachers.find(t => t.id === teacherId);
  const users = getData(STORAGE_KEYS.users).map(user =>
    user.teacherId === teacherId ? { ...user, status } : user
  );

  saveData(STORAGE_KEYS.teachers, teachers);
  saveData(STORAGE_KEYS.users, users);

  alert(`${targetTeacher?.name || "Teacher"} is now ${status}.`);
  renderTeacherTable();
  renderDashboard();
}

function deleteTeacher(teacherId) {
  if (!confirm("Delete this teacher record?")) return;

  saveData(STORAGE_KEYS.teachers, getData(STORAGE_KEYS.teachers).filter(t => t.id !== teacherId));
  saveData(STORAGE_KEYS.schedules, getData(STORAGE_KEYS.schedules).filter(s => s.teacherId !== teacherId));

  renderTeacherTable();
  renderScheduleTable();
  renderDashboard();
}

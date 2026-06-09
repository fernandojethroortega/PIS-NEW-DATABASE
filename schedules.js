/*
  schedules.js
  Handles class schedules, conflicts, and availability checking.
*/

function getVisibleSchedules() {
  const session = getCurrentSession();
  const schedules = getData(STORAGE_KEYS.schedules);

  if (session.role === "Administrator") return schedules;
  return schedules.filter(schedule => schedule.teacherId === session.teacherId);
}

function renderScheduleTable() {
  const table = document.getElementById("scheduleTable");
  if (!table) return;

  const schedules = getVisibleSchedules();

  table.innerHTML = schedules.map(schedule => `
    <tr>
      <td>${getTeacherName(schedule.teacherId)}</td>
      <td>${schedule.day}</td>
      <td>${schedule.startTime}</td>
      <td>${schedule.endTime}</td>
      <td>${schedule.subject}</td>
      <td>${schedule.room}</td>
      <td>
        <div class="action-buttons">
          <button class="btn ghost" onclick="openScheduleEditor('${schedule.id}')">Edit</button>
          <button class="btn danger" onclick="deleteSchedule('${schedule.id}')">Delete</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function openScheduleEditor(scheduleId = null) {
  const modal = document.getElementById("scheduleModal");
  const body = document.getElementById("scheduleModalBody");
  const title = document.getElementById("scheduleModalTitle");
  const session = getCurrentSession();
  const schedule = getData(STORAGE_KEYS.schedules).find(s => s.id === scheduleId) || {};
  const teachers = getData(STORAGE_KEYS.teachers).filter(t => t.status === "Active");

  title.textContent = scheduleId ? "Edit Schedule" : "Add Schedule";

  const teacherSelect = session.role === "Administrator"
    ? `<label>Teacher
        <select id="schedule_teacherId">
          ${teachers.map(t => `<option value="${t.id}" ${schedule.teacherId === t.id ? "selected" : ""}>${t.name}</option>`).join("")}
        </select>
      </label>`
    : `<input type="hidden" id="schedule_teacherId" value="${session.teacherId}" />
       <label>Teacher<input disabled value="${getTeacherName(session.teacherId)}" /></label>`;

  body.innerHTML = `
    ${teacherSelect}
    <label>Day
      <select id="schedule_day">
        ${DAYS.map(day => `<option ${schedule.day === day ? "selected" : ""}>${day}</option>`).join("")}
      </select>
    </label>
    <label>Start Time
      <input type="time" id="schedule_startTime" value="${schedule.startTime || "07:30"}" />
    </label>
    <label>End Time
      <input type="time" id="schedule_endTime" value="${schedule.endTime || "08:30"}" />
    </label>
    <label>Subject
      <input type="text" id="schedule_subject" value="${schedule.subject || ""}" placeholder="English 9" />
    </label>
    <label>Room
      <input type="text" id="schedule_room" value="${schedule.room || ""}" placeholder="Room 201" />
    </label>
  `;

  document.getElementById("saveScheduleBtn").onclick = (event) => {
    event.preventDefault();
    saveScheduleFromModal(scheduleId);
    modal.close();
  };

  modal.showModal();
}

function schedulesOverlap(aStart, aEnd, bStart, bEnd) {
  return timeToMinutes(aStart) < timeToMinutes(bEnd) && timeToMinutes(aEnd) > timeToMinutes(bStart);
}

function findScheduleConflict(newSchedule, ignoredId = null) {
  const schedules = getData(STORAGE_KEYS.schedules);

  return schedules.find(existing => {
    if (existing.id === ignoredId) return false;
    if (existing.day !== newSchedule.day) return false;

    const sameTeacher = existing.teacherId === newSchedule.teacherId;
    const sameRoom = existing.room && newSchedule.room && existing.room.toLowerCase() === newSchedule.room.toLowerCase();

    return (sameTeacher || sameRoom) &&
      schedulesOverlap(newSchedule.startTime, newSchedule.endTime, existing.startTime, existing.endTime);
  });
}

function saveScheduleFromModal(scheduleId) {
  const newSchedule = {
    teacherId: document.getElementById("schedule_teacherId").value,
    day: document.getElementById("schedule_day").value,
    startTime: document.getElementById("schedule_startTime").value,
    endTime: document.getElementById("schedule_endTime").value,
    subject: sanitizeInput(document.getElementById("schedule_subject").value),
    room: sanitizeInput(document.getElementById("schedule_room").value)
  };

  if (timeToMinutes(newSchedule.endTime) <= timeToMinutes(newSchedule.startTime)) {
    alert("End time must be later than start time.");
    return;
  }

  const conflict = findScheduleConflict(newSchedule, scheduleId);
  if (conflict) {
    const message = `Schedule conflict detected with ${getTeacherName(conflict.teacherId)} on ${conflict.day}, ${conflict.startTime}-${conflict.endTime}, ${conflict.room}. Continue saving?`;
    if (!confirm(message)) return;
  }

  const schedules = getData(STORAGE_KEYS.schedules);

  if (scheduleId) {
    saveData(STORAGE_KEYS.schedules, schedules.map(schedule =>
      schedule.id === scheduleId ? { ...schedule, ...newSchedule } : schedule
    ));
  } else {
    schedules.push({ id: generateId("sched"), ...newSchedule });
    saveData(STORAGE_KEYS.schedules, schedules);
  }

  renderScheduleTable();
  renderDashboard();
}

function deleteSchedule(scheduleId) {
  if (!confirm("Delete this schedule?")) return;

  saveData(STORAGE_KEYS.schedules, getData(STORAGE_KEYS.schedules).filter(s => s.id !== scheduleId));
  renderScheduleTable();
  renderDashboard();
}

function runAvailabilityCheck() {
  const day = document.getElementById("trackDay").value;
  const time = document.getElementById("trackTime").value;
  const result = checkAvailability(day, time);

  renderPersonList("trackerVacant", result.vacant, "vacant");
  renderPersonList("trackerBusy", result.busy, "busy");
}

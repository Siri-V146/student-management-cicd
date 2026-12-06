"use strict";
const STORAGE_KEY = "student-management-records-v1";
const $ = (id) => document.getElementById(id);
const form = $("student-form");
let students = readStudents();

function readStudents() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
function saveStudents() { localStorage.setItem(STORAGE_KEY, JSON.stringify(students)); }
function notify(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  window.setTimeout(() => $("toast").classList.remove("show"), 2200);
}
function updateDashboard() {
  $("total-count").textContent = students.length;
  $("department-count").textContent = new Set(students.map(s => s.department)).size;
  $("semester-count").textContent = students.filter(s => s.semester === "5").length;
}
function renderStudents() {
  const query = $("search").value.trim().toLowerCase();
  const filtered = students.filter(s => [s.studentId,s.name,s.usn,s.department,s.email].some(v => v.toLowerCase().includes(query)));
  const tbody = $("student-list");
  tbody.replaceChildren();
  $("empty-state").hidden = filtered.length > 0;
  $("empty-state").textContent = students.length ? "No matching students found." : "No student records yet. Select Add student to create one.";
  filtered.forEach(student => {
    const row = document.createElement("tr");
    [student.studentId,student.name,student.usn,student.department,student.semester,student.email].forEach(value => {
      const cell = document.createElement("td"); cell.textContent = value; row.appendChild(cell);
    });
    const actions = document.createElement("td");
    const edit = document.createElement("button"); edit.type = "button"; edit.className = "action"; edit.textContent = "Edit";
    edit.addEventListener("click", () => startEdit(student.recordId));
    const remove = document.createElement("button"); remove.type = "button"; remove.className = "action delete"; remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteStudent(student.recordId));
    actions.append(edit,remove); row.appendChild(actions); tbody.appendChild(row);
  });
  updateDashboard();
}
function openForm() { $("form-panel").classList.remove("hidden"); $("student-id").focus(); }
function resetForm() {
  form.reset(); $("record-id").value = ""; $("form-title").textContent = "Add student";
  $("form-message").textContent = ""; $("form-panel").classList.add("hidden");
}
function startEdit(id) {
  const s = students.find(item => item.recordId === id); if (!s) return;
  $("record-id").value=s.recordId; $("student-id").value=s.studentId; $("student-name").value=s.name;
  $("student-usn").value=s.usn; $("student-department").value=s.department;
  $("student-semester").value=s.semester; $("student-email").value=s.email;
  $("form-title").textContent="Edit student"; openForm();
}
function deleteStudent(id) {
  if (!window.confirm("Delete this student record?")) return;
  students=students.filter(s=>s.recordId!==id); saveStudents(); renderStudents(); notify("Student record deleted.");
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const record={recordId:$("record-id").value || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    studentId:$("student-id").value.trim(),name:$("student-name").value.trim(),usn:$("student-usn").value.trim(),
    department:$("student-department").value,semester:$("student-semester").value,email:$("student-email").value.trim()};
  const duplicate=students.some(s=>s.recordId!==record.recordId &&
    (s.studentId.toLowerCase()===record.studentId.toLowerCase() || s.usn.toLowerCase()===record.usn.toLowerCase()));
  if(duplicate){$("form-message").textContent="Student ID or USN already exists.";return;}
  const index=students.findIndex(s=>s.recordId===record.recordId);
  if(index>=0){students[index]=record;notify("Student record updated.");}
  else{students.push(record);notify("Student added successfully.");}
  saveStudents();renderStudents();resetForm();
});
$("add-toggle").addEventListener("click",openForm);
$("cancel-edit").addEventListener("click",resetForm);
$("search").addEventListener("input",renderStudents);
renderStudents();

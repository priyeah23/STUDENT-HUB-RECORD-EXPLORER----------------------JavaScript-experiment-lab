const STORAGE_KEY = "studentHubRecordsV1";
const THEME_KEY = "studentHubTheme";
const sampleStudents = [
  { id: 1, name: "Asha Kumar", subject: "Computer Science", mark: 92 },
  { id: 2, name: "Ravi Sharma", subject: "Mathematics", mark: 84 },
  { id: 3, name: "Meera Nair", subject: "Physics", mark: 76 },
  { id: 4, name: "Arjun Das", subject: "Computer Science", mark: 68 },
  { id: 5, name: "Diya Menon", subject: "Mathematics", mark: 95 },
  { id: 6, name: "Kavin Raj", subject: "Physics", mark: 54 }
];

let students = loadStudents();
let toastTimer;

// FUNCTIONS: reusable calculations and display helpers.
function getGrade(mark) {
  if (mark >= 90) return "A+";
  if (mark >= 80) return "A";
  if (mark >= 70) return "B";
  if (mark >= 60) return "C";
  if (mark >= 50) return "D";
  return "Needs practice";
}

function getResult(mark) {
  return Number(mark) >= 40 ? "Pass" : "Fail";
}

function getAverage(records) {
  if (records.length === 0) return 0;
  return records.reduce((total, student) => total + Number(student.mark), 0) / records.length;
}

function getHighestStudent(records) {
  if (records.length === 0) return null;
  return records.reduce((highest, student) =>
    Number(student.mark) > Number(highest.mark) ? student : highest
  );
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [...sampleStudents];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.every(isValidStudent) ? parsed : [...sampleStudents];
  } catch {
    return [...sampleStudents];
  }
}

function isValidStudent(item) {
  return item && typeof item === "object" &&
    typeof item.name === "string" && item.name.trim().length > 0 &&
    typeof item.subject === "string" && item.subject.trim().length > 0 &&
    Number.isFinite(Number(item.mark)) && Number(item.mark) >= 0 && Number(item.mark) <= 100;
}

function makeId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

// ARRAYS: map, filter, reduce, forEach and push are used to manage records.
function renderDashboard() {
  document.getElementById("totalStudents").textContent = students.length;
  document.getElementById("averageMark").textContent = getAverage(students).toFixed(1);
  const highest = getHighestStudent(students);
  document.getElementById("highestMark").textContent = highest ? highest.mark : "0";
  document.getElementById("highestStudent").textContent = highest ? `Top: ${highest.name}` : "No records yet";
  document.getElementById("topGradeCount").textContent = students.filter(s => Number(s.mark) >= 80).length;
  renderTable();
  renderAnalytics();
}

function renderTable() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const grade = document.getElementById("gradeFilter").value;
  const sort = document.getElementById("sortSelect").value;

  // STRING METHODS: trim(), toLowerCase() and includes() power the search.
  let filtered = students.filter(student => {
    const matchesText = student.name.toLowerCase().includes(query) ||
      student.subject.toLowerCase().includes(query);
    const matchesGrade = !grade || getGrade(Number(student.mark)) === grade;
    return matchesText && matchesGrade;
  });

  if (sort === "name") filtered.sort((a,b) => a.name.localeCompare(b.name));
  if (sort === "high") filtered.sort((a,b) => Number(b.mark) - Number(a.mark));
  if (sort === "low") filtered.sort((a,b) => Number(a.mark) - Number(b.mark));
  if (sort === "newest") filtered.sort((a,b) => Number(b.id) - Number(a.id));

  const tbody = document.getElementById("studentTableBody");
  tbody.innerHTML = "";
  filtered.forEach(student => {
    const gradeName = getGrade(Number(student.mark));
    const row = document.createElement("tr");
    const initials = student.name.trim().split(/\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase();
    const badgeClass = gradeName === "A+" ? "" : gradeName === "A" ? "grade-a" :
      gradeName === "B" ? "grade-b" : gradeName === "C" ? "grade-c" :
      gradeName === "D" ? "grade-d" : "grade-low";
    row.innerHTML = `
      <td><div class="student-cell"><span class="avatar">${escapeHTML(initials)}</span>${escapeHTML(student.name)}</div></td>
      <td class="subject-cell">${escapeHTML(student.subject)}</td>
      <td class="mark-cell">${Number(student.mark)} / 100</td>
      <td><span class="grade-badge ${badgeClass}">${gradeName}</span></td>
      <td><span class="result-badge ${getResult(student.mark).toLowerCase()}">${getResult(student.mark)}</span></td>
      <td><span class="progress-track"><span class="progress-fill" style="width:${Number(student.mark)}%"></span></span><span class="progress-number">${Number(student.mark)}%</span></td>
      <td><div class="row-actions"><button class="mini-button" data-action="edit" data-id="${student.id}" aria-label="Edit ${escapeHTML(student.name)}">Edit</button><button class="mini-button delete" data-action="delete" data-id="${student.id}" aria-label="Delete ${escapeHTML(student.name)}">Delete</button><button class="mini-button" data-action="print" data-id="${student.id}" aria-label="Print report for ${escapeHTML(student.name)}">Report</button></div></td>`;
    tbody.appendChild(row);
  });
  document.getElementById("visibleCount").textContent = filtered.length;
  document.getElementById("tableFooterText").textContent = `Showing ${filtered.length} of ${students.length} records`;
  document.getElementById("emptyState").hidden = filtered.length !== 0;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
}

function renderAnalytics() {
  const subjectMap = {};
  students.forEach(student => {
    const subject = student.subject.trim();
    if (!subjectMap[subject]) subjectMap[subject] = [];
    subjectMap[subject].push(Number(student.mark));
  });
  const subjectRows = Object.entries(subjectMap).map(([subject, marks]) => ({
    subject, average: marks.reduce((sum, mark) => sum + mark, 0) / marks.length
  })).sort((a,b) => b.average - a.average);

  const chart = document.getElementById("subjectChart");
  chart.innerHTML = subjectRows.length ? subjectRows.map(item => `
    <div class="bar-row"><span class="bar-label" title="${escapeHTML(item.subject)}">${escapeHTML(item.subject)}</span>
    <div class="bar-track"><div class="bar-fill" style="width:${item.average}%"></div></div>
    <span class="bar-value">${item.average.toFixed(0)}%</span></div>`).join("") :
    '<p class="top-subtitle">Add student records to see subject analytics.</p>';

  const grades = ["A+","A","B","C","D","Needs practice"];
  const distribution = grades.map(name => ({
    name, count: students.filter(s => getGrade(Number(s.mark)) === name).length
  }));
  const maxCount = Math.max(1, ...distribution.map(item => item.count));
  document.getElementById("gradeDistribution").innerHTML = distribution.map(item => `
    <div class="grade-line"><span>${item.name === "Needs practice" ? "Needs" : item.name}</span>
    <div class="bar-track"><div class="bar-fill" style="width:${item.count / maxCount * 100}%"></div></div>
    <strong>${item.count}</strong></div>`).join("");
}

function resetForm() {
  document.getElementById("studentForm").reset();
  document.getElementById("editId").value = "";
  document.getElementById("formTitle").textContent = "Add a student";
  document.getElementById("saveButton").textContent = "＋ Add student";
  document.getElementById("cancelEdit").hidden = true;
  document.querySelector(".form-tag").textContent = "NEW RECORD";
}

// OBJECTS: every student is represented as an object with key-value properties.
document.getElementById("studentForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("studentName").value.trim();
  const subject = document.getElementById("studentSubject").value.trim();
  const mark = Number(document.getElementById("studentMark").value);
  const editId = document.getElementById("editId").value;

  if (!name || !subject || !Number.isInteger(mark) || mark < 0 || mark > 100) {
    showToast("Enter valid details. Marks must be between 0 and 100.");
    return;
  }

  if (editId) {
    const index = students.findIndex(student => String(student.id) === editId);
    if (index !== -1) students[index] = { ...students[index], name, subject, mark };
    showToast("Student record updated successfully.");
  } else {
    students.push({ id: makeId(), name, subject, mark });
    showToast("Student added successfully.");
  }
  saveStudents();
  resetForm();
  renderDashboard();
});

document.getElementById("studentTableBody").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const student = students.find(item => String(item.id) === button.dataset.id);
  if (!student) return;
  if (button.dataset.action === "print") {
    const grade = getGrade(Number(student.mark));
    const report = document.getElementById("printReport");
    report.innerHTML = `
      <div style="max-width:720px;margin:50px auto;padding:36px;border:2px solid #d9d0ff;border-radius:18px;font-family:Arial,sans-serif;color:#28243d">
        <div style="font-size:12px;letter-spacing:2px;color:#806be8;font-weight:bold">STUDENTHUB · ACADEMIC REPORT</div>
        <h1 style="margin:12px 0 5px;font-size:30px">Student Performance Report</h1>
        <p style="color:#777;margin-bottom:30px">Student Record Explorer</p>
        <div style="padding:22px;background:#f4f0ff;border-radius:12px">
          <p><strong>Student name:</strong> ${escapeHTML(student.name)}</p>
          <p><strong>Subject:</strong> ${escapeHTML(student.subject)}</p>
          <p><strong>Mark:</strong> ${Number(student.mark)} / 100</p>
          <p><strong>Grade:</strong> ${grade}</p>
          <p><strong>Result:</strong> ${getResult(student.mark)}</p>
          <p><strong>Performance:</strong> ${Number(student.mark) >= 80 ? "Excellent" : Number(student.mark) >= 60 ? "Good progress" : "Needs more practice"}</p>
        </div>
        <p style="margin-top:30px;color:#777;font-size:12px">This report was generated from the Student Record Explorer.</p>
      </div>`;
    document.body.classList.add("printing-report");
    window.print();
    document.body.classList.remove("printing-report");
    showToast("Student report prepared for printing.");
  } else if (button.dataset.action === "edit") {
    document.getElementById("editId").value = student.id;
    document.getElementById("studentName").value = student.name;
    document.getElementById("studentSubject").value = student.subject;
    document.getElementById("studentMark").value = student.mark;
    document.getElementById("formTitle").textContent = "Edit student";
    document.getElementById("saveButton").textContent = "Save changes";
    document.getElementById("cancelEdit").hidden = false;
    document.querySelector(".form-tag").textContent = "EDIT RECORD";
    document.getElementById("formCard").scrollIntoView({ behavior: "smooth", block: "center" });
  } else if (button.dataset.action === "delete") {
    if (!confirm(`Delete ${student.name}'s record?`)) return;
    students = students.filter(item => String(item.id) !== button.dataset.id);
    saveStudents();
    renderDashboard();
    showToast("Student record deleted.");
  }
});

document.getElementById("cancelEdit").addEventListener("click", resetForm);
document.getElementById("searchInput").addEventListener("input", renderTable);
document.getElementById("gradeFilter").addEventListener("change", renderTable);
document.getElementById("sortSelect").addEventListener("change", renderTable);
document.getElementById("topAddButton").addEventListener("click", () => {
  resetForm();
  document.getElementById("studentName").focus();
  document.getElementById("formCard").scrollIntoView({ behavior: "smooth", block: "center" });
});

// FILE HANDLING: JSON.stringify(), Blob, File.text() and JSON.parse().
function exportJSON() {
  const jsonText = JSON.stringify(students, null, 2);
  const blob = new Blob([jsonText], { type: "application/json" });
  downloadBlob(blob, "student-records.json");
  showToast("JSON records exported.");
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

document.getElementById("exportButton").addEventListener("click", exportJSON);
document.getElementById("resetSampleButton").addEventListener("click", () => {
  if (!confirm("Reset all current records and restore the original sample students?")) return;
  students = sampleStudents.map(student => ({ ...student }));
  saveStudents();
  resetForm();
  document.getElementById("searchInput").value = "";
  document.getElementById("gradeFilter").value = "";
  document.getElementById("sortSelect").value = "newest";
  renderDashboard();
  showToast("Sample student data restored.");
});
document.getElementById("importButton").addEventListener("click", () => document.getElementById("importFile").click());
document.getElementById("importFile").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const records = JSON.parse(text);
    if (!Array.isArray(records) || !records.every(isValidStudent)) {
      throw new Error("The JSON file must contain an array of valid student records.");
    }
    students = records.map(record => ({
      id: record.id ?? makeId(),
      name: record.name.trim(),
      subject: record.subject.trim(),
      mark: Number(record.mark)
    }));
    saveStudents();
    renderDashboard();
    showToast(`${students.length} student records imported.`);
  } catch (error) {
    showToast(error instanceof SyntaxError ? "Invalid JSON file. Please choose a valid export." : error.message);
  } finally {
    event.target.value = "";
  }
});

document.getElementById("exportCsvButton").addEventListener("click", () => {
  const header = ["ID","Student Name","Subject","Mark","Grade"];
  const rows = students.map(s => [s.id, s.name, s.subject, s.mark, getGrade(Number(s.mark))]);
  const csv = [header, ...rows].map(row => row.map(value =>
    `"${String(value).replace(/"/g, '""')}"`
  ).join(",")).join("\n");
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "student-records.csv");
  showToast("CSV report downloaded.");
});

// EXTRA FEATURE: light/dark theme preference.
const themeToggle = document.getElementById("themeToggle");
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  themeToggle.textContent = theme === "dark" ? "☀" : "☾";
  localStorage.setItem(THEME_KEY, theme);
}
applyTheme(localStorage.getItem(THEME_KEY) || "light");
themeToggle.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("dark") ? "light" : "dark");
});

renderDashboard();

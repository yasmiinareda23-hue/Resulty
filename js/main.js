class Student {
  #name;
  #grades = [];
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grades = [grade1, grade2, grade3];
    this.attendance = attendance;
  }

  static #validateNumber(value, label) {
    if (value === "" || value === null || value === undefined || Number.isNaN(Number(value))) {
      throw new Error(`حقل ${label} مطلوب ويجب أن يكون رقماً.`);
    }
    const num = Number(value);
    if (num < 0 || num > 100) {
      throw new Error(`${label} يجب أن تكون بين 0 و 100.`);
    }
    return num;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("اسم الطالب مطلوب ولا يمكن تركه فارغاً.");
    }
    this.#name = value.trim();
  }

  get grades() { return [...this.#grades]; }
  set grades(values) {
    this.#grades = values.map((v, i) => Student.#validateNumber(v, `درجة المادة ${i + 1}`));
  }

  get attendance() { return this.#attendance; }
  set attendance(value) {
    this.#attendance = Student.#validateNumber(value, "نسبة الحضور");
  }

  get average() {
    return this.#grades.reduce((sum, g) => sum + g, 0) / this.#grades.length;
  }
}

const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

function renderStudents() {
  const items = studentsList
    .map(s => `<li>${escapeHtml(s.name)} — المتوسط: ${s.average.toFixed(1)}</li>`)
    .join("");
  studentsBox.innerHTML = `<ul>${items}</ul>`;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

addBtn.onclick = function () {
  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );
    studentsList.push(student);
    renderStudents();
    errorBox.textContent = "";

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    nameInput.focus();
  } catch (error) {
    errorBox.textContent = error.message;
  }
};

mercyBtn.onclick = function () {
  const struggling = studentsList.filter(s => s.average >= 40 && s.average <= 49);

  const adjusted = struggling.map(s => ({ name: s.name, newAverage: s.average + 5 }));

  const total = adjusted.reduce((sum, s) => sum + s.newAverage, 0);
  const overallAverage = adjusted.length > 0 ? total / adjusted.length : 0;

  if (adjusted.length === 0) {
    reportBox.innerHTML = `<p class="mb-0">لا يوجد طلاب متعثرون حالياً.</p>`;
    return;
  }

  reportBox.innerHTML = `
    <p class="mb-1">عدد الطلاب المتعثرين</p>
    <div class="report-stat mb-3">${adjusted.length}</div>
    <p class="mb-1">الأسماء</p>
    <ul>
      ${adjusted.map(s => `<li>${escapeHtml(s.name)} — بعد الرأفة: ${s.newAverage.toFixed(1)}</li>`).join("")}
    </ul>
    <p class="mb-1">المتوسط العام بعد الرأفة</p>
    <div class="report-stat">${overallAverage.toFixed(2)}</div>
  `;
};

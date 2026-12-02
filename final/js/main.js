// Shared validation: returns a number between 0 and 100 or throws an Error
function validatePercent(value, label) {
  if (value === null || value === undefined || String(value).trim() === "") {
    throw new Error(`حقل ${label} فارغ، من فضلك أدخل قيمة.`);
  }
  const number = Number(value);
  if (Number.isNaN(number)) {
    throw new Error(`${label} يجب أن تكون رقماً صحيحاً.`);
  }
  if (number < 0 || number > 100) {
    throw new Error(`${label} يجب أن تكون بين 0 و 100.`);
  }
  return number;
}

const SUBJECT_LABELS = ["درجة المادة الأولى", "درجة المادة الثانية", "درجة المادة الثالثة"];

class Student {
  #name;
  #grades;
  #attendance;

  constructor(id, name, grades, attendance) {
    this.id = id;
    this.name = name;             // goes through the setter
    this.grades = grades;         // goes through the setter
    this.attendance = attendance; // goes through the setter
  }

  get name() {
    return this.#name;
  }

  set name(value) {
    if (value === null || value === undefined || String(value).trim() === "") {
      throw new Error("اسم الطالب مطلوب، من فضلك اكتب الاسم.");
    }
    this.#name = String(value).trim();
  }

  get grades() {
    return [...this.#grades];
  }

  set grades(values) {
    if (!Array.isArray(values) || values.length !== SUBJECT_LABELS.length) {
      throw new Error("يجب إدخال درجات المواد الثلاث.");
    }
    this.#grades = values.map((value, index) => validatePercent(value, SUBJECT_LABELS[index]));
  }

  get attendance() {
    return this.#attendance;
  }

  set attendance(value) {
    this.#attendance = validatePercent(value, "نسبة الحضور");
  }

  calculateAverage() {
    const total = this.grades.reduce((sum, grade) => sum + grade, 0);
    return total / this.grades.length;
  }

  getGrade(average) {
    if (average >= 90) {
      return "A";
    } else if (average >= 80) {
      return "B";
    } else if (average >= 70) {
      return "C";
    } else if (average >= 60) {
      return "D";
    } else if (average >= 50) {
      return "E";
    } else {
      return "F";
    }
  }

  getFinalResult() {
    const average = this.calculateAverage();
    if (average >= 50 && this.attendance >= 75) {
      return "ناجح";
    } else {
      return "يحتاج مراجعة";
    }
  }
}

// ---------- State and DOM elements ----------
const studentsList = [];
let nextId = 1001;
const LENIENCY_POINTS = 5;

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const leniencyBtn = document.getElementById("leniencyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

// ---------- Helpers ----------
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function clearInputs() {
  [nameInput, grade1Input, grade2Input, grade3Input, attendanceInput].forEach((input) => {
    input.value = "";
  });
  nameInput.focus();
}

function renderStudents() {
  const items = studentsList
    .map((student) => {
      const average = student.calculateAverage();
      return `
        <li class="list-group-item d-flex justify-content-between align-items-center">
          <span>${escapeHtml(student.name)}</span>
          <span class="badge text-bg-light border">${average.toFixed(2)} - ${student.getFinalResult()}</span>
        </li>`;
    })
    .join("");
  studentsBox.innerHTML = `<ul class="list-group">${items}</ul>`;
}

// ---------- Add student ----------
addBtn.onclick = function () {
  clearError();
  try {
    const student = new Student(
      nextId,
      nameInput.value,
      [grade1Input.value, grade2Input.value, grade3Input.value],
      attendanceInput.value
    );
    studentsList.push(student);
    nextId++;
    renderStudents();
    clearInputs();
  } catch (error) {
    showError(error.message);
  }
};

// ---------- Leniency committee ----------
leniencyBtn.onclick = function () {
  clearError();

  const strugglingStudents = studentsList.filter((student) => {
    const average = student.calculateAverage();
    return average >= 40 && average < 50;
  });

  const leniencyList = strugglingStudents.map((student) => {
    const originalAverage = student.calculateAverage();
    return {
      name: student.name,
      originalAverage: originalAverage,
      newAverage: originalAverage + LENIENCY_POINTS,
    };
  });

  const totalNewAverages = leniencyList.reduce((sum, student) => sum + student.newAverage, 0);
  const leniencyAverage = leniencyList.length === 0 ? 0 : totalNewAverages / leniencyList.length;

  const namesHtml = leniencyList.length === 0
    ? `<p class="text-muted">لا يوجد طلاب متعثرون حالياً.</p>`
    : `<ul class="list-group mb-3">${leniencyList
        .map((student) => `
          <li class="list-group-item d-flex justify-content-between align-items-center">
            <span>${escapeHtml(student.name)}</span>
            <span>${student.originalAverage.toFixed(2)} ← ${student.newAverage.toFixed(2)}</span>
          </li>`)
        .join("")}</ul>`;

  reportBox.innerHTML = `
    <p class="mb-2">عدد الطلاب المتعثرين: <strong>${leniencyList.length}</strong></p>
    ${namesHtml}
    <p class="mb-1">المتوسط العام بعد الرأفة:</p>
    <p class="report-avg mb-0">${leniencyAverage.toFixed(2)}</p>`;
};

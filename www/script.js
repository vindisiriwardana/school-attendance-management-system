// Firebase connection
const firebaseConfig = {
  apiKey: "AIzaSyB-ZelWe76yVoRMlGRRhrb5ERqe1JE0QYo",
  authDomain: "school-attendance-app-589b9.firebaseapp.com",
  projectId: "school-attendance-app-589b9",
  storageBucket: "school-attendance-app-589b9.firebasestorage.app",
  messagingSenderId: "685994520691",
  appId: "1:685994520691:web:e86644a7f720f6297bfa06",
  measurementId: "G-9T4PLPJ41Z"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
let currentTeacher = null;

console.log("Firebase connected");
const STORAGE_KEY = "schoolAttendanceByClass";

let allClassData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
let selectedGrade = null;
let selectedClass = null;

function getClassKey() {
  return selectedGrade + "-" + selectedClass;
}

function getCurrentClassData() {
  const key = getClassKey();

  if (!allClassData[key]) {
    allClassData[key] = { students: [], attendance: {} };
  }

  return allClassData[key];
}
// SAVE DATA TO LOCAL STORAGE + FIREBASE CLOUD
async function saveAllData() {

  // Save locally
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(allClassData)
  );

  // Save to Firebase
  if (!currentTeacher) {
    console.log("No teacher logged in. Local data saved only.");
    return;
  }

  try {

    await db.collection("teachers")
      .doc(currentTeacher.uid)
      .collection("appData")
      .doc("main")
      .set(
        {
          classData: allClassData,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        },
        { merge: true }
      );

    console.log("Data saved to Firebase successfully.");

  } catch (error) {

    console.error("Firebase save error:", error);

    alert(
      "දත්ත Cloud එකට save කිරීමට නොහැකි වුණා.\n" +
      "Internet connection එක පරීක්ෂා කරන්න."
    );
  }
}
// ------------------------------------------------------------
// MONDAY - FRIDAY ONLY
// ------------------------------------------------------------

function isWeekday(year, monthNumber, day) {

  // monthNumber = 1-12
  const date = new Date(
    year,
    monthNumber - 1,
    day
  );

  const dayOfWeek = date.getDay();

  // 0 = Sunday
  // 6 = Saturday
  // 1-5 = Monday-Friday

  return dayOfWeek >= 1 && dayOfWeek <= 5;
}
// ============================================================
// EXPORT ATTENDANCE TO EXCEL
// Uses the user's Excel template exactly
// ============================================================


async function exportAttendanceExcel() {

  if (selectedGrade === null || selectedClass === null) {
    alert("කරුණාකර පන්තියක් තෝරන්න.");
    return;
  }

  const monthInput = document.getElementById("exportMonth").value;

  if (!monthInput) {
    alert("කරුණාකර වාර්තාව අවශ්‍ය මාසය තෝරන්න.");
    return;
  }

  if (typeof ExcelJS === "undefined") {
    alert(
      "ExcelJS load වෙලා නැහැ.\n" +
      "index.html එකේ ExcelJS script එක add කරලා තියෙනවද බලන්න."
    );
    return;
  }

  try {

    // --------------------------------------------------------
    // 1. LOAD YOUR ORIGINAL EXCEL TEMPLATE
    // --------------------------------------------------------

    const response = await fetch("attendance-template.xlsx");

    if (!response.ok) {
      throw new Error(
        "attendance-template.xlsx file එක හමු වුණේ නැහැ."
      );
    }

    const templateBuffer = await response.arrayBuffer();

    const workbook = new ExcelJS.Workbook();

    await workbook.xlsx.load(templateBuffer);


    // --------------------------------------------------------
    // 2. GET SELECTED MONTH
    // --------------------------------------------------------

    const [year, monthNumber] =
      monthInput.split("-").map(Number);

    const monthNames = {
      1: "ජනවාරි",
      2: "පෙබරවාරි",
      3: "මාර්තු",
      4: "අප්‍රේල්",
      5: "මැයි",
      6: "ජුනි",
      7: "ජූලි",
      8: "අගෝස්තු",
      9: "සැප්තැම්බර්",
      10: "ඔක්තෝම්බර්",
      11: "නොවැම්බර්",
      12: "දෙසැම්බර්"
    };

    const sheetName = monthNames[monthNumber];

    const sheet = workbook.getWorksheet(sheetName);

    if (!sheet) {
      throw new Error(
        `"${sheetName}" sheet එක template එකේ නැහැ.`
      );
    }


    // --------------------------------------------------------
    // 3. GET CURRENT GRADE / CLASS DATA
    // --------------------------------------------------------

    const classData = getCurrentClassData();

    const students = classData.students || [];
    const attendance = classData.attendance || {};


    // --------------------------------------------------------
    // 4. TEMPLATE SETTINGS
    // --------------------------------------------------------

    const HEADER_ROW = 3;
    const FIRST_STUDENT_ROW = 5;

    // Column A = Student Name
    const NAME_COLUMN = 1;


    // --------------------------------------------------------
    // 5. FIND DATE COLUMNS FROM YOUR TEMPLATE
    // --------------------------------------------------------

    const dateColumns = [];

    for (let col = 1; col <= sheet.columnCount; col++) {

      const value = sheet.getCell(
        HEADER_ROW,
        col
      ).value;

      const day = Number(value);

      if (
        Number.isInteger(day) &&
        day >= 1 &&
        day <= 31
      ) {

        // Check that this day actually belongs
        // to the selected month.
        const daysInMonth =
          new Date(year, monthNumber, 0).getDate();

if (
  day <= daysInMonth &&
  isWeekday(year, monthNumber, day)
) {

  dateColumns.push({
    column: col,
    day: day
  });

}
      }
    }


    // --------------------------------------------------------
    // 6. FIND WEEK COLUMNS
    // --------------------------------------------------------

    const weekColumns = {};

    for (let col = 1; col <= sheet.columnCount; col++) {

      const value =
        sheet.getCell(HEADER_ROW, col).value;

      if (typeof value === "string") {

        const match =
          value.trim().match(/^([1-5])\s*සතිය$/);

        if (match) {

          weekColumns[
            Number(match[1])
          ] = col;

        }
      }
    }


    // --------------------------------------------------------
    // 7. FIND MONTH TOTAL COLUMN
    // --------------------------------------------------------

    let totalColumn = null;

    for (let col = 1; col <= sheet.columnCount; col++) {

      const value =
        sheet.getCell(HEADER_ROW, col).value;

      if (
        value === "මුලු එකතුව" ||
        value === "මුළු එකතුව"
      ) {

        totalColumn = col;
        break;
      }
    }


    // --------------------------------------------------------
    // 8. CLEAR OLD STUDENT DATA
    //
    // IMPORTANT:
    // We DON'T recreate the Excel format.
    // We keep your original:
    // - borders
    // - colours
    // - widths
    // - formulas style
    // - layout
    //
    // We only clear old names + attendance values.
    // --------------------------------------------------------

    const columnsToClear = [
      NAME_COLUMN,

      ...dateColumns.map(
        item => item.column
      )
    ];

    const uniqueColumns =
      [...new Set(columnsToClear)];


    const clearUntilRow =
      Math.max(
        sheet.rowCount,
        FIRST_STUDENT_ROW + students.length
      );


    for (
      let row = FIRST_STUDENT_ROW;
      row <= clearUntilRow;
      row++
    ) {

      uniqueColumns.forEach(column => {

        sheet.getCell(
          row,
          column
        ).value = null;

      });

    }


    // --------------------------------------------------------
    // 9. INSERT STUDENTS
    // --------------------------------------------------------

    students.forEach((student, index) => {

      const row =
        FIRST_STUDENT_ROW + index;


      // Student name
      sheet.getCell(
        row,
        NAME_COLUMN
      ).value = student.name;


      // ------------------------------------------------------
      // DAILY ATTENDANCE
      // present = 1
      // absent  = 0
      // not marked = blank
      // ------------------------------------------------------

      dateColumns.forEach(
        ({ column, day }) => {

          const dateKey =
            `${year}-${String(monthNumber).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

          const status =
            attendance[dateKey]?.[student.id];


          const cell =
            sheet.getCell(
              row,
              column
            );


          if (status === "present") {

            cell.value = 1;

          } else if (status === "absent") {

            cell.value = 0;

          } else {

            cell.value = null;

          }

        }
      );


      // ------------------------------------------------------
      // WEEKLY TOTALS
      //
      // 1 - 7
      // 8 - 14
      // 15 - 21
      // 22 - 28
      // 29 - end
      // ------------------------------------------------------

      for (let week = 1; week <= 5; week++) {

        const weekColumn =
          weekColumns[week];

        if (!weekColumn) continue;


        const weekDates =
          dateColumns.filter(
            ({ day }) => {

              if (week === 1) {
                return day >= 1 && day <= 7;
              }

              if (week === 2) {
                return day >= 8 && day <= 14;
              }

              if (week === 3) {
                return day >= 15 && day <= 21;
              }

              if (week === 4) {
                return day >= 22 && day <= 28;
              }

              if (week === 5) {
                return day >= 29;
              }

              return false;
            }
          );


        const cell =
          sheet.getCell(
            row,
            weekColumn
          );


        if (weekDates.length === 0) {

          cell.value = 0;

        } else {

          const references =
            weekDates.map(
              item =>
                `${columnLetter(item.column)}${row}`
            );


          cell.value = {
            formula:
              `SUM(${references.join(",")})`
          };

        }

      }


      // ------------------------------------------------------
      // MONTH TOTAL
      // ------------------------------------------------------

      if (totalColumn) {

        const weekReferences = [];

        for (
          let week = 1;
          week <= 5;
          week++
        ) {

          if (weekColumns[week]) {

            weekReferences.push(
              `${columnLetter(
                weekColumns[week]
              )}${row}`
            );

          }

        }


        if (weekReferences.length > 0) {

          sheet.getCell(
            row,
            totalColumn
          ).value = {
            formula:
              `SUM(${weekReferences.join(",")})`
          };

        } else {

          sheet.getCell(
            row,
            totalColumn
          ).value = 0;

        }

      }

    });


    // --------------------------------------------------------
    // 10. FORCE EXCEL TO RECALCULATE FORMULAS
    // --------------------------------------------------------

    workbook.calcProperties.fullCalcOnLoad = true;
    workbook.calcProperties.forceFullCalc = true;
    workbook.calcProperties.calcMode = "auto";


    // --------------------------------------------------------
    // 11. DOWNLOAD
    // --------------------------------------------------------

    const fileName =
      `Attendance_Grade_${selectedGrade}_${selectedClass}_${monthInput}.xlsx`;


    const output =
      await workbook.xlsx.writeBuffer();


    const blob =
      new Blob(
        [output],
        {
          type:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        }
      );


    const downloadURL =
      URL.createObjectURL(blob);


    const downloadLink =
      document.createElement("a");

    downloadLink.href =
      downloadURL;

    downloadLink.download =
      fileName;


    document.body.appendChild(
      downloadLink
    );

    downloadLink.click();

    downloadLink.remove();


    setTimeout(() => {

      URL.revokeObjectURL(
        downloadURL
      );

    }, 1000);


    alert(
      `Grade ${selectedGrade} - ${selectedClass}\n\n` +
      `${sheetName} මාසයේ Excel වාර්තාව\n` +
      `ඔයා දුන්න Excel format එකටම Download කළා!`
    );


  } catch (error) {

    console.error(
      "Excel export error:",
      error
    );


    alert(
      "Excel වාර්තාව සෑදීමේදී ගැටලුවක් ඇතිවුණා.\n\n" +
      error.message
    );

  }

}


// ============================================================
// COLUMN NUMBER → EXCEL LETTER
// ============================================================

function columnLetter(columnNumber) {

  let result = "";

  let number =
    columnNumber;


  while (number > 0) {

    const remainder =
      (number - 1) % 26;


    result =
      String.fromCharCode(
        65 + remainder
      ) + result;


    number =
      Math.floor(
        (number - 1) / 26
      );

  }


  return result;
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createGradeCards() {
  const container = document.getElementById("gradeCards");
  container.innerHTML = "";

  for (let grade = 1; grade <= 5; grade++) {
    const button = document.createElement("button");
    button.className = "grade-card";
    button.textContent = "Grade " + grade;
    button.onclick = () => showClasses(grade);
    container.appendChild(button);
  }
}

function showHome() {
  document.getElementById("homePage").classList.remove("hidden");
  document.getElementById("classPage").classList.add("hidden");
  document.getElementById("attendancePage").classList.add("hidden");
}

function showClasses(grade) {
  if (grade) selectedGrade = grade;

  document.getElementById("homePage").classList.add("hidden");
  document.getElementById("classPage").classList.remove("hidden");
  document.getElementById("attendancePage").classList.add("hidden");

  document.getElementById("classPageTitle").textContent =
    "Grade " + selectedGrade + " — පන්තිය තෝරන්න";

  const container = document.getElementById("classCards");
  container.innerHTML = "";

  ["A", "B", "C", "D"].forEach(className => {
    const button = document.createElement("button");
    button.className = "class-card";
    button.textContent = `Grade ${selectedGrade} - ${className}`;
    button.onclick = () => openAttendance(className);
    container.appendChild(button);
  });
}

function openAttendance(className) {
  selectedClass = className;

  document.getElementById("homePage").classList.add("hidden");
  document.getElementById("classPage").classList.add("hidden");
  document.getElementById("attendancePage").classList.remove("hidden");

  document.getElementById("attendanceTitle").textContent =
    `Grade ${selectedGrade} - ${selectedClass}`;

  document.getElementById("attendanceDate").value = getTodayDate();
  render();
}

function addStudent() {
  const nameInput = document.getElementById("studentName");
  const genderInput = document.getElementById("studentGender");
  const name = nameInput.value.trim();
  const gender = genderInput.value;

  if (!name) {
    alert("කරුණාකර ශිෂ්‍යයාගේ නම ඇතුළත් කරන්න.");
    return;
  }

  if (!gender) {
    alert("කරුණාකර ගැහැණු හෝ පිරිමි තෝරන්න.");
    return;
  }

  const classData = getCurrentClassData();

  classData.students.push({
    id: Date.now(),
    name: name,
    gender: gender
  });

  nameInput.value = "";
  genderInput.value = "";

  saveAllData();
  render();
}

function changeGender(id, gender) {
  const classData = getCurrentClassData();
  const student = classData.students.find(item => item.id === id);

  if (!student) return;

  student.gender = gender;
  saveAllData();
  render();
}

function deleteStudent(id) {
  if (!confirm("මෙම ශිෂ්‍යයාගේ නම ඉවත් කරන්නද?")) return;

  const classData = getCurrentClassData();
  classData.students = classData.students.filter(student => student.id !== id);

  saveAllData();
  render();
}

function markAttendance(id, status) {

  const classData = getCurrentClassData();
  const date = document.getElementById("attendanceDate").value;

  if (!date) {
    alert("කරුණාකර දිනය තෝරන්න.");
    return;
  }

  // Monday - Friday only
  const selectedDate = new Date(date + "T00:00:00");
  const dayOfWeek = selectedDate.getDay();

  if (dayOfWeek === 0 || dayOfWeek === 6) {
    alert(
      "සෙනසුරාදා සහ ඉරිදා attendance mark කරන්න බැහැ.\n" +
      "Monday - Friday පමණයි."
    );
    return;
  }

  if (!classData.attendance[date]) {
    classData.attendance[date] = {};
  }

  classData.attendance[date][id] = status;

  saveAllData();
  render();
}

function getSelectedMonth() {
  const selectedDate = document.getElementById("attendanceDate").value;
  return selectedDate ? selectedDate.slice(0, 7) : getTodayDate().slice(0, 7);
}

function getWeekNumber(dateString) {
  const day = Number(dateString.slice(8, 10));

  if (day <= 7) return 1;
  if (day <= 14) return 2;
  if (day <= 21) return 3;
  if (day <= 28) return 4;
  return 5;
}

function countPresent(student, month, weekNumber = null) {

  const classData = getCurrentClassData();
  let count = 0;

  Object.keys(classData.attendance).forEach(date => {

    if (!date.startsWith(month)) {
      return;
    }

    // Monday - Friday only
    const dateObj = new Date(date + "T00:00:00");
    const dayOfWeek = dateObj.getDay();

    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return;
    }

    if (
      weekNumber !== null &&
      getWeekNumber(date) !== weekNumber
    ) {
      return;
    }

    if (
      classData.attendance[date][student.id] === "present"
    ) {
      count++;
    }

  });

  return count;
}

function addTable(container, headers, rows) {
  container.innerHTML = "";

  const wrap = document.createElement("div");
  wrap.className = "table-wrap";

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  headers.forEach(headerText => {
    const th = document.createElement("th");
    th.textContent = headerText;
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");

  rows.forEach(rowData => {
    const row = document.createElement("tr");

    if (rowData.total) row.className = "total-row";

    rowData.cells.forEach(cellText => {
      const td = document.createElement("td");
      td.textContent = cellText;
      row.appendChild(td);
    });

    tbody.appendChild(row);
  });

  table.appendChild(tbody);
  wrap.appendChild(table);
  container.appendChild(wrap);
}

function renderStudentList(classData) {
  const container = document.getElementById("studentList");
  container.innerHTML = "";

  classData.students.forEach(student => {
    const row = document.createElement("div");
    row.className = "student-row";

    const name = document.createElement("span");
    name.textContent = student.name;

    const genderSelect = document.createElement("select");
    genderSelect.innerHTML = `
      <option value="">ලිංගය තෝරන්න</option>
      <option value="girl">ගැහැණු</option>
      <option value="boy">පිරිමි</option>
    `;
    genderSelect.value = student.gender || "";
    genderSelect.onchange = () => changeGender(student.id, genderSelect.value);

    const removeButton = document.createElement("button");
    removeButton.textContent = "නම ඉවත් කරන්න";
    removeButton.onclick = () => deleteStudent(student.id);

    row.append(name, genderSelect, removeButton);
    container.appendChild(row);
  });
}

function renderAttendance(classData, date) {
  const container = document.getElementById("attendanceList");
  const records = classData.attendance[date] || {};
  container.innerHTML = "";

  let girls = 0;
  let boys = 0;

  classData.students.forEach(student => {
    const row = document.createElement("div");
    row.className = "student-row";

    const name = document.createElement("span");
    name.textContent = student.name;

    const buttons = document.createElement("span");

    const presentButton = document.createElement("button");
    presentButton.textContent = "පැමිණි";
    presentButton.className = records[student.id] === "present" ? "present" : "";
    presentButton.onclick = () => markAttendance(student.id, "present");

    const absentButton = document.createElement("button");
    absentButton.textContent = "නොපැමිණි";
    absentButton.className = records[student.id] === "absent" ? "absent" : "";
    absentButton.onclick = () => markAttendance(student.id, "absent");

    buttons.append(presentButton, absentButton);
    row.append(name, buttons);
    container.appendChild(row);

    if (records[student.id] === "present") {
      if (student.gender === "girl") girls++;
      if (student.gender === "boy") boys++;
    }
  });

  document.getElementById("dailyGirls").textContent = girls;
  document.getElementById("dailyBoys").textContent = boys;
  document.getElementById("dailyTotal").textContent = girls + boys;
}

function renderStudentWeeklyTable(classData, month) {
  const headers = ["ශිෂ්‍යයා", "සතිය 1", "සතිය 2", "සතිය 3", "සතිය 4", "සතිය 5", "මුළු එකතුව"];

  const rows = classData.students.map(student => {
    const weekCounts = [1, 2, 3, 4, 5].map(week => countPresent(student, month, week));
    const total = weekCounts.reduce((sum, value) => sum + value, 0);

    return {
      cells: [student.name, ...weekCounts, total]
    };
  });

  addTable(document.getElementById("studentWeeklyTable"), headers, rows);
}

function renderWeeklySummary(classData, month) {
  const rows = [];
  let monthGirls = 0;
  let monthBoys = 0;

  for (let week = 1; week <= 5; week++) {
    let girls = 0;
    let boys = 0;

    classData.students.forEach(student => {
      const count = countPresent(student, month, week);

      if (student.gender === "girl") girls += count;
      if (student.gender === "boy") boys += count;
    });

    monthGirls += girls;
    monthBoys += boys;

    rows.push({
      cells: [`සතිය ${week}`, girls, boys, girls + boys]
    });
  }

  rows.push({
    total: true,
    cells: ["මාසයේ මුළු එකතුව", monthGirls, monthBoys, monthGirls + monthBoys]
  });

  addTable(
    document.getElementById("weeklySummaryTable"),
    ["සතිය", "ගැහැණු පැමිණි දින", "පිරිමි පැමිණි දින", "මුළු පැමිණි දින"],
    rows
  );
}

function render() {
  if (selectedGrade === null || selectedClass === null) return;

  const classData = getCurrentClassData();
  const date = document.getElementById("attendanceDate").value;
  const month = getSelectedMonth();

  renderStudentList(classData);
  renderAttendance(classData, date);
  renderStudentWeeklyTable(classData, month);
  renderWeeklySummary(classData, month);
}

document.getElementById("attendanceDate").addEventListener("change", render);


// TEACHER LOGIN
function loginTeacher() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const message = document.getElementById("loginMessage");

  message.textContent = "ඇතුළු වෙමින් පවතී...";

  firebase.auth().signInWithEmailAndPassword(email, password)
    .catch(error => {
      message.textContent = "Login අසාර්ථකයි: Email හෝ Password පරීක්ෂා කරන්න.";
      console.error(error);
    });
}

// TEACHER REGISTRATION
function registerTeacher() {
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  const message = document.getElementById("registerMessage");

  if (password !== confirmPassword) {
    message.textContent = "Password දෙක එකිනෙකට ගැළපෙන්නේ නැහැ.";
    return;
  }

  if (password.length < 6) {
    message.textContent = "Password එකට අවම වශයෙන් අක්ෂර 6ක් අවශ්‍යයි.";
    return;
  }

  message.textContent = "ගිණුම සාදමින් පවතී...";

  firebase.auth().createUserWithEmailAndPassword(email, password)
    .then(() => {
      message.textContent = "ගිණුම සාර්ථකව සාදන ලදී!";
    })
    .catch(error => {
      console.error("Registration error:", error);

      if (error.code === "auth/email-already-in-use") {
        message.textContent = "මෙම Email ලිපිනයෙන් දැනටමත් ගිණුමක් තිබෙනවා.";
      } else if (error.code === "auth/invalid-email") {
        message.textContent = "Email ලිපිනය නිවැරදිව ඇතුළත් කරන්න.";
      } else if (error.code === "auth/weak-password") {
        message.textContent = "වඩාත් ආරක්ෂිත Password එකක් භාවිතා කරන්න.";
      } else {
        message.textContent = "ගිණුම සෑදීමට නොහැකි වුණා. නැවත උත්සාහ කරන්න.";
      }
    });
}


// TEACHER LOGOUT
function logoutTeacher() {
  firebase.auth().signOut();
}


// CHECK LOGIN STATUS AND LOAD CLOUD DATA
firebase.auth().onAuthStateChanged(async user => {
  const loginPage = document.getElementById("loginPage");
  const appContent = document.getElementById("appContent");

  if (user) {
    currentTeacher = user;

    loginPage.classList.add("hidden");
    appContent.classList.remove("hidden");

    try {
      const doc = await db.collection("teachers")
        .doc(user.uid)
        .collection("appData")
        .doc("main")
        .get();

      if (doc.exists) {
        allClassData = doc.data().classData || {};
      } else {
        allClassData = {};
      }

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(allClassData)
      );

      createGradeCards();
      showHome();

      console.log("Teacher cloud data loaded successfully");

    } catch (error) {
      console.error("Cloud loading error:", error);
      alert("Cloud දත්ත ලබාගැනීම අසාර්ථකයි. නැවත උත්සාහ කරන්න.");
    }

  } else {
    currentTeacher = null;
    allClassData = {};

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(allClassData)
    );

    loginPage.classList.remove("hidden");
    appContent.classList.add("hidden");
  }
});

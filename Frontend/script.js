const API = "http://127.0.0.1:5000/api";

document.addEventListener("DOMContentLoaded", () => {

  /* =========================
     NAVBAR LOGIN BUTTON
  ========================== */

  const studentBtn = document.getElementById("studentBtn");

  if (studentBtn) {
    studentBtn.addEventListener("click", () => {
      window.location.href = "login.html";
    });
  }

  /* =========================
     LOGIN FORM
  ========================== */

  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const id = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value.trim();

      try {
        const res = await fetch(`${API}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, password })
        });

        const data = await res.json();

        if (data.success) {
          localStorage.setItem("role", data.role);
          localStorage.setItem("userId", id); // ✅ FIX

          if (data.role === "student") {
            window.location.href = "student-dashboard.html";
          } else if (data.role === "admin") {
            window.location.href = "admin-dashboard.html";
          }
        } else {
          alert(data.message);
        }

      } catch (error) {
        alert("Server error. Make sure backend is running.");
      }
    });
  }

  /* =========================
     LOAD STUDENT ATTENDANCE ON DASHBOARD
  ========================== */

  const studentId = localStorage.getItem("userId");

  if (studentId) {
    loadStudentAttendance(studentId);
  }

  /* =========================
     SHOW ATTENDANCE SECTION (ADMIN)
  ========================== */

  window.showAttendance = function () {
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    const sec = document.getElementById("attendanceSection");
    if (sec) sec.classList.add("active");
  };

  /* =========================
     MARK ATTENDANCE (ADMIN)
  ========================== */

  window.markAttendance = async function () {
    const studentId = document.getElementById("attStudentId").value;
    const date = document.getElementById("attDate").value;
    const status = document.getElementById("attStatus").value;

    if (!studentId || !date) {
      alert("Fill all fields");
      return;
    }

    await fetch(`${API}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, date, status })
    });

    alert("Attendance marked successfully");

    viewAttendance(studentId);
  };

});


/* =========================
   STUDENT DASHBOARD ATTENDANCE
========================== */

async function loadStudentAttendance(studentId) {
  try {
    const res = await fetch(`${API}/attendance/${studentId}`);
    const data = await res.json();

    let present = 0;

    data.forEach(a => {
      if (a.status === "Present") present++;
    });

    if (data.length > 0) {
      let percent = ((present / data.length) * 100).toFixed(2);

      // 🔥 update dashboard card
      const card = document.getElementById("attPercent");
      if (card) {
        card.innerText = percent + "%";

        // 🎨 color effect
        card.style.color = percent >= 75 ? "#00ff88" : "#ff4d6d";
      }
    }

  } catch (err) {
    console.log("Attendance load error", err);
  }
}


/* =========================
   VIEW ATTENDANCE (ADMIN)
========================== */

async function viewAttendance(studentId) {
  if (typeof showAttendance === "function") {
    showAttendance();
  }

  const res = await fetch(`${API}/attendance/${studentId}`);
  const data = await res.json();

  const tableBody = document.querySelector("#attendanceTable tbody");
  const percentageEl = document.getElementById("percentage");

  if (!tableBody) return;

  tableBody.innerHTML = "";

  if (!data || data.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="2">No Data 🚫</td></tr>`;
    if (percentageEl) percentageEl.innerText = "";
    return;
  }

  let presentCount = 0;

  data.forEach(record => {
    if (record.status === "Present") presentCount++;

    tableBody.innerHTML += `
      <tr>
        <td>${record.date}</td>
        <td style="color:${record.status === 'Present' ? '#00ff88' : '#ff4d6d'}">
          ${record.status}
        </td>
      </tr>
    `;
  });

  let percent = ((presentCount / data.length) * 100).toFixed(2);

  if (percentageEl) {
    percentageEl.innerText = `Attendance: ${percent}%`;
  }

  localStorage.setItem("currentStudent", studentId);
}


/* =========================
   FILTER
========================== */

function applyFilter() {
  const studentId = localStorage.getItem("currentStudent");
  const filterEl = document.getElementById("filterStatus");

  if (!studentId || !filterEl) return;

  const filter = filterEl.value;

  fetch(`${API}/attendance/${studentId}`)
    .then(res => res.json())
    .then(data => {
      const tableBody = document.querySelector("#attendanceTable tbody");
      if (!tableBody) return;

      tableBody.innerHTML = "";

      data.forEach(record => {
        if (filter === "All" || record.status === filter) {
          tableBody.innerHTML += `
            <tr>
              <td>${record.date}</td>
              <td style="color:${record.status === 'Present' ? '#00ff88' : '#ff4d6d'}">
                ${record.status}
              </td>
            </tr>
          `;
        }
      });
    });
}
async function loadAllAttendance() {
  const res = await fetch(`${API}/students`);
  const students = await res.json();

  const tableBody = document.querySelector("#attendanceTable tbody");
  tableBody.innerHTML = "";

  for (let student of students) {
    const attRes = await fetch(`${API}/attendance/${student.id}`);
    const records = await attRes.json();

    let present = 0;

    records.forEach(r => {
      if (r.status === "Present") present++;
    });

    let percent = records.length > 0
      ? ((present / records.length) * 100).toFixed(2)
      : "0";

    tableBody.innerHTML += `
      <tr>
        <td>${student.id}</td>
        <td>${percent}%</td>
      </tr>
    `;
  }
}
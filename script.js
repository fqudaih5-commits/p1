const settings = {
  start: "08:00",
  end: "15:00",
  breakStart: "11:00",
  breakEnd: "12:00",
  slotMinutes: 20
};

const data = [
  { course: "تصميم وإدارة مواقع الإنترنت 1", lecturers: [
    { name: "أ. أسامة إنشاصي", days: ["الأحد 2027-01-03", "الإثنين 2027-01-04"] },
    { name: "د. محمد أحمد", days: ["الثلاثاء 2027-01-05", "الأربعاء 2027-01-06"] }
  ]},
  { course: "قواعد البيانات", lecturers: [
    { name: "د. سارة خليل", days: ["الأحد 2027-01-03", "الخميس 2027-01-07"] },
    { name: "د. عمر ناصر", days: ["الإثنين 2027-01-04", "الثلاثاء 2027-01-05"] }
  ]},
  { course: "تحليل وتصميم النظم", lecturers: [
    { name: "د. ليلى حسن", days: ["الأربعاء 2027-01-06", "الخميس 2027-01-07"] }
  ]}
];

let selected = { course: "", lecturer: "", day: "", slot: "" };

function getBookings() {
  return JSON.parse(localStorage.getItem("bookings") || "[]");
}
function saveBooking(booking) {
  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem("bookings", JSON.stringify(bookings));
}
function isBooked(slot) {
  return getBookings().some(b =>
    b.lecturer === selected.lecturer && b.day === selected.day && b.slot === slot
  );
}
function toMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
function toTime(minutes) {
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return h + ":" + m;
}
function makeCard(text, onclick) {
  const btn = document.createElement("button");
  btn.className = "card";
  btn.textContent = text;
  btn.onclick = () => {
    btn.parentElement.querySelectorAll(".card").forEach(c => c.classList.remove("selected"));
    btn.classList.add("selected");
    onclick();
  };
  return btn;
}

function showCourses() {
  const box = document.getElementById("courses");
  box.innerHTML = "";
  data.forEach(item => {
    box.appendChild(makeCard(item.course, () => {
      selected = { course: item.course, lecturer: "", day: "", slot: "" };
      showLecturers(item);
    }));
  });
}
function showLecturers(item) {
  const box = document.getElementById("lecturers");
  box.innerHTML = "";
  document.getElementById("days").innerHTML = "<p class='hint'>اختر محاضراً أولاً</p>";
  document.getElementById("slots").innerHTML = "<p class='hint'>اختر يوماً أولاً</p>";
  item.lecturers.forEach(lec => {
    box.appendChild(makeCard(lec.name, () => {
      selected.lecturer = lec.name;
      selected.day = "";
      selected.slot = "";
      showDays(lec);
    }));
  });
}
function showDays(lec) {
  const box = document.getElementById("days");
  box.innerHTML = "";
  lec.days.forEach(day => {
    box.appendChild(makeCard(day, () => {
      selected.day = day;
      selected.slot = "";
      showSlots();
    }));
  });
}
function showSlots() {
  const box = document.getElementById("slots");
  box.innerHTML = "";
  document.getElementById("formSection").classList.add("hidden");

  for (let t = toMinutes(settings.start); t < toMinutes(settings.end); t += settings.slotMinutes) {
    const slot = toTime(t) + " - " + toTime(t + settings.slotMinutes);
    const btn = document.createElement("button");
    btn.className = "card slot";
    btn.textContent = slot;

    if (t >= toMinutes(settings.breakStart) && t < toMinutes(settings.breakEnd)) {
      btn.classList.add("break");
      btn.textContent += " استراحة";
      btn.disabled = true;
    } else if (isBooked(slot)) {
      btn.classList.add("booked");
      btn.textContent += " محجوز";
      btn.disabled = true;
    } else {
      btn.classList.add("available");
      btn.onclick = () => {
        box.querySelectorAll(".card").forEach(c => c.classList.remove("selected"));
        btn.classList.add("selected");
        selected.slot = slot;
        document.getElementById("formSection").classList.remove("hidden");
        document.getElementById("selectedInfo").textContent =
          selected.course + " | " + selected.lecturer + " | " + selected.day + " | " + selected.slot;
      };
    }
    box.appendChild(btn);
  }
}

document.getElementById("bookingForm").addEventListener("submit", function(e) {
  e.preventDefault();
  const name = document.getElementById("studentName").value.trim().replace(/\s+/g, " ");
  const id = document.getElementById("studentId").value.trim();
  const email = document.getElementById("studentEmail").value.trim();
  const title = document.getElementById("projectTitle").value.trim();

  document.getElementById("nameError").textContent =
    /^[A-Za-z\u0600-\u06FF ]{3,100}$/.test(name) ? "" : "الاسم من 3 إلى 100 حرف، حروف ومسافات فقط";
  document.getElementById("idError").textContent =
    /^[0-9]{8}$/.test(id) ? "" : "الرقم الجامعي 8 أرقام فقط";
  document.getElementById("emailError").textContent =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 100 ? "" : "أدخل بريداً إلكترونياً صحيحاً";
  document.getElementById("titleError").textContent =
    title.length >= 5 && title.length <= 100 ? "" : "عنوان المشروع من 5 إلى 100 حرف";

  if (document.querySelector(".error:not(:empty)")) return;
  if (!selected.slot || isBooked(selected.slot)) {
    document.getElementById("message").textContent = "هذه الفترة لم تعد متاحة";
    showSlots();
    return;
  }

  saveBooking({ ...selected, name, id, email, title });
  document.getElementById("message").textContent = "تم تأكيد الحجز بنجاح";
  this.reset();
  showSlots();
});

showCourses();

const questions = [
  {
    q: "Which attack uses fake emails?",
    options: ["DDoS", "Phishing", "SQL Injection", "Malware"],
    answer: 1
  },
  {
    q: "Which protocol secures websites?",
    options: ["HTTP", "FTP", "TLS/SSL", "SMTP"],
    answer: 2
  }
];

let time = 600;
let warnings = 0;
let timer;

const startBtn = document.getElementById("startBtn");
const quizDiv = document.getElementById("quiz");
const rulesDiv = document.getElementById("rules");
const questionBox = document.getElementById("questionBox");
const timerText = document.getElementById("timer");
const studentNameInput = document.getElementById("studentName");
const enrollmentInput = document.getElementById("enrollmentNumber");
const emailInput = document.getElementById("email");

// Enrollment number: allow digits only
enrollmentInput.addEventListener("input", () => {
  enrollmentInput.value = enrollmentInput.value.replace(/\D/g, "");
});

startBtn.onclick = () => {
  const name = studentNameInput.value.trim();
  const enrollment = enrollmentInput.value.trim();
  const email = emailInput.value.trim();

  if (!name || !enrollment || !email) {
    alert("Please enter your Name, Enrollment Number, and Email ID before starting the quiz.");
    return;
  }
  if (!/^\d+$/.test(enrollment)) {
    alert("Enrollment Number must contain digits only.");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("Please enter a valid Email ID.");
    return;
  }

  rulesDiv.style.display = "none";
  quizDiv.classList.remove("hidden");
  document.documentElement.requestFullscreen();
  loadQuestions();
  startTimer();
};

function loadQuestions() {
  questions.sort(() => Math.random() - 0.5);
  questionBox.innerHTML = "";
  questions.forEach((q, i) => {
    questionBox.innerHTML += `
      <p>${i + 1}. ${q.q}</p>
      ${q.options.map((opt, idx) =>
        `<label><input type="radio" name="q${i}" value="${idx}"> ${opt}</label><br>`
      ).join("")}
      <hr>
    `;
  });
}

function startTimer() {
  timer = setInterval(() => {
    time--;
    let m = Math.floor(time / 60);
    let s = time % 60;
    timerText.innerText = `Time Left: ${m}:${s < 10 ? "0" : ""}${s}`;
    if (time <= 0) submitQuiz();
  }, 1000);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    warnings++;
    alert(`Warning ${warnings}/1: Tab switch detected`);
    if (warnings > 1) submitQuiz();
  }
});

document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) submitQuiz();
});

document.getElementById("quizForm").onsubmit = e => {
  e.preventDefault();
  submitQuiz();
};

function downloadResultCSV(name, enrollment, score, totalQuestions) {
  const email = emailInput.value.trim();
  const headers = ["Name", "Enrollment No.", "Email", "Score", "Total Questions"];
  const row = [name, enrollment, email, score, totalQuestions];
  const csvContent = headers.join(",") + "\n" + row.join(",");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `quiz_result_${enrollment || "student"}_${Date.now()}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function submitQuiz() {
  clearInterval(timer);
  let score = 0;
  questions.forEach((q, i) => {
    let ans = document.querySelector(`input[name="q${i}"]:checked`);
    if (ans && parseInt(ans.value) === q.answer) score++;
  });
  const name = studentNameInput.value.trim();
  const enrollment = enrollmentInput.value.trim();
  const email = emailInput.value.trim();

  // Download a CSV file that can be opened in Excel
  downloadResultCSV(name, enrollment, score, questions.length);

  alert(
    `Quiz Submitted!\n` +
    `Name: ${name}\n` +
    `Enrollment No.: ${enrollment}\n` +
    `Email: ${email}\n` +
    `Score: ${score}/${questions.length}`
  );
  location.reload();
}
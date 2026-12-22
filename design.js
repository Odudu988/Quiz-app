const questions = [
  {
    question: "What is the capital of France?",
    options: ["Rome", "Berlin", "Paris", "Madrid"],
    answer: "Paris"
  },
  {
    question: "Which language runs in a web browser?",
    options: ["Java", "C++", "Python", "JavaScript"],
    answer: "JavaScript"
  },
  {
    question: "Which planet is known as the red planet?",
    options: ["Earth", "Mars", "Jupiter", "Saturn"],
    answer: "Mars"
  },
  {
    question: "What does CSS stand for?",
    options: [
      "Cascading Style Sheets",
      "Code Style Syntax",
      "Cool Styling System",
      "Cascading Shifting Server"
    ],
    answer: "Cascading Style Sheets"
  },
  {
    question: "Which HTML tag is used to create a link?",
    options: ["<link>", "<a>", "<url>", "<href>"],
    answer: "<a>"
  },
  {
    question: "Who wrote Romeo and Juliet?",
    options: [
      "Charles Dickens",
      "Mark Twain",
      "Jane Austen",
      "William Shakespeare"
    ],
    answer: "William Shakespeare"
  },
  {
    question: "How many minutes are in 2 hours?",
    options: ["60", "90", "120", "150"],
    answer: "120"
  },
  {
    question: "Which symbol is used for single-line comments in JavaScript?",
    options: ["//", "##", "<!-- -->", "**"],
    answer: "//"
  },
  {
    question: "Which company developed the Android operating system?",
    options: ["Apple", "Google", "Microsoft", "Samsung"],
    answer: "Google"
  },
  {
    question: "Which HTML tag is used to display an image?",
    options: ["<img>", "<picture>", "<src>", "<image>"],
    answer: "<img>"
  }
];

let currentQuestion = 0;
let score = 0;
let timeLeft = 60;
let timer = null;
let answerLocked = false;
let quizFinished = false;

const questionNumber = document.getElementById("progress");
const questionText = document.getElementById("question");
const answersBox = document.getElementById("answers");
const feedback = document.getElementById("feedback");
const timeDisplay = document.getElementById("time");
const resultBox = document.getElementById("result");
const quizBox = document.getElementById("quiz-box");
const scoreDisplay = document.getElementById("score");
const bestScoreDisplay = document.getElementById("best-score");
const restartBtn = document.getElementById("restart");
const themeBtn = document.getElementById("theme");

const BEST_SCORE_KEY = "quizAppBestScore";
const THEME_KEY = "quizAppTheme";

function getBestScore() {
  try {
    return Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBestScore(newScore) {
  try {
    const previousBest = getBestScore();
    const bestScore = Math.max(previousBest, newScore);
    localStorage.setItem(BEST_SCORE_KEY, bestScore);
    return bestScore;
  } catch {
    return newScore;
  }
}

function loadQuestion() {
  clearInterval(timer);
  answerLocked = false;
  timeLeft = 60;

  const question = questions[currentQuestion];

  questionNumber.textContent =
    `Question ${currentQuestion + 1} of ${questions.length}`;

  questionText.textContent = question.question;
  timeDisplay.textContent = timeLeft;
  feedback.textContent = "";
  answersBox.innerHTML = "";

  question.options.forEach(option => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = option;
    button.addEventListener("click", () => checkAnswer(option));

    answersBox.appendChild(button);
  });

  startTimer();
}

function startTimer() {
  timerDisplayUpdate();

  timer = setInterval(() => {
    timeLeft--;
    timerDisplayUpdate();

    if (timeLeft <= 0) {
      clearInterval(timer);
      checkAnswer(null);
    }
  }, 1000);
}

function timerDisplayUpdate() {
  timeDisplay.textContent = timeLeft;
}

function checkAnswer(selectedAnswer) {
  if (answerLocked || quizFinished) return;

  answerLocked = true;
  clearInterval(timer);

  const correctAnswer = questions[currentQuestion].answer;
  const answerButtons = [...answersBox.children];

  answerButtons.forEach(button => {
    button.disabled = true;

    if (button.textContent === correctAnswer) {
      button.classList.add("correct");
    } else if (button.textContent === selectedAnswer) {
      button.classList.add("wrong");
    }
  });

  if (selectedAnswer === null) {
    feedback.textContent = `Time's up! The correct answer is ${correctAnswer}.`;
  } else if (selectedAnswer === correctAnswer) {
    feedback.textContent = "Correct! Well done.";
    score++;
  } else {
    feedback.textContent = `Incorrect. The correct answer is ${correctAnswer}.`;
  }

  setTimeout(() => {
    currentQuestion++;

    if (currentQuestion < questions.length) {
      loadQuestion();
    } else {
      showResult();
    }
  }, 1500);
}

function showResult() {
  clearInterval(timer);
  quizFinished = true;

  quizBox.classList.add("hidden");
  resultBox.classList.remove("hidden");

  scoreDisplay.textContent = score;
  bestScoreDisplay.textContent = saveBestScore(score);
}

function restartQuiz() {
  if (!quizFinished) {
    const shouldRestart = confirm(
      "Are you sure you want to restart? Your current progress will be lost."
    );

    if (!shouldRestart) return;
  }

  clearInterval(timer);

  currentQuestion = 0;
  score = 0;
  timeLeft = 60;
  answerLocked = false;
  quizFinished = false;

  resultBox.classList.add("hidden");
  quizBox.classList.remove("hidden");

  loadQuestion();
}

function applyTheme(isDark) {
  document.body.classList.toggle("dark", isDark);
  themeBtn.textContent = isDark ? "Light mode" : "Dark mode";
  themeBtn.setAttribute("aria-pressed", String(isDark));
}

function loadTheme() {
  let savedTheme = "light";

  try {
    savedTheme = localStorage.getItem(THEME_KEY) || "light";
  } catch {
    savedTheme = "light";
  }

  applyTheme(savedTheme === "dark");
}

themeBtn.addEventListener("click", () => {
  const isDark = !document.body.classList.contains("dark");

  applyTheme(isDark);

  try {
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  } catch {
    // Theme still works for the current page if storage is unavailable.
  }
});

restartBtn.addEventListener("click", restartQuiz);

loadTheme();
loadQuestion();

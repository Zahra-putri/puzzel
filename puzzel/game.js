/* ================== GLOBAL STATE ================== */
let currentLevel = 1;
let maxLevel = 30;
let time = 180;
let score = 0;
let timer = null;
let correctQuizAnswer = null;

let musicOn = true;
let sfxOn = true;

let menuMusic, gameMusic, winSfx, clickSfx;

/* ================== DATA ================== */
const puzzleTemplate = [
  [1,0,0,4,0,6],
  [0,0,3,0,5,0],
  [0,3,0,0,6,1],
  [4,0,0,6,0,0],
  [0,6,0,0,0,4],
  [6,0,4,0,0,2]
];

const solution = [
  [1,2,5,4,3,6],
  [2,4,3,1,5,6],
  [5,3,2,4,6,1],
  [4,1,5,6,2,3],
  [3,6,1,2,5,4],
  [6,5,4,3,1,2]
];

let puzzle = [];

/* ================== INIT ================== */
document.addEventListener("DOMContentLoaded", () => {
  menuMusic = document.getElementById("menuMusic");
  gameMusic = document.getElementById("gameMusic");
  winSfx = document.getElementById("winSfx");
  clickSfx = document.getElementById("clickSfx");

  document.getElementById("musicToggle").onchange = function () {
    musicOn = this.checked;
    if (!musicOn) {
      menuMusic.pause();
      gameMusic.pause();
    } else {
      menuMusic.play();
    }
  };

  document.getElementById("sfxToggle").onchange = function () {
    sfxOn = this.checked;
  };

  menuMusic.volume = 0.5;
  menuMusic.play();
});

/* ================== MENU ================== */
function hideAll() {
  ["menu","settings","levelSelect","game"].forEach(id =>
    document.getElementById(id).classList.add("hidden")
  );
}

function openLevelSelect() {
  hideAll();
  document.getElementById("levelSelect").classList.remove("hidden");

  const levels = document.getElementById("levels");
  levels.innerHTML = "";

  for (let i = 1; i <= maxLevel; i++) {
    levels.innerHTML += `<div class="level" onclick="startLevel(${i})">Level ${i}</div>`;
  }
}

function openSettings() {
  hideAll();
  document.getElementById("settings").classList.remove("hidden");
}

function closeSettings() {
  hideAll();
  document.getElementById("menu").classList.remove("hidden");
}

function backToMenu() {
  hideAll();
  document.getElementById("menu").classList.remove("hidden");
}

/* ================== GAME ================== */
function startLevel(level) {
  currentLevel = level;
  hideAll();
  document.getElementById("game").classList.remove("hidden");

  menuMusic.pause();
  if (musicOn) gameMusic.play();

  resetPuzzle();
  drawBoard();
  startTimer();
  document.getElementById("score").innerText = score;
}

function startTimer() {
  clearInterval(timer);
  time = 180;
  document.getElementById("time").innerText = time;

  timer = setInterval(() => {
    time--;
    document.getElementById("time").innerText = time;
    if (time <= 0) endLevel(false);
  }, 1000);
}

/* ================== BOARD ================== */
function resetPuzzle() {
  puzzle = puzzleTemplate.map(r => [...r]);
}

function drawBoard() {
  const board = document.getElementById("board");
  board.innerHTML = "";

  puzzle.forEach((row,r) => {
    row.forEach((val,c) => {
      const cell = document.createElement("div");
      cell.className = "cell";

      if (val !== 0) {
        cell.innerText = val;
        cell.classList.add("fixed");
      } else {
        cell.onclick = () => fillCell(cell,r,c);
      }
      board.appendChild(cell);
    });
  });
}

function fillCell(cell,r,c) {
  if (sfxOn) clickSfx.play();

  const num = parseInt(prompt("Masukkan angka 1–6"));
  if (num === solution[r][c]) {
    puzzle[r][c] = num;
    cell.innerText = num;
    score += 10;
    document.getElementById("score").innerText = score;
    systemQuizCheck();
    checkWin();
  } else {
    time -= 5;
    alert("❌ Salah");
  }
}

/* ================== QUIZ ================== */
function systemQuizCheck() {
  if (Math.random() < 0.3) generateMathQuiz();
}

function generateMathQuiz() {
  const a = Math.floor(Math.random()*9)+1;
  const b = Math.floor(Math.random()*9)+1;
  const op = ["+","-","*"][Math.floor(Math.random()*3)];
  correctQuizAnswer = eval(`${a}${op}${b}`);

  document.getElementById("quizQuestion").innerText = `Hitung: ${a} ${op} ${b}`;
  document.getElementById("quizBox").classList.remove("hidden");
}

function submitQuiz() {
  const ans = parseInt(document.getElementById("quizAnswer").value);
  document.getElementById("quizBox").classList.add("hidden");
  document.getElementById("quizAnswer").value = "";

  if (ans === correctQuizAnswer) score += 20;
  else time -= 10;

  document.getElementById("score").innerText = score;
}

/* ================== END ================== */
function checkWin() {
  if (puzzle.flat().includes(0)) return;
  endLevel(true);
}

function endLevel(win) {
  clearInterval(timer);

  if (win) {
    if (sfxOn) winSfx.play();
    score += time * 2;
    alert(`LEVEL ${currentLevel} SELESAI\nSkor: ${score}`);
    currentLevel > maxLevel ? location.reload() : startLevel(++currentLevel);
  } else {
    alert("⏰ Waktu Habis");
    location.reload();
  }
}

const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const restartBtn = document.getElementById("restartBtn");
const sendScoreBtn = document.getElementById("sendScoreBtn");

const STORAGE_KEY = "tg_game_best_score";
let bestScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
let score = 0;
let gameOver = false;

const player = {
  x: canvas.width / 2,
  y: canvas.height - 60,
  radius: 18,
};

const targets = [];
let spawnTimer = 0;

function syncHud() {
  scoreEl.textContent = String(score);
  bestEl.textContent = String(bestScore);
}

function resetGame() {
  score = 0;
  gameOver = false;
  targets.length = 0;
  spawnTimer = 0;
  player.x = canvas.width / 2;
  syncHud();
}

function sendScoreToBot() {
  const payload = JSON.stringify({
    type: "game_over",
    score,
    bestScore,
  });

  if (tg && typeof tg.sendData === "function") {
    try {
      tg.sendData(payload);
      return;
    } catch (err) {
      console.error("sendData error:", err);
    }
  }
  console.log("Тест вне Telegram:", payload);
}

function movePlayer(clientX) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const x = (clientX - rect.left) * scaleX;
  player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, x));
}

canvas.addEventListener("pointermove", (e) => {
  if (e.buttons > 0 || e.pointerType === "touch") {
    movePlayer(e.clientX);
  }
});

canvas.addEventListener("pointerdown", (e) => movePlayer(e.clientX));

restartBtn.addEventListener("click", resetGame);
sendScoreBtn.addEventListener("click", () => {
  console.log("CLICK sendScoreBtn", { score, bestScore, tg: Boolean(window.Telegram?.WebApp) });
  sendScoreToBot();
});

function update() {
  if (gameOver) return;

  spawnTimer += 1;
  if (spawnTimer % 35 === 0) {
    targets.push({
      x: 24 + Math.random() * (canvas.width - 48),
      y: -16,
      r: 14,
      speed: 2.5 + Math.min(4, score * 0.05),
    });
  }

  for (let i = targets.length - 1; i >= 0; i -= 1) {
    const t = targets[i];
    t.y += t.speed;

    const dx = t.x - player.x;
    const dy = t.y - player.y;
    const hit = Math.hypot(dx, dy) < t.r + player.radius;

    if (hit) {
      score += 1;
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem(STORAGE_KEY, String(bestScore));
      }
      syncHud();
      targets.splice(i, 1);
      continue;
    }

    if (t.y - t.r > canvas.height) {
      targets.splice(i, 1);
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#facc15";
  for (const t of targets) {
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

syncHud();
loop();
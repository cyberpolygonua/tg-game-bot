const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const restartBtn = document.getElementById("restart");
const closeBtn = document.getElementById("close");

const BEST_KEY = "tg_mini_game_best";
let score = 0;
let best = Number(localStorage.getItem(BEST_KEY) || 0);
bestEl.textContent = best;

let target = { x: 170, y: 220, r: 28 };

function spawnTarget() {
  const pad = 44;
  target = {
    x: pad + Math.random() * (canvas.width - pad * 2),
    y: pad + Math.random() * (canvas.height - pad * 2),
    r: Math.max(16, 30 - Math.floor(score / 5) * 2),
  };
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.beginPath();
  ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
  ctx.fillStyle = "#22c55e";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(target.x, target.y, target.r * 0.35, 0, Math.PI * 2);
  ctx.fillStyle = "#08130c";
  ctx.fill();
}

function resetGame() {
  score = 0;
  scoreEl.textContent = score;
  spawnTarget();
  draw();
}

canvas.addEventListener("pointerdown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;

  if (Math.hypot(x - target.x, y - target.y) <= target.r + 6) {
    score += 1;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
      localStorage.setItem(BEST_KEY, String(best));
    }
    spawnTarget();
    draw();
  }
});

restartBtn.addEventListener("click", resetGame);
closeBtn.addEventListener("click", () => {
  if (tg) tg.close();
});

resetGame();
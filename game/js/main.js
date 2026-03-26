// ===== STARS BACKGROUND =====
(function () {
  const c   = document.getElementById('stars');
  const ctx = c.getContext('2d');
  c.width   = window.innerWidth;
  c.height  = window.innerHeight;

  const stars = Array.from({ length: 80 }, () => ({
    x: Math.random() * c.width,
    y: Math.random() * c.height,
    r: Math.random() * 1.5 + 0.2,
    a: Math.random()
  }));

  function draw() {
    ctx.clearRect(0, 0, c.width, c.height);
    stars.forEach(s => {
      s.a += 0.005 * (Math.random() > 0.5 ? 1 : -1);
      s.a  = Math.max(0.1, Math.min(0.8, s.a));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(180,180,255,${s.a})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
})();

// ===== CANVAS SETUP =====
const canvas  = document.getElementById('gameCanvas');
const ctx     = canvas.getContext('2d');
const wrapper = document.getElementById('canvasWrapper');
const logBox  = document.getElementById('logBox');

function resizeCanvas() {
  canvas.width  = Math.min(700, window.innerWidth * 0.9);
  canvas.height = Math.round(canvas.width * 0.45);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// ===== DOM REFERENCES =====
const mainMenu        = document.getElementById('mainMenu');
const petSelect       = document.getElementById('petSelect');
const gameUI          = document.getElementById('gameUI');
const pauseOverlay    = document.getElementById('pauseScreen');
const gameOverOverlay = document.getElementById('gameOver');

const startBtn   = document.getElementById('startBtn');
const backBtn    = document.getElementById('backBtn');
const confirmBtn = document.getElementById('confirmPetBtn');
const pauseBtn   = document.getElementById('pauseBtn');
const resumeBtn  = document.getElementById('resumeBtn');
const feedBtn    = document.getElementById('feedBtn');
const playBtn    = document.getElementById('playBtn');
const sleepBtn   = document.getElementById('sleepBtn');
const healBtn    = document.getElementById('healBtn');

// ===== GAME STATE =====
let gameRunning = false;
let paused      = false;
let day         = 1;
let dayTimer    = 0;
let selectedPet = null;
let dragging    = false;

// ===== UTILITY =====
function log(msg) {
  logBox.innerHTML = '<span>' + msg + '</span>';
}

function lockButtons(ms) {
  [feedBtn, playBtn, sleepBtn, healBtn].forEach(b => b.disabled = true);
  setTimeout(() => [feedBtn, playBtn, sleepBtn, healBtn].forEach(b => b.disabled = false), ms);
}

// ===== BUTTON HANDLERS =====
feedBtn.onclick  = () => { if (!gameRunning || paused || feedBtn.disabled)  return; fsm.set('EATING');   };
playBtn.onclick  = () => { if (!gameRunning || paused || playBtn.disabled)  return; fsm.set('PLAYING');  };
sleepBtn.onclick = () => { if (!gameRunning || paused || sleepBtn.disabled) return; fsm.set('SLEEPING'); };
healBtn.onclick  = () => {
  if (!gameRunning || paused || healBtn.disabled) return;
  pet.health = Math.min(100, pet.health + 35);
  spawnParticles('❤', 5);
  log('💊 Applied medicine!');
  fsm.set('HAPPY');
};

// ===== PET SELECTION =====
startBtn.onclick = () => {
  mainMenu.classList.add('hidden');
  petSelect.classList.remove('hidden');
};

backBtn.onclick = () => {
  petSelect.classList.add('hidden');
  mainMenu.classList.remove('hidden');
};

document.querySelectorAll('.pet-card').forEach(card => {
  card.onclick = () => {
    document.querySelectorAll('.pet-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedPet = {
      emoji: card.dataset.emoji,
      name:  card.querySelector('.pet-name').textContent
    };
    confirmBtn.disabled = false;
  };
});

confirmBtn.onclick = () => {
  if (!selectedPet) return;
  pet.emoji = selectedPet.emoji;
  pet.name  = selectedPet.name;
  pet.x     = canvas.width  / 2 - pet.size / 2;
  pet.y     = canvas.height / 2 - pet.size / 2;
  petSelect.classList.add('hidden');
  gameUI.style.display = 'block';
  gameRunning = true;
  log('✨ ' + pet.name + ' appeared! Take good care!');
};

// ===== PAUSE =====
pauseBtn.onclick  = () => togglePause();
resumeBtn.onclick = () => togglePause();
pauseOverlay.addEventListener('click', e => {
  if (e.target === pauseOverlay) togglePause();
});

function togglePause() {
  paused = !paused;
  pauseOverlay.classList.toggle('hidden', !paused);
  pauseBtn.textContent = paused ? '▶ RESUME' : '⏸ PAUSE';
}

// ===== KEYBOARD =====
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') togglePause();
  if (!gameRunning || paused) return;
  if (e.key === 'f') feedBtn.click();
  if (e.key === 'p') playBtn.click();
  if (e.key === 's') sleepBtn.click();
  if (e.key === 'h') healBtn.click();
});

// ===== DRAG PET =====
canvas.addEventListener('mousedown', e => {
  const r  = canvas.getBoundingClientRect();
  const mx = (e.clientX - r.left) * (canvas.width  / r.width);
  const my = (e.clientY - r.top)  * (canvas.height / r.height);
  if (mx >= pet.x && mx <= pet.x + pet.size && my >= pet.y && my <= pet.y + pet.size)
    dragging = true;
});
canvas.addEventListener('mouseup',   () => dragging = false);
canvas.addEventListener('mousemove', e => {
  if (!dragging) return;
  const r = canvas.getBoundingClientRect();
  pet.x  = (e.clientX - r.left) * (canvas.width  / r.width)  - pet.size / 2;
  pet.y  = (e.clientY - r.top)  * (canvas.height / r.height) - pet.size / 2;
  pet.vx = 0;
  pet.vy = 0;
});

// ===== DRAW GRID =====
function drawGrid() {
  ctx.save();
  ctx.strokeStyle = 'rgba(0,255,204,0.03)';
  ctx.lineWidth   = 1;
  const step = 40;
  for (let x = 0; x < canvas.width;  x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }
  ctx.restore();
}

// ===== GAME LOOP =====
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (gameRunning && !paused) {
    drawGrid();
    movePet();
    fsm.update();
    drawParticles();
    drawPet();
    updateHUD();
  }
  requestAnimationFrame(gameLoop);
}

gameLoop();

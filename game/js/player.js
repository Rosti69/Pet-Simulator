// ===== PET OBJECT =====
const pet = {
  emoji: '🐱', name: 'WHISKERS',
  x: 0, y: 0, vx: 1.2, vy: 0.8,
  size: 50,
  health: 100, hunger: 100, energy: 100, happiness: 100,
  state: 'HAPPY',
  anim: 0, animDir: 1,
  particles: [],
  sleeping: false,
  zzzTimer: 0,
  zzz: []
};

// ===== FSM STATES =====
const fsm = new FSM('HAPPY')
  .add('HAPPY', {
    update() {
      if      (pet.hunger    < 25) fsm.set('HUNGRY');
      else if (pet.energy    < 25) fsm.set('TIRED');
      else if (pet.happiness < 25) fsm.set('BORED');
    }
  })
  .add('HUNGRY', {
    enter() { log('🍗 ' + pet.name + ' is hungry!'); }
  })
  .add('EATING', {
    enter() {
      log('😋 Nom nom nom...');
      spawnParticles('🍗', 6);
      pet.hunger = Math.min(100, pet.hunger + 35);
      lockButtons(1200);
      setTimeout(() => fsm.set('HAPPY'), 1200);
    }
  })
  .add('TIRED', {
    enter() { log('😴 ' + pet.name + ' is exhausted...'); }
  })
  .add('SLEEPING', {
    enter() {
      pet.sleeping = true;
      log('💤 Zzz... sleeping...');
      lockButtons(3000);
      const t = setInterval(() => {
        pet.energy = Math.min(100, pet.energy + 5);
      }, 300);
      setTimeout(() => {
        clearInterval(t);
        pet.sleeping = false;
        pet.energy   = 100;
        fsm.set('HAPPY');
        log('☀ ' + pet.name + ' woke up refreshed!');
      }, 3000);
    },
    exit() { pet.sleeping = false; }
  })
  .add('BORED', {
    enter() { log('😑 ' + pet.name + ' wants attention...'); }
  })
  .add('PLAYING', {
    enter() {
      log('🎮 Yay! Playing!');
      spawnParticles('⭐', 8);
      pet.happiness = Math.min(100, pet.happiness + 25);
      pet.energy    = Math.max(0,   pet.energy    - 15);
      lockButtons(1500);
      setTimeout(() => fsm.set('HAPPY'), 1500);
    }
  })
  .add('SICK', {
    enter()  { log('🤒 ' + pet.name + ' is sick! Use HEAL!'); },
    update() { pet.health -= 0.03; }
  })
  .add('DEAD', {
    enter() {
      gameRunning = false;
      document.getElementById('finalDays').textContent = day;
      gameOverOverlay.classList.remove('hidden');
    }
  });

// ===== PARTICLES =====
function spawnParticles(emoji, n) {
  for (let i = 0; i < n; i++) {
    pet.particles.push({
      emoji,
      x: pet.x, y: pet.y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 1.5) * 4,
      life:  1,
      decay: 0.025 + Math.random() * 0.02,
      size:  14 + Math.random() * 8
    });
  }
}

// ===== DRAW HELPERS =====
const stateColors = {
  HAPPY:    '#00ffcc',
  HUNGRY:   '#ff9f43',
  EATING:   '#ffd93d',
  TIRED:    '#a29bfe',
  SLEEPING: '#6c5ce7',
  BORED:    '#fd79a8',
  PLAYING:  '#6bcbff',
  SICK:     '#ff6b6b',
  DEAD:     '#555577'
};

function drawParticles() {
  pet.particles.forEach(p => {
    p.x   += p.vx;
    p.y   += p.vy;
    p.vy  += 0.12;
    p.life -= p.decay;
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.font        = p.size + 'px serif';
    ctx.textAlign   = 'center';
    ctx.fillText(p.emoji, p.x, p.y);
    ctx.restore();
  });
  pet.particles = pet.particles.filter(p => p.life > 0);
}

function drawPet() {
  const s = pet.size;
  pet.anim += 0.05 * pet.animDir;
  if (pet.anim > 1 || pet.anim < 0) pet.animDir *= -1;

  const bob = pet.sleeping
    ? 0
    : Math.sin(pet.anim * Math.PI) * (fsm.state === 'PLAYING' ? 5 : 2);
  const col = stateColors[fsm.state] || '#00ffcc';

  // Shadow
  ctx.save();
  ctx.globalAlpha = 0.15;
  ctx.fillStyle   = col;
  ctx.beginPath();
  ctx.ellipse(pet.x + s / 2, pet.y + s + 4, s * 0.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Glow ring
  ctx.save();
  ctx.globalAlpha = 0.08 + pet.anim * 0.06;
  ctx.fillStyle   = col;
  ctx.beginPath();
  ctx.arc(pet.x + s / 2, pet.y + s / 2 + bob, s * 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pet emoji
  ctx.font         = `${s}px serif`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pet.emoji, pet.x + s / 2, pet.y + s / 2 + bob);

  // State label
  ctx.font        = '9px "Press Start 2P"';
  ctx.fillStyle   = col;
  ctx.globalAlpha = 0.85;
  ctx.textAlign   = 'center';
  ctx.fillText(fsm.state, pet.x + s / 2, pet.y + s + 18);
  ctx.globalAlpha = 1;

  // Zzz animation while sleeping
  if (pet.sleeping) {
    pet.zzzTimer++;
    if (pet.zzzTimer % 50 === 0)
      pet.zzz.push({ x: pet.x + s, y: pet.y, life: 1, t: 0 });

    pet.zzz.forEach(z => {
      z.t    += 0.02;
      z.life -= 0.015;
      ctx.save();
      ctx.globalAlpha = Math.max(0, z.life);
      ctx.font        = `${12 + z.t * 10}px "Press Start 2P"`;
      ctx.fillStyle   = '#a29bfe';
      ctx.textAlign   = 'center';
      ctx.fillText('z', z.x + Math.sin(z.t * 3) * 8, z.y - z.t * 30);
      ctx.restore();
    });
    pet.zzz = pet.zzz.filter(z => z.life > 0);
  }
}

function movePet() {
  if (dragging || pet.sleeping) return;
  pet.x += pet.vx;
  pet.y += pet.vy;
  const margin = 10;
  if (pet.x < margin || pet.x + pet.size > canvas.width  - margin) pet.vx *= -1;
  if (pet.y < margin || pet.y + pet.size > canvas.height - margin) pet.vy *= -1;
  pet.x = Math.max(margin, Math.min(canvas.width  - pet.size - margin, pet.x));
  pet.y = Math.max(margin, Math.min(canvas.height - pet.size - margin, pet.y));
}

// ===== HUD UPDATE =====
function updateHUD() {
  const clamp    = v => Math.max(0, Math.min(100, Math.floor(v)));
  const barColor = v => v > 50 ? '#00ffcc' : v > 25 ? '#ffd93d' : '#ff6b6b';

  document.getElementById('healthVal').textContent = clamp(pet.health);
  document.getElementById('hungerVal').textContent = clamp(pet.hunger);
  document.getElementById('energyVal').textContent = clamp(pet.energy);
  document.getElementById('happyVal').textContent  = clamp(pet.happiness);

  document.getElementById('healthBar').style.cssText = `width:${clamp(pet.health)}%;background:${barColor(pet.health)}`;
  document.getElementById('hungerBar').style.cssText = `width:${clamp(pet.hunger)}%;background:${barColor(pet.hunger)}`;
  document.getElementById('energyBar').style.cssText = `width:${clamp(pet.energy)}%;background:${barColor(pet.energy)}`;
  document.getElementById('happyBar').style.cssText  = `width:${clamp(pet.happiness)}%;background:${barColor(pet.happiness)}`;
}

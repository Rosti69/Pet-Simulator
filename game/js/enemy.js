// ===== AUTO DECAY (enemy pressure) =====
// Continuously drains pet stats and randomly triggers sickness.
// Acts as the "enemy" system that the player fights against.

setInterval(() => {
  if (!gameRunning || paused) return;

  pet.hunger    = Math.max(0, pet.hunger    - (pet.sleeping ? 0.3  : 1.2));
  pet.energy    = Math.max(0, pet.energy    - (pet.sleeping ? -0.5 : 0.8));
  pet.happiness = Math.max(0, pet.happiness - 0.6);

  // Random sickness (2 % chance per tick)
  if (Math.random() < 0.02 && fsm.state !== 'SICK' && fsm.state !== 'DEAD')
    fsm.set('SICK');

  // Health drain when starving or exhausted
  if (pet.hunger <= 0 || pet.energy <= 0) pet.health -= 1.5;
  if (pet.health <= 0) fsm.set('DEAD');

  // Advance day counter
  dayTimer++;
  if (dayTimer >= 10) {
    day++;
    dayTimer = 0;
    document.getElementById('dayCount').textContent = day;
  }
}, 1000);

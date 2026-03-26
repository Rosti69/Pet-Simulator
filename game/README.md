# PETZ — Virtual Pet Simulator

A retro-styled virtual pet game built with vanilla HTML, CSS, and JavaScript.

## Project Structure

```
game/
├── index.html          # Entry point
├── css/
│   └── style.css       # All styles (retro/CRT theme)
├── js/
│   ├── fsm.js          # FSM class — generic finite state machine
│   ├── player.js       # Pet object, FSM states, draw helpers, HUD
│   ├── enemy.js        # Auto-decay loop (hunger/energy/happiness drain)
│   └── main.js         # Canvas setup, DOM, input, game loop
├── assets/
│   ├── images/         # Sprite / image assets (future use)
│   └── sounds/         # Audio assets (future use)
├── README.md
└── fsm-diagram.png     # FSM state diagram reference
```

## How to Run

Open `index.html` directly in a browser — no build step required.

## Gameplay

| Key | Action  |
|-----|---------|
| F   | Feed    |
| P   | Play    |
| S   | Sleep   |
| H   | Heal    |
| Esc | Pause   |

You can also drag the pet around the canvas with your mouse.

## Pet States

```
HAPPY → HUNGRY  → EATING   → HAPPY
      → TIRED   → SLEEPING → HAPPY
      → BORED   → PLAYING  → HAPPY
      → SICK               → HAPPY (heal) / DEAD
```

Stats decay over time. If hunger or energy hits 0, health drains.
There is a 2% chance per second of the pet randomly falling SICK.
When health reaches 0, the pet dies and the run ends.

## Script Load Order

Scripts must be loaded in this order (each depends on the one above):

1. `fsm.js` — FSM class
2. `player.js` — pet + states (uses FSM)
3. `enemy.js` — decay loop (uses pet + fsm)
4. `main.js` — canvas + game loop (uses everything)

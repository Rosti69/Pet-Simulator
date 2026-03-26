// ===== FINITE STATE MACHINE =====
class FSM {
  constructor(init) {
    this.state  = init;
    this.states = {};
  }

  add(name, cfg) {
    this.states[name] = cfg;
    return this;
  }

  set(name) {
    if (this.state === name) return;
    this.states[this.state]?.exit?.();
    this.state     = name;
    pet.state      = name;
    wrapper.dataset.state = name;
    this.states[this.state]?.enter?.();
  }

  update() {
    this.states[this.state]?.update?.();
  }
}

/** Live territory field behind the title card. Areas grow from seeds, hold, fade, and grow again, while foxes pop in by the puzzle rules. */

const TITLE_CELL_MIN = 40;
const TITLE_CELL_MAX = 56;
const TITLE_CELL_DIVISOR = 16;
const TITLE_CELLS_PER_AREA = 16;
const TITLE_FILL_MS = 3500;
const TITLE_HOLD_MS = 500;
const TITLE_FADE_MS = 1500;
const TITLE_FRAME_MAX_MS = 100;
const TITLE_DIM = 0.65;
const TITLE_FOX_FRAMES = 3; // one fox try every this many frames
const TITLE_FOX_SCALE = 0.85;
const TITLE_CELL_IN_MS = 300; // each cell fades in over this long once claimed
const TITLE_INSET = 0.06;
const TITLE_RADIUS = 0.19;
const TITLE_RADIUS_MIN = 5;
const TITLE_BG = "#111111";
// The title box is this many cells, with an extra column when the title is too wide for it.
const TITLE_BOX_COLS = 8;
const TITLE_BOX_ROWS = 2;
const TITLE_BOX_CELL = -2; // owner mark for a cell under the title box

const TitleField = {
  canvas: null,
  ctx: null,
  fox: null,
  running: false,
  frameId: 0,
  lastMs: 0,
  cols: 0,
  rows: 0,
  cell: 0,
  originX: 0,
  originY: 0,
  owner: [],
  areas: [],
  claimed: 0,
  owed: 0,
  phase: "grow",
  phaseMs: 0,
  clock: 0,
  born: [],
  foxFrames: 0,

  start: function (canvas) {
    if (this.running || !canvas) return;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    if (!this.fox) {
      this.fox = new Image();
      this.fox.src = "images/fox.png";
    }
    this.running = true;
    window.addEventListener("resize", this.relayout);
    this.build();
    this.draw(1);
    this.lastMs = performance.now();
    this.frameId = requestAnimationFrame(this.onFrame);
  },

  stop: function () {
    if (!this.running) return;
    this.running = false;
    cancelAnimationFrame(this.frameId);
    window.removeEventListener("resize", this.relayout);
  },

  // Starts a fresh field fitted to the screen and the title as they are now.
  relayout: function () {
    if (!TitleField.running) return;
    TitleField.build();
    TitleField.draw(1);
  },

  onFrame: function (now) {
    const field = TitleField;
    if (!field.running) return;
    const dt = Math.min(TITLE_FRAME_MAX_MS, now - field.lastMs);
    field.lastMs = now;
    field.clock += dt;
    let alpha = 1;
    if (field.phase === "grow") {
      // Claims are owed by elapsed time, so the fill takes the same time at any frame rate.
      field.owed += (dt * field.owner.length) / TITLE_FILL_MS;
      while (field.owed >= 1 && field.claimed < field.owner.length) {
        field.owed--;
        field.claim();
      }
      if (field.claimed >= field.owner.length) {
        field.phase = "hold";
        field.phaseMs = 0;
      }
    } else if (field.phase === "hold") {
      field.phaseMs += dt;
      if (field.phaseMs >= TITLE_HOLD_MS) {
        field.phase = "fade";
        field.phaseMs = 0;
      }
    } else {
      field.phaseMs += dt;
      if (field.phaseMs >= TITLE_FADE_MS) {
        field.build();
      } else {
        alpha = 1 - field.phaseMs / TITLE_FADE_MS;
      }
    }
    if (++field.foxFrames >= TITLE_FOX_FRAMES) {
      field.foxFrames = 0;
      field.placeFox();
    }
    field.draw(alpha);
    field.frameId = requestAnimationFrame(field.onFrame);
  },

  // Size the canvas to the screen and lay out a fresh grid with new seeds and no foxes.
  build: function () {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cell = Math.max(TITLE_CELL_MIN, Math.min(TITLE_CELL_MAX, Math.round(Math.min(w, h) / TITLE_CELL_DIVISOR)));
    const inset = Math.max(2, Math.floor(this.cell * TITLE_INSET));
    // Size the title box to whole cells, less the cell gap, so it sits on the grid like one big tile.
    const row = document.querySelector(".title-row");
    row.style.width = "";
    row.style.marginBottom = "";
    const content = row.lastElementChild.getBoundingClientRect().right - row.firstElementChild.getBoundingClientRect().left;
    const boxCols = Math.max(TITLE_BOX_COLS, Math.ceil((content + inset * 2) / this.cell));
    row.style.width = boxCols * this.cell - inset * 2 + "px";
    row.style.height = TITLE_BOX_ROWS * this.cell - inset * 2 + "px";
    row.style.borderRadius = Math.max(TITLE_RADIUS_MIN, Math.floor((this.cell - inset * 2) * TITLE_RADIUS)) + "px";
    // One more cell of space between the title and the buttons.
    row.style.marginBottom = parseFloat(getComputedStyle(row).marginBottom) + this.cell + "px";
    // The panel is centred, so the box only lands once sized; then the grid lines are shifted onto its corner.
    const box = row.getBoundingClientRect();
    this.originX = Math.round((((box.left - inset) % this.cell) + this.cell) % this.cell) - this.cell;
    this.originY = Math.round((((box.top - inset) % this.cell) + this.cell) % this.cell) - this.cell;
    this.cols = Math.ceil((w - this.originX) / this.cell);
    this.rows = Math.ceil((h - this.originY) / this.cell);
    const total = this.cols * this.rows;
    this.owner = new Array(total).fill(-1);
    this.areas = [];
    this.claimed = 0;
    const boxCol = Math.round((box.left - inset - this.originX) / this.cell);
    const boxRow = Math.round((box.top - inset - this.originY) / this.cell);
    for (let r = boxRow; r < boxRow + TITLE_BOX_ROWS; r++) {
      for (let c = boxCol; c < boxCol + boxCols; c++) {
        if (r < 0 || c < 0 || r >= this.rows || c >= this.cols) continue;
        this.owner[r * this.cols + c] = TITLE_BOX_CELL;
        this.claimed++;
      }
    }
    this.owed = 0;
    this.phase = "grow";
    this.phaseMs = 0;
    this.foxFrames = 0;
    this.clock = 0;
    this.born = new Array(total).fill(0);
    const seeds = Math.max(1, Math.round(total / TITLE_CELLS_PER_AREA));
    for (let tries = 0; tries < seeds * 20 && this.areas.length < seeds; tries++) {
      const i = Math.floor(Math.random() * total);
      if (this.owner[i] !== -1) continue;
      this.owner[i] = this.areas.length;
      this.areas.push({
        cells: [i],
        color: CELL_DELL_COLORS[Math.floor(Math.random() * CELL_DELL_COLORS.length)],
        fox: -1,
      });
      this.claimed++;
    }
  },

  // Pick an area that can still grow at random, then give it a random free cell on its edge.
  claim: function () {
    const growers = [];
    const edges = [];
    for (let a = 0; a < this.areas.length; a++) {
      const edge = [];
      for (const i of this.areas[a].cells) {
        const r = Math.floor(i / this.cols);
        const c = i % this.cols;
        if (r > 0 && this.owner[i - this.cols] === -1) edge.push(i - this.cols);
        if (r < this.rows - 1 && this.owner[i + this.cols] === -1) edge.push(i + this.cols);
        if (c > 0 && this.owner[i - 1] === -1) edge.push(i - 1);
        if (c < this.cols - 1 && this.owner[i + 1] === -1) edge.push(i + 1);
      }
      if (edge.length) {
        growers.push(a);
        edges.push(edge);
      }
    }
    if (!growers.length) {
      // Nothing left that can grow, so any stray free cell just joins a neighbour.
      this.claimed = this.owner.length;
      return;
    }
    const pick = Math.floor(Math.random() * growers.length);
    const edge = edges[pick];
    const i = edge[Math.floor(Math.random() * edge.length)];
    if (this.owner[i] >= 0) return;
    this.owner[i] = growers[pick];
    this.areas[growers[pick]].cells.push(i);
    this.born[i] = this.clock;
    this.claimed++;

    // Two touching areas of one colour would look like one, so the growing area takes a free colour.
    const r = Math.floor(i / this.cols);
    const c = i % this.cols;
    const near = [];
    if (r > 0) near.push(i - this.cols);
    if (r < this.rows - 1) near.push(i + this.cols);
    if (c > 0) near.push(i - 1);
    if (c < this.cols - 1) near.push(i + 1);
    const used = [];
    for (const j of near) {
      if (this.owner[j] >= 0 && this.owner[j] !== growers[pick]) used.push(this.areas[this.owner[j]].color);
    }
    if (used.indexOf(this.areas[growers[pick]].color) < 0) return;
    const free = CELL_DELL_COLORS.filter(function (color) {
      return used.indexOf(color) < 0;
    });
    if (free.length) this.areas[growers[pick]].color = free[Math.floor(Math.random() * free.length)];
  },

  // Pick an area with no fox and put one on the first of its cells that breaks no puzzle rule.
  placeFox: function () {
    const open = [];
    for (let a = 0; a < this.areas.length; a++) {
      if (this.areas[a].fox < 0) open.push(a);
    }
    if (!open.length) return;
    const area = this.areas[open[Math.floor(Math.random() * open.length)]];
    const cells = shuffleInPlace(area.cells.slice());
    for (const i of cells) {
      // A fox waits until its cell has fully faded in.
      if (this.clock - this.born[i] < TITLE_CELL_IN_MS) continue;
      const r = Math.floor(i / this.cols);
      const c = i % this.cols;
      // No fox right next to the title box, diagonals included.
      let clash = false;
      for (let dr = -1; dr <= 1 && !clash; dr++) {
        for (let dc = -1; dc <= 1 && !clash; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          clash = nr >= 0 && nc >= 0 && nr < this.rows && nc < this.cols && this.owner[nr * this.cols + nc] === TITLE_BOX_CELL;
        }
      }
      // No other fox on the same row or column, or touching, diagonals included.
      for (let a = 0; a < this.areas.length && !clash; a++) {
        const f = this.areas[a].fox;
        if (f < 0) continue;
        const fr = Math.floor(f / this.cols);
        const fc = f % this.cols;
        clash = fr === r || fc === c || (Math.abs(fr - r) <= 1 && Math.abs(fc - c) <= 1);
      }
      if (clash) continue;
      area.fox = i;
      return;
    }
  },

  draw: function (alpha) {
    const ctx = this.ctx;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.globalAlpha = 1;
    ctx.fillStyle = TITLE_BG;
    ctx.fillRect(0, 0, w, h);
    const inset = Math.max(2, Math.floor(this.cell * TITLE_INSET));
    const s = this.cell - inset * 2;
    const rad = Math.max(TITLE_RADIUS_MIN, Math.floor(s * TITLE_RADIUS));
    for (let i = 0; i < this.owner.length; i++) {
      if (this.owner[i] < 0) continue;
      const r = Math.floor(i / this.cols);
      const c = i % this.cols;
      const x = this.originX + c * this.cell + inset;
      const y = this.originY + r * this.cell + inset;
      ctx.globalAlpha = TITLE_DIM * alpha * Math.min(1, (this.clock - this.born[i]) / TITLE_CELL_IN_MS);
      // Round a corner only where neither of its two sides touches the same area, as on the board.
      const up = r > 0 && this.owner[i - this.cols] === this.owner[i];
      const down = r < this.rows - 1 && this.owner[i + this.cols] === this.owner[i];
      const left = c > 0 && this.owner[i - 1] === this.owner[i];
      const right = c < this.cols - 1 && this.owner[i + 1] === this.owner[i];
      ctx.fillStyle = this.areas[this.owner[i]].color;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, s, s, [
          up || left ? 0 : rad,
          up || right ? 0 : rad,
          down || right ? 0 : rad,
          down || left ? 0 : rad,
        ]);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, s, s);
      }
    }
    if (this.fox && this.fox.complete && this.fox.naturalWidth) {
      const size = Math.floor(s * TITLE_FOX_SCALE);
      const off = inset + Math.floor((s - size) / 2);
      // Foxes skip the dim and only follow the field's fade out.
      ctx.globalAlpha = alpha;
      for (const area of this.areas) {
        if (area.fox < 0) continue;
        const x = this.originX + (area.fox % this.cols) * this.cell + off;
        const y = this.originY + Math.floor(area.fox / this.cols) * this.cell + off;
        ctx.drawImage(this.fox, x, y, size, size);
      }
    }
    ctx.globalAlpha = 1;
  },
};

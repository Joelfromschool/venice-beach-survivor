// LANZA Card Fighters v2.0.0 — 100% Hand-Crafted 16-Bit Pixel-Art Overworld & 6 Walkable Arcade Interiors
import { CARD_MAP } from "./data.js?v=v2.0.0";
import { t, getLang } from "./i18n.js?v=v2.0.0";
import { audio } from "./audio.js?v=v2.0.0";

const TILE = 16;

// --- Pixel-art drawing helpers ---
function pxRect(ctx, x, y, w, h, col) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pxOutlineRect(ctx, x, y, w, h, fill, border = "#1a1c2c") {
  pxRect(ctx, x, y, w, h, border);
  pxRect(ctx, x + 1, y + 1, w - 2, h - 2, fill);
}

// --- Chibi Character Sprite Drawer (16x18 pixel art, 4-dir + walk bob) ---
function drawChibi(ctx, x, y, style, dir = "down", frame = 0, bob = 0) {
  const ox = Math.round(x);
  const oy = Math.round(y) + bob;
  const step = frame % 2 === 1 ? 1 : 0;

  // Ground shadow
  ctx.fillStyle = "rgba(18,22,38,0.35)";
  ctx.fillRect(ox + 3, Math.round(y) + 14, 10, 3);

  // Special case: Mogu Mogu ALWAYS inside his dirt mound!
  if (style.kind === "mogu") {
    pxRect(ctx, ox + 1, oy + 10, 14, 6, "#5c3a21");
    pxRect(ctx, ox + 2, oy + 9, 12, 2, "#7c5032");
    pxRect(ctx, ox + 4, oy + 4, 8, 6, "#8b5a2b");
    pxRect(ctx, ox + 3, oy + 5, 10, 5, "#9a6636");
    // Yellow hard hat
    pxRect(ctx, ox + 3, oy + 2, 10, 3, "#facc15");
    pxRect(ctx, ox + 4, oy + 1, 8, 2, "#fde047");
    // Eyes & nose
    pxRect(ctx, ox + 5, oy + 6, 1, 2, "#1a1c2c");
    pxRect(ctx, ox + 10, oy + 6, 1, 2, "#1a1c2c");
    pxRect(ctx, ox + 7, oy + 7, 2, 1, "#f472b6");
    return;
  }

  // Legs / shoes
  const legCol = style.pants || "#2b3a67";
  const shoeCol = style.shoes || "#e11d48";
  pxRect(ctx, ox + 4, oy + 12 - step, 3, 3, legCol);
  pxRect(ctx, ox + 9, oy + 12 + (step ? -1 : 0), 3, 3, legCol);
  pxRect(ctx, ox + 4, oy + 14 - step, 3, 2, shoeCol);
  pxRect(ctx, ox + 9, oy + 14 + (step ? -1 : 0), 3, 2, shoeCol);

  // Torso / outfit
  pxOutlineRect(ctx, ox + 3, oy + 7, 10, 6, style.shirt || "#2563eb", "#1a1c2c");
  if (style.trim) {
    pxRect(ctx, ox + 6, oy + 8, 4, 4, style.trim);
  }
  // Arms
  pxRect(ctx, ox + 2, oy + 8 + step, 2, 4, style.skin || "#ffd1a9");
  pxRect(ctx, ox + 12, oy + 8 - step, 2, 4, style.skin || "#ffd1a9");

  // Head
  pxOutlineRect(ctx, ox + 3, oy + 1, 10, 7, style.skin || "#ffd1a9", "#1a1c2c");

  // Ears for Pinco / Pooh
  if (style.ears) {
    pxOutlineRect(ctx, ox + 2, oy - 1, 4, 3, style.ears, "#1a1c2c");
    pxOutlineRect(ctx, ox + 10, oy - 1, 4, 3, style.ears, "#1a1c2c");
  }

  // Hair / Hat / Hood
  if (style.hat) {
    pxOutlineRect(ctx, ox + 2, oy - 1, 12, 4, style.hat, "#1a1c2c");
    if (style.hatBrim) pxRect(ctx, ox + 3, oy + 2, 10, 1, style.hatBrim);
  } else if (style.hair) {
    pxRect(ctx, ox + 3, oy + 0, 10, 3, style.hair);
    pxRect(ctx, ox + 2, oy + 1, 2, 4, style.hair);
    pxRect(ctx, ox + 12, oy + 1, 2, 4, style.hair);
    if (style.longHair) {
      pxRect(ctx, ox + 2, oy + 4, 2, 5, style.hair);
      pxRect(ctx, ox + 12, oy + 4, 2, 5, style.hair);
    }
  }

  // Face (if not facing up)
  if (dir !== "up") {
    const ex = dir === "left" ? -1 : dir === "right" ? 1 : 0;
    pxRect(ctx, ox + 5 + ex, oy + 4, 2, 2, style.eye || "#1a1c2c");
    pxRect(ctx, ox + 9 + ex, oy + 4, 2, 2, style.eye || "#1a1c2c");
    if (style.snout) {
      pxRect(ctx, ox + 6 + ex, oy + 5, 4, 2, style.snout);
      pxRect(ctx, ox + 7 + ex, oy + 5, 2, 1, "#1a1c2c");
    }
    if (style.beard) {
      pxRect(ctx, ox + 5 + ex, oy + 6, 6, 2, style.beard);
    }
  }
}

// Map rival IDs to faithful chibi palettes
function getNpcStyle(rival) {
  const id = rival.id;
  if (id === "r_pinco_boss") return { skin: "#f472b6", ears: "#f472b6", snout: "#fff1d6", shirt: "#1e3a8a", trim: "#facc15", pants: "#1e293b", shoes: "#f472b6" };
  if (id === "r_pooh_legend") return { skin: "#facc15", ears: "#facc15", shirt: "#dc2626", trim: "#fde047", pants: "#facc15", shoes: "#dc2626" };
  if (id === "r_asmon_boss") return { skin: "#ffd1a9", hair: "#6b4423", longHair: true, beard: "#5c3a1e", shirt: "#f8fafc", trim: "#cbd5e1", pants: "#334155", shoes: "#1e293b" };
  if (id === "r_kaise_boss") return { skin: "#ffe4cc", hair: "#111827", longHair: true, shirt: "#9ca3af", trim: "#6b7280", pants: "#374151", shoes: "#e5e7eb" };
  if (id === "r_mogu") return { kind: "mogu" };
  if (id === "r_darkk") return { skin: "#4ade80", hat: "#1e1b4b", shirt: "#1e1b4b", trim: "#7c3aed", pants: "#0f172a", shoes: "#0f172a", eye: "#ef4444" };
  if (id === "r_bronny_boss") return { skin: "#8d5524", hair: "#1a1c2c", shirt: "#6d28d9", trim: "#facc15", pants: "#6d28d9", shoes: "#facc15" };
  if (id === "r_poop") return { skin: "#ffd1a9", hair: "#d1d5db", beard: "#9ca3af", shirt: "#f8fafc", trim: "#475569", pants: "#1e293b", shoes: "#1e293b" };
  if (id === "r_hana") return { skin: "#ffe0c2", hair: "#ec4899", longHair: true, shirt: "#f472b6", trim: "#ffffff", pants: "#1e3a8a", shoes: "#ec4899" };
  if (id === "r_kai") return { skin: "#ffd1a9", hat: "#111827", hatBrim: "#facc15", shirt: "#1f2937", trim: "#ef4444", pants: "#374151", shoes: "#ffffff" };
  if (id === "r_saki") return { skin: "#ffe4cc", hair: "#1f2937", longHair: true, shirt: "#ffffff", trim: "#ef4444", pants: "#1e3a8a", shoes: "#78350f" };
  if (id === "r_kenji") return { skin: "#ffd1a9", hat: "#ffffff", shirt: "#1f2937", trim: "#ffffff", pants: "#111827", shoes: "#78350f" };
  if (id === "r_jack") return { skin: "#ffe4cc", hat: "#f8fafc", hatBrim: "#ef4444", shirt: "#4c1d95", trim: "#ef4444", pants: "#1e1b4b", shoes: "#111827" };
  if (id === "r_leo") return { skin: "#e09f6d", hair: "#451a03", shirt: "#e09f6d", trim: "#facc15", pants: "#ef4444", shoes: "#facc15" };
  if (id === "r_elena") return { skin: "#f1c27d", hair: "#991b1b", longHair: true, shirt: "#f97316", trim: "#facc15", pants: "#b91c1c", shoes: "#facc15" };
  if (id === "r_yuki") return { skin: "#fff0e5", hair: "#cbd5e1", shirt: "#38bdf8", trim: "#ffffff", pants: "#0369a1", shoes: "#ffffff" };
  if (id === "r_kuro") return { skin: "#ffd1a9", hair: "#111827", longHair: true, shirt: "#312e81", trim: "#a855f7", pants: "#1e1b4b", shoes: "#111827" };
  if (id === "r_ryuji_boss") return { skin: "#f1c27d", hair: "#1a1c2c", hat: "#facc15", shirt: "#f8fafc", trim: "#dc2626", pants: "#f8fafc", shoes: "#dc2626" };
  if (id === "r_kaido") return { skin: "#e09f6d", hat: "#991b1b", hatBrim: "#facc15", shirt: "#7f1d1d", trim: "#facc15", pants: "#450a0a", shoes: "#111827" };
  if (id === "r_nyx") return { skin: "#ffe4cc", hat: "#facc15", hair: "#581c87", longHair: true, shirt: "#6b21a8", trim: "#facc15", pants: "#3b0764", shoes: "#facc15" };
  if (id === "r_shogun") return { skin: "#f1c27d", hat: "#b91c1c", hatBrim: "#facc15", shirt: "#991b1b", trim: "#facc15", pants: "#450a0a", shoes: "#111827" };
  if (id === "r_dragon") return { skin: "#2dd4bf", hat: "#0f766e", shirt: "#1d4ed8", trim: "#facc15", pants: "#1e3a8a", shoes: "#facc15", eye: "#facc15" };
  if (id === "r_omega") return { skin: "#cbd5e1", hat: "#111827", hatBrim: "#ef4444", shirt: "#1f2937", trim: "#dc2626", pants: "#0f172a", shoes: "#dc2626", eye: "#ef4444" };
  if (id === "r_godx_boss") return { skin: "#ffe4cc", hair: "#facc15", shirt: "#f8fafc", trim: "#2563eb", pants: "#1e3a8a", shoes: "#facc15" };
  return { skin: "#ffd1a9", hair: "#1e293b", shirt: rival.isBoss ? "#eab308" : "#2563eb", trim: "#ffffff", pants: "#1e293b", shoes: "#ef4444" };
}

const PLAYER_STYLE = {
  skin: "#ffe0bd",
  hat: "#ef4444",
  hatBrim: "#ffffff",
  shirt: "#2563eb",
  trim: "#facc15",
  pants: "#1e293b",
  shoes: "#ef4444",
};

const SHOP_NPC_STYLE = {
  skin: "#ffe0bd",
  hat: "#16a34a",
  hatBrim: "#ffffff",
  shirt: "#22c55e",
  trim: "#ffffff",
  pants: "#14532d",
  shoes: "#1e293b",
};

// --- Simple BFS pathfinder on tile grid ---
function findPath(grid, cols, rows, sx, sy, tx, ty) {
  if (sx === tx && sy === ty) return [];
  const inBounds = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows;
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const parent = Array.from({ length: rows }, () => Array(cols).fill(null));
  const q = [[sx, sy]];
  visited[sy][sx] = true;
  const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];

  let best = null;
  let bestDist = 9999;

  while (q.length) {
    const [cx, cy] = q.shift();
    const d = Math.abs(cx - tx) + Math.abs(cy - ty);
    if (d < bestDist) { bestDist = d; best = [cx, cy]; }
    if (cx === tx && cy === ty) break;

    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (!inBounds(nx, ny) || visited[ny][nx]) continue;
      if (grid[ny][nx] === 0 || (nx === tx && ny === ty && grid[ny][nx] === 0)) {
        visited[ny][nx] = true;
        parent[ny][nx] = [cx, cy];
        q.push([nx, ny]);
      }
    }
  }

  const end = visited[ty]?.[tx] ? [tx, ty] : best;
  if (!end) return [];
  const path = [];
  let cur = end;
  while (cur && !(cur[0] === sx && cur[1] === sy)) {
    path.push(cur);
    cur = parent[cur[1]][cur[0]];
  }
  path.reverse();
  return path;
}

// =====================================================================
// MODE A: WALKABLE PIXEL-ART OVERWORLD MAP (15x18 tiles = 240x288 px)
// =====================================================================
const MAP_COLS = 15;
const MAP_ROWS = 20;

// 6 venue building footprints & doors on the 15x18 pixel town island
const MAP_VENUES = [
  { id: "honeyvale", label: "HONEYVALE", bx: 2, by: 2, bw: 4, bh: 3, doorX: 3, doorY: 5, roof: "#ef4444", wall: "#fef3c7", sign: "#38bdf8", badgeColor: "#ef4444" },
  { id: "sawtelle", label: "SAWTELLE",  bx: 9, by: 2, bw: 4, bh: 3, doorX: 10, doorY: 5, roof: "#14b8a6", wall: "#f1f5f9", sign: "#f472b6", badgeColor: "#0d9488" },
  { id: "shinjuku", label: "SHINJUKU",  bx: 5, by: 7, bw: 5, bh: 3, doorX: 7, doorY: 10, roof: "#7c3aed", wall: "#312e81", sign: "#ec4899", badgeColor: "#7c3aed" },
  { id: "coliseum", label: "COLISEUM",  bx: 11, by: 8, bw: 3, bh: 3, doorX: 12, doorY: 11, roof: "#d97706", wall: "#fef3c7", sign: "#facc15", badgeColor: "#d97706" },
  { id: "venice", label: "VENICE",    bx: 1, by: 11, bw: 4, bh: 3, doorX: 3, doorY: 14, roof: "#0284c7", wall: "#ffedd5", sign: "#facc15", badgeColor: "#0284c7" },
  { id: "dome", label: "SC DOME",      bx: 9, by: 13, bw: 5, bh: 3, doorX: 11, doorY: 16, roof: "#2563eb", wall: "#e2e8f0", sign: "#facc15", badgeColor: "#1d4ed8" },
];

export class OverworldMapCanvas {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.venues = opts.venues;
    this.isUnlocked = opts.isUnlocked;
    this.isCleared = opts.isCleared;
    this.onEnterVenue = opts.onEnterVenue;
    this.lang = getLang();

    canvas.width = MAP_COLS * TILE;   // 240
    canvas.height = MAP_ROWS * TILE;  // 288

    // Player starts right in front of Honeyvale Arcade
    this.px = 3 * TILE;
    this.py = 5 * TILE;
    this.tx = 3;
    this.ty = 5;
    this.dir = "down";
    this.path = [];
    this.pendingVenue = null;
    this.tick = 0;
    this.raf = null;

    // Build walkable grid (0 = walkable, 1 = blocked)
    this.grid = Array.from({ length: MAP_ROWS }, (_, r) =>
      Array.from({ length: MAP_COLS }, (_, c) => {
        // Ocean water on bottom-left corner & borders
        if (r >= 16 && c <= 6) return 1;
        if (r >= 17) return 1;
        if (r === 0 || c === 0 || c === MAP_COLS - 1) return 1;
        return 0;
      })
    );
    for (const mv of MAP_VENUES) {
      for (let r = mv.by; r < mv.by + mv.bh; r++) {
        for (let c = mv.bx; c < mv.bx + mv.bw; c++) {
          if (this.grid[r]) this.grid[r][c] = 1;
        }
      }
      this.grid[mv.doorY][mv.doorX] = 0;
    }

    this._onClick = (e) => this.handlePointer(e);
    canvas.addEventListener("pointerdown", this._onClick);
    this.loop();
  }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener("pointerdown", this._onClick);
  }

  moveStep(dx, dy) {
    this.path = [];
    this.pendingVenue = null;
    if (dx < 0) this.dir = "left";
    else if (dx > 0) this.dir = "right";
    else if (dy < 0) this.dir = "up";
    else if (dy > 0) this.dir = "down";

    const nx = this.tx + dx, ny = this.ty + dy;
    // Check if stepping into a venue building directly
    const hitVenue = MAP_VENUES.find(mv =>
      nx >= mv.bx && nx < mv.bx + mv.bw && ny >= mv.by && ny < mv.by + mv.bh
    );
    if (hitVenue) {
      this.tryEnterVenue(hitVenue.id);
      return;
    }
    if (nx >= 0 && ny >= 0 && nx < MAP_COLS && ny < MAP_ROWS && this.grid[ny][nx] === 0) {
      this.path = [[nx, ny]];
    }
  }

  interact() {
    // Check if standing on or adjacent to any venue door
    const near = MAP_VENUES.find(mv =>
      Math.abs(this.tx - mv.doorX) + Math.abs(this.ty - mv.doorY) <= 1
    );
    if (near) this.tryEnterVenue(near.id);
  }

  walkToVenue(venueId) {
    const idx = this.venues.findIndex(v => v.id === venueId);
    if (idx < 0 || !this.isUnlocked(idx)) {
      audio.sfx("block");
      return;
    }
    const mv = MAP_VENUES.find(m => m.id === venueId);
    if (!mv) return;
    audio.sfx("tap");
    this.pendingVenue = venueId;
    if (this.tx === mv.doorX && this.ty === mv.doorY) {
      this.pendingVenue = null;
      this.onEnterVenue(venueId);
      return;
    }
    this.path = findPath(this.grid, MAP_COLS, MAP_ROWS, this.tx, this.ty, mv.doorX, mv.doorY);
    if (!this.path.length) {
      this.pendingVenue = null;
      this.onEnterVenue(venueId);
    }
  }

  tryEnterVenue(venueId) {
    const idx = this.venues.findIndex(v => v.id === venueId);
    if (idx < 0 || !this.isUnlocked(idx)) {
      audio.sfx("block");
      return;
    }
    audio.sfx("tap");
    this.onEnterVenue(venueId);
  }

  handlePointer(e) {
    const rect = this.canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
    const col = Math.floor(cx / TILE);
    const row = Math.floor(cy / TILE);

    // Did player tap any venue building or its badge/door?
    const hit = MAP_VENUES.find(mv =>
      col >= mv.bx - 1 && col <= mv.bx + mv.bw && row >= mv.by - 1 && row <= mv.by + mv.bh
    );
    if (hit) {
      this.walkToVenue(hit.id);
      return;
    }
    // Otherwise walk to tapped tile
    if (row >= 0 && row < MAP_ROWS && col >= 0 && col < MAP_COLS && this.grid[row][col] === 0) {
      this.pendingVenue = null;
      this.path = findPath(this.grid, MAP_COLS, MAP_ROWS, this.tx, this.ty, col, row);
    }
  }

  update() {
    this.tick++;
    if (this.path.length > 0) {
      const [nx, ny] = this.path[0];
      const targetX = nx * TILE;
      const targetY = ny * TILE;
      const speed = 2;
      const dx = targetX - this.px;
      const dy = targetY - this.py;
      if (Math.abs(dx) > Math.abs(dy)) this.dir = dx < 0 ? "left" : "right";
      else if (dy !== 0) this.dir = dy < 0 ? "up" : "down";

      if (Math.abs(dx) <= speed && Math.abs(dy) <= speed) {
        this.px = targetX;
        this.py = targetY;
        this.tx = nx;
        this.ty = ny;
        this.path.shift();
        if (this.path.length === 0 && this.pendingVenue) {
          const vid = this.pendingVenue;
          this.pendingVenue = null;
          this.onEnterVenue(vid);
        }
      } else {
        this.px += Math.sign(dx) * speed;
        this.py += Math.sign(dy) * speed;
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    const wave = Math.floor(this.tick / 20) % 2;

    // 1. Base bright pixel grass
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const x = c * TILE, y = r * TILE;
        const isOcean = (r >= 15 && c <= 7) || (r >= 17);
        const isSand = !isOcean && ((r >= 11 && r <= 15 && c <= 6) || (r === 14 && c === 7));
        if (isOcean) {
          pxRect(ctx, x, y, TILE, TILE, "#0ea5e9");
          pxRect(ctx, x + (wave ? 2 : 6), y + 5, 5, 1, "#bae6fd");
          pxRect(ctx, x + (wave ? 8 : 3), y + 11, 4, 1, "#7dd3fc");
        } else if (isSand) {
          pxRect(ctx, x, y, TILE, TILE, "#fde68a");
          if ((r + c) % 3 === 0) pxRect(ctx, x + 5, y + 6, 2, 1, "#f59e0b");
          if ((r * 3 + c) % 4 === 0) pxRect(ctx, x + 11, y + 12, 2, 1, "#fcd34d");
        } else {
          pxRect(ctx, x, y, TILE, TILE, (r + c) % 2 === 0 ? "#4ade80" : "#3fd473");
          if ((r * 7 + c * 3) % 11 === 0) {
            pxRect(ctx, x + 4, y + 6, 2, 2, "#fef08a");
            pxRect(ctx, x + 6, y + 8, 2, 2, "#f472b6");
          }
        }
      }
    }

    // 2. Paved stone roads connecting all 6 venues
    const roadTiles = [
      // Horizontal main boulevard (row 5 & 6)
      ...Array.from({ length: 11 }, (_, i) => [2 + i, 5]),
      // Vertical central avenue (col 7)
      ...Array.from({ length: 11 }, (_, i) => [7, 5 + i]),
      // Road to Venice Boardwalk (row 14)
      [3, 14], [4, 14], [5, 14], [6, 14],
      // Road to Coliseum (row 11)
      [8, 11], [9, 11], [10, 11], [11, 11], [12, 11],
      // Road to Dome (col 11 down to 16)
      [11, 12], [11, 13], [11, 16], [8, 16], [9, 16], [10, 16],
      [7, 15], [7, 16],
    ];
    for (const [rc, rr] of roadTiles) {
      const x = rc * TILE, y = rr * TILE;
      pxRect(ctx, x, y, TILE, TILE, "#e2e8f0");
      pxRect(ctx, x + 1, y + 1, TILE - 2, TILE - 2, "#f1f5f9");
      pxRect(ctx, x + 3, y + 7, 3, 2, "#cbd5e1");
      pxRect(ctx, x + 10, y + 12, 3, 2, "#cbd5e1");
    }

    // 3. Decorative pixel trees & palms around edges
    const trees = [
      [0, 0], [1, 0], [6, 0], [7, 0], [8, 0], [13, 0], [14, 0],
      [0, 4], [0, 7], [0, 9], [14, 3], [14, 6], [14, 12], [1, 8], [13, 5]
    ];
    for (const [tc, tr] of trees) {
      const x = tc * TILE, y = tr * TILE;
      pxRect(ctx, x + 6, y + 10, 4, 5, "#78350f");
      pxOutlineRect(ctx, x + 2, y + 2, 12, 9, "#16a34a", "#14532d");
      pxRect(ctx, x + 4, y + 4, 4, 3, "#4ade80");
    }
    // Palm trees on Venice sand
    for (const [pc, pr] of [[0, 12], [5, 12], [6, 13]]) {
      const x = pc * TILE, y = pr * TILE;
      pxRect(ctx, x + 7, y + 7, 3, 8, "#92400e");
      pxRect(ctx, x + 2, y + 4, 12, 3, "#22c55e");
      pxRect(ctx, x + 4, y + 2, 8, 3, "#4ade80");
    }

    // 4. Draw all 6 Hand-Crafted Pixel-Art Venue Buildings
    const blink = Math.floor(this.tick / 18) % 2 === 0;
    for (let idx = 0; idx < this.venues.length; idx++) {
      const v = this.venues[idx];
      const mv = MAP_VENUES.find(m => m.id === v.id);
      if (!mv) continue;
      const unlocked = this.isUnlocked(idx);
      const cleared = this.isCleared(v.id);
      const bx = mv.bx * TILE, by = mv.by * TILE, bw = mv.bw * TILE, bh = mv.bh * TILE;

      // Building shadow
      ctx.fillStyle = "rgba(15,23,42,0.28)";
      ctx.fillRect(bx + 3, by + bh - 2, bw, 5);

      // Wall body
      pxOutlineRect(ctx, bx, by + 12, bw, bh - 12, mv.wall, "#1a1c2c");
      // Sloped/tiered pixel roof
      pxOutlineRect(ctx, bx - 2, by + 2, bw + 4, 14, mv.roof, "#1a1c2c");
      pxRect(ctx, bx, by + 4, bw, 3, "rgba(255,255,255,0.28)");

      // Glowing pixel neon sign on roof
      pxOutlineRect(ctx, bx + 6, by + 6, bw - 12, 7, blink && unlocked ? mv.sign : "#1e293b", "#1a1c2c");
      pxRect(ctx, bx + 9, by + 9, bw - 18, 2, unlocked ? "#ffffff" : "#64748b");

      // Windows & Door
      const dx = mv.doorX * TILE;
      pxOutlineRect(ctx, dx + 2, by + bh - 14, 12, 14, unlocked ? "#0f172a" : "#475569", "#1a1c2c");
      if (unlocked) pxRect(ctx, dx + 4, by + bh - 12, 8, 10, blink ? "#38bdf8" : "#0284c7");

      // Side windows
      if (bw >= 64) {
        pxOutlineRect(ctx, bx + 4, by + 20, 10, 8, "#bae6fd", "#1a1c2c");
        pxOutlineRect(ctx, bx + bw - 14, by + 20, 10, 8, "#bae6fd", "#1a1c2c");
      }

      // Status badge floating above roof (1..6, Star, or Lock)
      const bobY = unlocked && !cleared ? (blink ? -2 : 0) : 0;
      const badgeX = bx + Math.floor(bw / 2) - 7;
      const badgeY = by - 10 + bobY;
      pxOutlineRect(ctx, badgeX, badgeY, 14, 12, cleared ? "#facc15" : unlocked ? mv.badgeColor : "#475569", "#1a1c2c");
      ctx.fillStyle = cleared ? "#1a1c2c" : "#ffffff";
      ctx.font = "bold 8px monospace";
      ctx.textAlign = "center";
      ctx.fillText(cleared ? "★" : unlocked ? String(idx + 1) : "×", badgeX + 7, badgeY + 9);

      // Compact pixel label plate below building
      const shortName = this.lang === "ja"
        ? v.nameJa.slice(0, 7)
        : mv.label || v.name.split(" ")[0].toUpperCase();
      ctx.font = "bold 7px monospace";
      const tw = ctx.measureText(shortName).width + 8;
      const lx = Math.max(2, Math.min(this.canvas.width - tw - 2, bx + bw / 2 - tw / 2));
      const ly = by + bh + 1;
      pxOutlineRect(ctx, lx, ly, tw, 10, unlocked ? "#1a1c2c" : "#475569", "#ffffff");
      ctx.fillStyle = cleared ? "#fde047" : "#ffffff";
      ctx.fillText(shortName, lx + tw / 2, ly + 8);
    }

    // 5. Draw Chibi Player Sprite
    const walkFrame = this.path.length > 0 ? Math.floor(this.tick / 6) % 2 : 0;
    drawChibi(ctx, this.px, this.py - 2, PLAYER_STYLE, this.dir, walkFrame, 0);
  }

  loop() {
    this.update();
    this.draw();
    this.raf = requestAnimationFrame(() => this.loop());
  }
}

// =====================================================================
// MODE B: 6 WALKABLE PIXEL-ART VENUE INTERIORS (15x17 tiles = 240x272)
// =====================================================================
const ROOM_COLS = 15;
const ROOM_ROWS = 17;

const ROOM_THEMES = {
  honeyvale: {
    floorA: "#fef3c7", floorB: "#fde68a", wallTop: "#b91c1c", wallBody: "#fff7ed", trim: "#ef4444",
    carpet: "#2563eb", carpetTrim: "#facc15", propKind: "arcade",
  },
  sawtelle: {
    floorA: "#f0fdfa", floorB: "#ccfbf1", wallTop: "#0f766e", wallBody: "#e2e8f0", trim: "#14b8a6",
    carpet: "#ec4899", carpetTrim: "#fde047", propKind: "mall",
  },
  venice: {
    floorA: "#fdba74", floorB: "#fb923c", wallTop: "#0284c7", wallBody: "#e0f2fe", trim: "#38bdf8",
    carpet: "#0ea5e9", carpetTrim: "#fef08a", propKind: "beach",
  },
  shinjuku: {
    floorA: "#1e293b", floorB: "#273549", wallTop: "#4c1d95", wallBody: "#1e1b4b", trim: "#ec4899",
    carpet: "#7c3aed", carpetTrim: "#38bdf8", propKind: "shinjuku",
  },
  coliseum: {
    floorA: "#f8fafc", floorB: "#e2e8f0", wallTop: "#92400e", wallBody: "#fef3c7", trim: "#d97706",
    carpet: "#b91c1c", carpetTrim: "#facc15", propKind: "coliseum",
  },
  dome: {
    floorA: "#e2e8f0", floorB: "#cbd5e1", wallTop: "#1e3a8a", wallBody: "#172554", trim: "#facc15",
    carpet: "#dc2626", carpetTrim: "#facc15", propKind: "dome",
  },
};

export class VenueRoomCanvas {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.venue = opts.venue;
    this.save = opts.save;
    this.onTalkRival = opts.onTalkRival;
    this.onOpenShop = opts.onOpenShop;
    this.onOpenTrader = opts.onOpenTrader;
    this.onExit = opts.onExit;
    this.theme = ROOM_THEMES[this.venue.id] || ROOM_THEMES.honeyvale;

    canvas.width = ROOM_COLS * TILE;  // 240
    canvas.height = ROOM_ROWS * TILE; // 272

    // Player spawns just inside the south doorway
    this.tx = 7;
    this.ty = 14;
    this.px = this.tx * TILE;
    this.py = this.ty * TILE;
    this.dir = "up";
    this.path = [];
    this.pendingAction = null;
    this.tick = 0;
    this.raf = null;

    // Place the 4 venue rivals at iconic walkable spots
    const slots = [
      { tx: 3, ty: 10, dir: "right" },
      { tx: 11, ty: 10, dir: "left" },
      { tx: 4, ty: 6, dir: "down" },
      { tx: 7, ty: 4, dir: "down" }, // Venue Master on the center stage!
    ];
    this.npcs = this.venue.rivals.map((r, i) => ({
      rival: r,
      tx: slots[i].tx,
      ty: slots[i].ty,
      dir: slots[i].dir,
      style: getNpcStyle(r),
    }));

    // Build solid collision grid (0 = walkable, 1 = blocked)
    this.grid = Array.from({ length: ROOM_ROWS }, (_, r) =>
      Array.from({ length: ROOM_COLS }, (_, c) => {
        if (r < 3 || r >= ROOM_ROWS - 1 || c === 0 || c === ROOM_COLS - 1) return 1;
        // Side props / cabinets on cols 1 and 13
        if ((c === 1 || c === 13) && (r === 4 || r === 5 || r === 7 || r === 8 || r === 11 || r === 12)) return 1;
        // Shop counter top-left (cols 1-3, row 3) & Trader machine top-right (cols 11-13, row 3)
        if (r === 3 && (c <= 3 || c >= 11)) return 1;
        return 0;
      })
    );
    // Exit mat at bottom center
    this.grid[15][7] = 0;
    // Block NPC tiles
    for (const n of this.npcs) this.grid[n.ty][n.tx] = 1;

    this._onClick = (e) => this.handlePointer(e);
    canvas.addEventListener("pointerdown", this._onClick);
    this.loop();
  }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener("pointerdown", this._onClick);
  }

  moveStep(dx, dy) {
    this.path = [];
    this.pendingAction = null;
    if (dx < 0) this.dir = "left";
    else if (dx > 0) this.dir = "right";
    else if (dy < 0) this.dir = "up";
    else if (dy > 0) this.dir = "down";

    const nx = this.tx + dx, ny = this.ty + dy;
    // Check exit doorway
    if (ny >= 15 && nx >= 6 && nx <= 8) {
      audio.sfx("tap");
      this.onExit();
      return;
    }
    // Check bumping into NPC -> talk!
    const npc = this.npcs.find(n => n.tx === nx && n.ty === ny);
    if (npc) {
      this.triggerNpc(npc);
      return;
    }
    // Check Shop / Trader counters
    if (ny === 3 && nx <= 3) { audio.sfx("tap"); this.onOpenShop(); return; }
    if (ny === 3 && nx >= 11) { audio.sfx("tap"); this.onOpenTrader(); return; }

    if (nx >= 0 && ny >= 0 && nx < ROOM_COLS && ny < ROOM_ROWS && this.grid[ny][nx] === 0) {
      this.path = [[nx, ny]];
    }
  }

  interact() {
    const offsets = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const [dx, dy] = offsets[this.dir] || [0, -1];
    const fx = this.tx + dx, fy = this.ty + dy;
    const npc = this.npcs.find(n => Math.abs(n.tx - this.tx) + Math.abs(n.ty - this.ty) === 1 && (n.tx === fx && n.ty === fy))
             || this.npcs.find(n => Math.abs(n.tx - this.tx) + Math.abs(n.ty - this.ty) === 1);
    if (npc) {
      this.triggerNpc(npc);
      return;
    }
    if (this.ty <= 4 && this.tx <= 3) { audio.sfx("tap"); this.onOpenShop(); return; }
    if (this.ty <= 4 && this.tx >= 11) { audio.sfx("tap"); this.onOpenTrader(); return; }
    if (this.ty >= 14 && this.tx >= 6 && this.tx <= 8) { audio.sfx("tap"); this.onExit(); }
  }

  triggerNpc(npc) {
    // Turn NPC to face player
    if (this.tx < npc.tx) npc.dir = "left";
    else if (this.tx > npc.tx) npc.dir = "right";
    else if (this.ty < npc.ty) npc.dir = "up";
    else npc.dir = "down";
    audio.sfx("tap");
    this.onTalkRival(npc.rival);
  }

  walkToAdjacentAndAct(targetX, targetY, action) {
    const adj = [[0, 1], [0, -1], [-1, 0], [1, 0]]
      .map(([dx, dy]) => [targetX + dx, targetY + dy])
      .filter(([x, y]) => x >= 0 && y >= 0 && x < ROOM_COLS && y < ROOM_ROWS && this.grid[y][x] === 0);
    if (!adj.length) { action(); return; }
    adj.sort((a, b) => (Math.abs(a[0] - this.tx) + Math.abs(a[1] - this.ty)) - (Math.abs(b[0] - this.tx) + Math.abs(b[1] - this.ty)));
    const [gx, gy] = adj[0];
    if (this.tx === gx && this.ty === gy) {
      action();
      return;
    }
    this.pendingAction = action;
    this.path = findPath(this.grid, ROOM_COLS, ROOM_ROWS, this.tx, this.ty, gx, gy);
    if (!this.path.length) {
      this.pendingAction = null;
      action();
    }
  }

  handlePointer(e) {
    const rect = this.canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
    const col = Math.floor(cx / TILE);
    const row = Math.floor(cy / TILE);

    // Did player tap an NPC?
    const npc = this.npcs.find(n => Math.abs(n.tx - col) <= 0 && (n.ty === row || n.ty - 1 === row));
    if (npc) {
      this.walkToAdjacentAndAct(npc.tx, npc.ty, () => this.triggerNpc(npc));
      return;
    }
    // Shop counter (top-left)?
    if (row <= 3 && col <= 3) {
      this.walkToAdjacentAndAct(2, 3, () => { audio.sfx("tap"); this.onOpenShop(); });
      return;
    }
    // Trader machine (top-right)?
    if (row <= 3 && col >= 11) {
      this.walkToAdjacentAndAct(12, 3, () => { audio.sfx("tap"); this.onOpenTrader(); });
      return;
    }
    // Exit mat (bottom-center)?
    if (row >= 15 && col >= 6 && col <= 8) {
      this.pendingAction = () => { audio.sfx("tap"); this.onExit(); };
      this.path = findPath(this.grid, ROOM_COLS, ROOM_ROWS, this.tx, this.ty, 7, 15);
      if (!this.path.length) { this.pendingAction = null; this.onExit(); }
      return;
    }
    // Open floor tile
    if (row >= 0 && row < ROOM_ROWS && col >= 0 && col < ROOM_COLS && this.grid[row][col] === 0) {
      this.pendingAction = null;
      this.path = findPath(this.grid, ROOM_COLS, ROOM_ROWS, this.tx, this.ty, col, row);
    }
  }

  update() {
    this.tick++;
    if (this.path.length > 0) {
      const [nx, ny] = this.path[0];
      const targetX = nx * TILE;
      const targetY = ny * TILE;
      const speed = 2;
      const dx = targetX - this.px;
      const dy = targetY - this.py;
      if (Math.abs(dx) > Math.abs(dy)) this.dir = dx < 0 ? "left" : "right";
      else if (dy !== 0) this.dir = dy < 0 ? "up" : "down";

      if (Math.abs(dx) <= speed && Math.abs(dy) <= speed) {
        this.px = targetX;
        this.py = targetY;
        this.tx = nx;
        this.ty = ny;
        this.path.shift();
        if (this.path.length === 0 && this.pendingAction) {
          const fn = this.pendingAction;
          this.pendingAction = null;
          fn();
        }
      } else {
        this.px += Math.sign(dx) * speed;
        this.py += Math.sign(dy) * speed;
      }
    }
  }

  drawProp(ctx, col, row, blink) {
    const x = col * TILE, y = row * TILE;
    const k = this.theme.propKind;
    if (k === "arcade" || k === "shinjuku") {
      // Animated glowing CRT Arcade Cabinet!
      pxOutlineRect(ctx, x + 1, y - 4, 14, 19, k === "shinjuku" ? "#312e81" : "#2563eb", "#1a1c2c");
      pxRect(ctx, x + 3, y - 2, 10, 3, blink ? "#facc15" : "#f472b6"); // marquee
      pxOutlineRect(ctx, x + 3, y + 2, 10, 7, "#0f172a", "#1a1c2c");
      pxRect(ctx, x + 4, y + 3, 8, 5, blink ? "#38bdf8" : "#22c55e"); // glowing CRT screen
      pxRect(ctx, x + 5, y + 10, 6, 2, "#ef4444"); // joystick deck
    } else if (k === "beach") {
      // Colorful striped beach umbrella / palm prop
      pxRect(ctx, x + 7, y + 6, 2, 9, "#92400e");
      pxOutlineRect(ctx, x + 1, y - 2, 14, 9, "#ef4444", "#1a1c2c");
      pxRect(ctx, x + 4, y - 1, 3, 7, "#ffffff");
      pxRect(ctx, x + 10, y - 1, 3, 7, "#ffffff");
    } else if (k === "coliseum" || k === "dome") {
      // Gleaming marble pillar / golden trophy pedestal
      pxOutlineRect(ctx, x + 2, y - 2, 12, 16, "#f8fafc", "#1a1c2c");
      pxRect(ctx, x + 4, y, 8, 12, "#e2e8f0");
      pxOutlineRect(ctx, x + 4, y - 6, 8, 6, "#facc15", "#1a1c2c");
    } else {
      // Mall kiosk / neon display pillar
      pxOutlineRect(ctx, x + 2, y - 2, 12, 16, "#0d9488", "#1a1c2c");
      pxRect(ctx, x + 4, y + 1, 8, 7, blink ? "#f472b6" : "#5eead4");
      pxRect(ctx, x + 4, y + 10, 8, 2, "#ffffff");
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    const th = this.theme;
    const blink = Math.floor(this.tick / 20) % 2 === 0;

    // 1. Checkered / themed pixel floor
    for (let r = 3; r < ROOM_ROWS - 1; r++) {
      for (let c = 1; c < ROOM_COLS - 1; c++) {
        pxRect(ctx, c * TILE, r * TILE, TILE, TILE, (r + c) % 2 === 0 ? th.floorA : th.floorB);
      }
    }

    // Center red/blue champion carpet leading to Venue Master
    pxOutlineRect(ctx, 5 * TILE, 4 * TILE, 5 * TILE, 10 * TILE, th.carpet, th.carpetTrim);
    pxRect(ctx, 5 * TILE + 3, 4 * TILE + 3, 5 * TILE - 6, 10 * TILE - 6, th.carpet);
    // Boss stage dais
    pxOutlineRect(ctx, 5 * TILE - 4, 3 * TILE + 8, 5 * TILE + 8, 2 * TILE + 4, th.carpetTrim, "#1a1c2c");
    pxRect(ctx, 5 * TILE - 2, 3 * TILE + 10, 5 * TILE + 4, 2 * TILE, th.carpet);

    // 2. Back wall & side walls
    pxRect(ctx, 0, 0, ROOM_COLS * TILE, 3 * TILE, th.wallBody);
    pxRect(ctx, 0, 0, ROOM_COLS * TILE, 14, th.wallTop);
    pxRect(ctx, 0, 3 * TILE - 3, ROOM_COLS * TILE, 3, th.trim);
    // Left, right, bottom border walls
    pxRect(ctx, 0, 0, TILE, ROOM_ROWS * TILE, th.wallTop);
    pxRect(ctx, (ROOM_COLS - 1) * TILE, 0, TILE, ROOM_ROWS * TILE, th.wallTop);
    pxRect(ctx, 0, (ROOM_ROWS - 1) * TILE, ROOM_COLS * TILE, TILE, th.wallTop);

    // Special back-wall centerpiece: glowing arcade marquee / Jumbotron!
    pxOutlineRect(ctx, 5 * TILE, 8, 5 * TILE, 26, "#0f172a", th.carpetTrim);
    pxRect(ctx, 5 * TILE + 3, 11, 5 * TILE - 6, 20, blink ? "#1e3a8a" : "#312e81");
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillText("CARD CLASH", 7.5 * TILE, 24);

    // 3. Physical SHOP Counter (top-left) & CARD TRADER Machine (top-right)
    // Shop counter
    drawChibi(ctx, 2 * TILE, 2 * TILE - 2, SHOP_NPC_STYLE, "down", 0, 0);
    pxOutlineRect(ctx, 1 * TILE, 3 * TILE, 3 * TILE, TILE, "#92400e", "#1a1c2c");
    pxRect(ctx, 1 * TILE + 2, 3 * TILE + 2, 3 * TILE - 4, 4, "#f59e0b");
    pxOutlineRect(ctx, 1 * TILE + 6, 12, 36, 11, "#16a34a", "#ffffff");
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 7px monospace";
    ctx.fillText("SHOP", 1 * TILE + 24, 20);

    // Trader machine
    pxOutlineRect(ctx, 11 * TILE, 2 * TILE, 3 * TILE, 2 * TILE, "#0284c7", "#1a1c2c");
    pxRect(ctx, 11 * TILE + 4, 2 * TILE + 4, 3 * TILE - 8, 12, blink ? "#38bdf8" : "#0ea5e9");
    pxOutlineRect(ctx, 11 * TILE + 4, 12, 40, 11, "#0284c7", "#ffffff");
    ctx.fillStyle = "#ffffff";
    ctx.fillText("TRADER", 11 * TILE + 24, 20);

    // Exit door mat (bottom center)
    pxOutlineRect(ctx, 6 * TILE, 15 * TILE + 4, 3 * TILE, 16, "#ef4444", "#ffffff");
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 7px monospace";
    ctx.fillText("EXIT ▼", 7.5 * TILE, 16 * TILE - 1);

    // 4. Side Props (Arcade cabinets / umbrellas / marble pillars)
    for (const r of [4, 7, 11]) {
      this.drawProp(ctx, 1, r, blink);
      this.drawProp(ctx, 13, r, !blink);
    }

    // 5. Depth-sorted Entities (NPCs + Player)
    const entities = [
      ...this.npcs.map(n => ({ y: n.ty * TILE, kind: "npc", n })),
      { y: this.py, kind: "player" },
    ].sort((a, b) => a.y - b.y);

    const idleBob = Math.floor(this.tick / 28) % 2;
    const walkFrame = this.path.length > 0 ? Math.floor(this.tick / 6) % 2 : 0;

    for (const ent of entities) {
      if (ent.kind === "player") {
        drawChibi(ctx, this.px, this.py - 2, PLAYER_STYLE, this.dir, walkFrame, 0);
      } else {
        const n = ent.n;
        const wins = this.save.defeated[n.rival.id] || 0;
        drawChibi(ctx, n.tx * TILE, n.ty * TILE - 2, n.style, n.dir, 0, idleBob ? -1 : 0);

        // Floating indicator bubble above NPC (! for Rival, ★ for Boss, ✓ if defeated)
        const bx = n.tx * TILE + 3;
        const by = n.ty * TILE - 15 + (idleBob ? -1 : 0);
        const bg = n.rival.isBoss ? "#facc15" : wins > 0 ? "#22c55e" : "#ef4444";
        pxOutlineRect(ctx, bx, by, 10, 10, bg, "#1a1c2c");
        ctx.fillStyle = n.rival.isBoss ? "#1a1c2c" : "#ffffff";
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        ctx.fillText(n.rival.isBoss ? "★" : wins > 0 ? "✓" : "!", bx + 5, by + 8);
      }
    }
  }

  loop() {
    this.update();
    this.draw();
    this.raf = requestAnimationFrame(() => this.loop());
  }
}

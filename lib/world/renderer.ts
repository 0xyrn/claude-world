import { Graphics, Container, Text, TextStyle } from 'pixi.js';
import { POI, SmolCharacter, SKILLS } from '@/types/world';

const TILE = 32;

// ─── Fantasy Floating Islands Palette ─────────────────
const PALETTE = {
  // Sky gradient
  skyTop:        0x1A1A4E,
  skyMid:        0x7B2D8E,
  skyLow:        0xFF6B35,
  skyBottom:     0xFFB347,

  // Island surface
  grassLight:    0x2ECC71,
  grassMid:      0x27AE60,
  grassDark:     0x1E8449,
  earthTop:      0x8B7355,
  earthMid:      0x6B5335,
  earthBottom:   0x4A3520,

  // Crystal/glow
  crystalBlue:   0x00D4FF,
  crystalTeal:   0x00E5FF,
  glowGold:      0xFFD700,
  glowSoft:      0xFFF8DC,

  // Water/waterfall
  waterBright:   0x00E5FF,
  waterMid:      0x00B8D4,
  waterMist:     0xE0F7FA,

  // Building materials
  stoneLight:    0xB0BEC5,
  stoneMid:      0x78909C,
  stoneDark:     0x546E7A,
  crystalWhite:  0xE8EAF6,
  ancientPurple: 0x9C27B0,
  magicTeal:     0x00897B,

  // Cloud
  cloudWhite:    0xFFFFFF,
  cloudPink:     0xFFCDD2,
  cloudLavender: 0xD1C4E9,

  // Lines
  outline:       0x2C3E50,
  shadow:        0x000000,
};

// ─── Island Definitions ──────────────────────────────
interface IslandDef {
  id: number;
  x: number; y: number;         // pixel, top-left
  width: number; height: number; // pixel
  undersideDepth: number;
  shape: 'oval' | 'angular' | 'jagged' | 'rounded';
}

const ISLANDS: IslandDef[] = [
  { id: 1, x: 22 * TILE - 4 * TILE, y: 14 * TILE - 2.5 * TILE, width: 8 * TILE, height: 5 * TILE, undersideDepth: 60, shape: 'oval' },
  { id: 2, x: 5 * TILE - 5 * TILE, y: 12 * TILE - 4 * TILE, width: 10 * TILE, height: 8 * TILE, undersideDepth: 80, shape: 'angular' },
  { id: 3, x: 9 * TILE - 3.5 * TILE, y: 4 * TILE - 2.5 * TILE, width: 7 * TILE, height: 5 * TILE, undersideDepth: 55, shape: 'rounded' },
  { id: 4, x: 18 * TILE - 5 * TILE, y: 3 * TILE - 2.5 * TILE, width: 10 * TILE, height: 5 * TILE, undersideDepth: 65, shape: 'angular' },
  { id: 5, x: 33 * TILE - 4 * TILE, y: 8 * TILE - 3.5 * TILE, width: 8 * TILE, height: 7 * TILE, undersideDepth: 90, shape: 'jagged' },
  { id: 6, x: 30 * TILE - 5 * TILE, y: 18 * TILE - 3.5 * TILE, width: 10 * TILE, height: 7 * TILE, undersideDepth: 75, shape: 'oval' },
  { id: 7, x: 16 * TILE - 5 * TILE, y: 19 * TILE - 3 * TILE, width: 10 * TILE, height: 6 * TILE, undersideDepth: 70, shape: 'rounded' },
];

// ─── Bridge Definitions ──────────────────────────────
interface BridgeDef {
  from: number; to: number;
  fromX: number; fromY: number;
  toX: number; toY: number;
  isRainbow?: boolean;
}

const BRIDGES: BridgeDef[] = [
  { from: 2, to: 3, fromX: 5 * TILE, fromY: 10 * TILE, toX: 7 * TILE, toY: 6 * TILE },
  { from: 3, to: 4, fromX: 12 * TILE, fromY: 5 * TILE, toX: 15 * TILE, toY: 4 * TILE },
  { from: 4, to: 5, fromX: 25 * TILE, fromY: 4 * TILE, toX: 31 * TILE, toY: 8 * TILE },
  { from: 1, to: 2, fromX: 19 * TILE, fromY: 14 * TILE, toX: 12 * TILE, toY: 14 * TILE },
  { from: 1, to: 7, fromX: 22 * TILE, fromY: 16 * TILE, toX: 20 * TILE, toY: 18 * TILE, isRainbow: true },
  { from: 1, to: 6, fromX: 25 * TILE, fromY: 15 * TILE, toX: 28 * TILE, toY: 18 * TILE },
  { from: 7, to: 6, fromX: 23 * TILE, fromY: 21 * TILE, toX: 27 * TILE, toY: 21 * TILE },
];

// ─── Islands Layer ───────────────────────────────────
export function createIslandsLayer(): Container {
  const container = new Container();

  for (const island of ISLANDS) {
    const g = new Graphics();
    const cx = island.width / 2;
    const cy = island.height / 2;

    // 1. Glow edge (behind everything)
    drawIslandShape(g, island, cx, cy, 4, {
      fill: { color: PALETTE.crystalBlue, alpha: 0.08 },
      stroke: { width: 1.5, color: PALETTE.crystalBlue, alpha: 0.15 },
    });

    // 2. Rocky underside
    drawUnderside(g, island, cx);

    // 3. Grass top surface
    drawIslandShape(g, island, cx, cy, 0, {
      fill: { color: PALETTE.grassMid },
      stroke: { width: 2.5, color: PALETTE.outline },
    });

    // Grass highlight
    drawIslandShape(g, island, cx, cy - 3, -8, {
      fill: { color: PALETTE.grassLight, alpha: 0.5 },
    });

    // Grass detail dots
    const seed = island.id * 31;
    for (let i = 0; i < 12; i++) {
      const dx = ((seed + i * 17) % (island.width - 20)) + 10;
      const dy = ((seed + i * 23) % (island.height - 16)) + 8;
      g.circle(dx, dy, 1.5);
      g.fill(PALETTE.grassDark);
    }

    g.x = island.x;
    g.y = island.y;
    container.addChild(g);
  }

  return container;
}

function drawIslandShape(
  g: Graphics, island: IslandDef,
  cx: number, cy: number, expand: number,
  style: { fill?: any; stroke?: any }
) {
  const hw = island.width / 2 + expand;
  const hh = island.height / 2 + expand;

  switch (island.shape) {
    case 'oval':
      g.ellipse(cx, cy, hw, hh);
      break;
    case 'rounded':
      g.roundRect(cx - hw, cy - hh, hw * 2, hh * 2, Math.min(hw, hh) * 0.6);
      break;
    case 'angular': {
      // Irregular polygon
      const pts = [
        cx - hw * 0.9, cy - hh * 0.4,
        cx - hw * 0.5, cy - hh,
        cx + hw * 0.3, cy - hh * 0.9,
        cx + hw * 0.9, cy - hh * 0.3,
        cx + hw, cy + hh * 0.2,
        cx + hw * 0.6, cy + hh,
        cx - hw * 0.2, cy + hh * 0.9,
        cx - hw, cy + hh * 0.3,
      ];
      g.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) {
        g.lineTo(pts[i], pts[i + 1]);
      }
      g.closePath();
      break;
    }
    case 'jagged': {
      // Spiky cliff shape
      const pts = [
        cx - hw, cy,
        cx - hw * 0.7, cy - hh * 0.8,
        cx - hw * 0.2, cy - hh,
        cx + hw * 0.3, cy - hh * 0.7,
        cx + hw * 0.8, cy - hh * 0.9,
        cx + hw, cy - hh * 0.2,
        cx + hw * 0.9, cy + hh * 0.5,
        cx + hw * 0.4, cy + hh,
        cx - hw * 0.3, cy + hh * 0.8,
        cx - hw * 0.8, cy + hh * 0.4,
      ];
      g.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) {
        g.lineTo(pts[i], pts[i + 1]);
      }
      g.closePath();
      break;
    }
  }

  if (style.fill) g.fill(style.fill);
  if (style.stroke) g.stroke(style.stroke);
}

function drawUnderside(g: Graphics, island: IslandDef, cx: number) {
  const w = island.width;
  const h = island.height;
  const depth = island.undersideDepth;

  // Main rock body hanging below
  g.moveTo(8, h * 0.6);
  g.lineTo(0, h * 0.8);
  g.lineTo(w * 0.15, h + depth * 0.7);
  g.lineTo(w * 0.3, h + depth);
  g.lineTo(cx, h + depth * 0.85);
  g.lineTo(w * 0.7, h + depth);
  g.lineTo(w * 0.85, h + depth * 0.6);
  g.lineTo(w, h * 0.75);
  g.lineTo(w - 8, h * 0.55);
  g.closePath();
  g.fill(PALETTE.earthBottom);

  // Lighter rock layer
  g.moveTo(w * 0.1, h * 0.7);
  g.lineTo(w * 0.2, h + depth * 0.5);
  g.lineTo(w * 0.4, h + depth * 0.7);
  g.lineTo(cx, h + depth * 0.6);
  g.lineTo(w * 0.7, h + depth * 0.65);
  g.lineTo(w * 0.85, h + depth * 0.4);
  g.lineTo(w * 0.9, h * 0.65);
  g.closePath();
  g.fill(PALETTE.earthMid);

  // Rock layer lines
  for (let i = 1; i <= 3; i++) {
    const ly = h * 0.8 + (depth * i * 0.2);
    const lx1 = w * (0.1 + i * 0.05);
    const lx2 = w * (0.9 - i * 0.05);
    g.moveTo(lx1, ly);
    g.lineTo(lx2, ly);
    g.stroke({ width: 1, color: PALETTE.earthTop, alpha: 0.3 });
  }

  // Outline
  g.moveTo(8, h * 0.6);
  g.lineTo(0, h * 0.8);
  g.lineTo(w * 0.15, h + depth * 0.7);
  g.lineTo(w * 0.3, h + depth);
  g.lineTo(cx, h + depth * 0.85);
  g.lineTo(w * 0.7, h + depth);
  g.lineTo(w * 0.85, h + depth * 0.6);
  g.lineTo(w, h * 0.75);
  g.lineTo(w - 8, h * 0.55);
  g.stroke({ width: 2, color: PALETTE.outline });
}

// ─── Crystal Bridges Layer ───────────────────────────
export function createBridgesLayer(): Container {
  const container = new Container();

  for (const bridge of BRIDGES) {
    const g = new Graphics();

    const fx = bridge.fromX;
    const fy = bridge.fromY;
    const tx = bridge.toX;
    const ty = bridge.toY;
    const midX = (fx + tx) / 2;
    const midY = (fy + ty) / 2 + 8; // slight sag

    if (bridge.isRainbow) {
      // Rainbow REKT Bridge
      const rainbowColors = [0xFF0000, 0xFF7F00, 0xFFFF00, 0x00FF00, 0x0000FF, 0x8B00FF];
      for (let i = 0; i < rainbowColors.length; i++) {
        const offset = (i - rainbowColors.length / 2) * 1.5;
        g.moveTo(fx, fy + offset);
        g.quadraticCurveTo(midX, midY + offset, tx, ty + offset);
        g.stroke({ width: 2, color: rainbowColors[i], alpha: 0.5 });
      }
      // White glow center
      g.moveTo(fx, fy);
      g.quadraticCurveTo(midX, midY, tx, ty);
      g.stroke({ width: 1.5, color: 0xFFFFFF, alpha: 0.4 });
    } else {
      // Crystal bridge body
      g.moveTo(fx, fy - 3);
      g.quadraticCurveTo(midX, midY - 3, tx, ty - 3);
      g.lineTo(tx, ty + 3);
      g.quadraticCurveTo(midX, midY + 3, fx, fy + 3);
      g.closePath();
      g.fill({ color: PALETTE.crystalBlue, alpha: 0.35 });
      g.stroke({ width: 2, color: PALETTE.crystalBlue, alpha: 0.6 });

      // White glow center line
      g.moveTo(fx, fy);
      g.quadraticCurveTo(midX, midY, tx, ty);
      g.stroke({ width: 1, color: 0xFFFFFF, alpha: 0.3 });

      // Crystal pillars along bridge
      const steps = 4;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const t2 = t * t;
        const pct = 2 * t * (1 - t);
        const px = (1 - t) * (1 - t) * fx + pct * midX + t2 * tx;
        const py = (1 - t) * (1 - t) * fy + pct * midY + t2 * ty;

        // Diamond pillar
        g.moveTo(px, py - 6);
        g.lineTo(px + 3, py);
        g.lineTo(px, py + 3);
        g.lineTo(px - 3, py);
        g.closePath();
        g.fill({ color: PALETTE.crystalBlue, alpha: 0.5 });
        g.stroke({ width: 1, color: PALETTE.outline, alpha: 0.4 });
      }
    }

    container.addChild(g);
  }

  return container;
}

// ─── Waterfall Layer (for Whale Lake island) ─────────
export function createWaterfallLayer(): Container {
  const container = new Container();
  const g = new Graphics();

  // Whale Lake island (#6) position
  const island = ISLANDS.find(i => i.id === 6)!;
  const ix = island.x;
  const iy = island.y;

  // Left waterfall
  g.rect(ix + island.width * 0.2, iy + island.height - 4, 8, 40);
  g.fill({ color: PALETTE.waterBright, alpha: 0.6 });
  g.rect(ix + island.width * 0.2 + 2, iy + island.height - 4, 4, 40);
  g.fill({ color: 0xFFFFFF, alpha: 0.3 });

  // Right waterfall
  g.rect(ix + island.width * 0.7, iy + island.height - 4, 8, 40);
  g.fill({ color: PALETTE.waterBright, alpha: 0.6 });
  g.rect(ix + island.width * 0.7 + 2, iy + island.height - 4, 4, 40);
  g.fill({ color: 0xFFFFFF, alpha: 0.3 });

  // Mist at bottom
  g.ellipse(ix + island.width * 0.2 + 4, iy + island.height + 38, 12, 5);
  g.fill({ color: PALETTE.waterMist, alpha: 0.3 });
  g.ellipse(ix + island.width * 0.7 + 4, iy + island.height + 38, 12, 5);
  g.fill({ color: PALETTE.waterMist, alpha: 0.3 });

  container.addChild(g);
  return container;
}

// ─── Building Rendering ──────────────────────────────
export function createBuildingSprite(poi: POI): Container {
  const container = new Container();
  const g = new Graphics();
  const w = poi.width * TILE;
  const h = poi.height * TILE;

  const bodyColor = parseInt(poi.color.replace('#', ''), 16);
  const roofColor = parseInt(poi.roofColor.replace('#', ''), 16);

  // Special renderings
  if (poi.id === 'whale-lake') {
    drawLake(g, w, h);
    container.addChild(g);
    addLabel(container, poi.name, w / 2, h + 14, poi.emoji);
    return container;
  }

  if (poi.id === 'degen-forest') {
    drawCrystalForest(g, w, h);
    container.addChild(g);
    addLabel(container, poi.name, w / 2, h + 14, poi.emoji);
    return container;
  }

  if (poi.id === 'hodl-park') {
    drawPark(g, w, h);
    container.addChild(g);
    addLabel(container, poi.name, w / 2, h + 14, poi.emoji);
    return container;
  }

  if (poi.id === 'rekt-bridge') {
    drawBridge(g, w, h);
    container.addChild(g);
    addLabel(container, poi.name, w / 2, h + 14, poi.emoji);
    return container;
  }

  if (poi.id === 'rugged-cave') {
    drawCave(g, w, h);
    container.addChild(g);
    addLabel(container, poi.name, w / 2, h + 14, poi.emoji);
    return container;
  }

  if (poi.id === 'moon-tower') {
    drawTower(g, w, h);
    container.addChild(g);
    addLabel(container, poi.name, w / 2, h + 14, poi.emoji);
    return container;
  }

  // ── Default Fantasy Building ────────────────────
  // Ground shadow
  g.ellipse(w / 2, h + 4, w / 2 + 4, 6);
  g.fill({ color: PALETTE.shadow, alpha: 0.12 });

  // Building body — crystal white
  g.roundRect(4, h * 0.35, w - 8, h * 0.65, 4);
  g.fill(PALETTE.crystalWhite);
  g.stroke({ width: 2.5, color: PALETTE.outline });

  // Lighter front wall
  g.roundRect(8, h * 0.4, w - 16, h * 0.55, 3);
  g.fill(lightenColor(PALETTE.crystalWhite, 10));

  // Pagoda-style roof with curved edges
  g.moveTo(-8, h * 0.38);
  g.quadraticCurveTo(-4, h * 0.25, w / 2, -10);
  g.quadraticCurveTo(w + 4, h * 0.25, w + 8, h * 0.38);
  g.lineTo(-8, h * 0.38);
  g.closePath();
  g.fill(roofColor);
  g.stroke({ width: 2, color: PALETTE.outline });

  // Crystal diamond on roof top
  g.moveTo(w / 2, -18);
  g.lineTo(w / 2 + 5, -10);
  g.lineTo(w / 2, -4);
  g.lineTo(w / 2 - 5, -10);
  g.closePath();
  g.fill(PALETTE.crystalBlue);
  g.stroke({ width: 1.5, color: PALETTE.outline });
  // Diamond glow
  g.circle(w / 2, -10, 7);
  g.fill({ color: PALETTE.crystalBlue, alpha: 0.15 });

  // Arched door
  const doorW = Math.min(16, w / 3.5);
  const doorH = h * 0.28;
  g.rect(w / 2 - doorW / 2, h - doorH + 6, doorW, doorH - 6);
  g.fill(0x4A3520);
  g.arc(w / 2, h - doorH + 6, doorW / 2, Math.PI, 0);
  g.fill(0x4A3520);
  g.stroke({ width: 2, color: PALETTE.outline });
  // Gold keystone
  g.circle(w / 2, h - doorH + 2, 3);
  g.fill(PALETTE.glowGold);
  g.stroke({ width: 1, color: PALETTE.outline });

  // Arched windows with crystal blue glass
  if (w > TILE * 2) {
    drawFantasyWindow(g, 14, h * 0.48, 14, 14);
    drawFantasyWindow(g, w - 28, h * 0.48, 14, 14);
  } else {
    drawFantasyWindow(g, w / 2 - 7, h * 0.48, 14, 14);
  }

  // Small crystal triangles flanking door
  const crystalY = h - 8;
  // Left crystal
  g.moveTo(w / 2 - doorW / 2 - 8, crystalY);
  g.lineTo(w / 2 - doorW / 2 - 5, crystalY - 8);
  g.lineTo(w / 2 - doorW / 2 - 2, crystalY);
  g.closePath();
  g.fill(PALETTE.crystalBlue);
  // Right crystal
  g.moveTo(w / 2 + doorW / 2 + 2, crystalY);
  g.lineTo(w / 2 + doorW / 2 + 5, crystalY - 8);
  g.lineTo(w / 2 + doorW / 2 + 8, crystalY);
  g.closePath();
  g.fill(PALETTE.crystalBlue);

  container.addChild(g);
  addLabel(container, poi.name, w / 2, h + 14, poi.emoji);
  return container;
}

function drawFantasyWindow(g: Graphics, x: number, y: number, w: number, h: number) {
  // Stone frame
  g.roundRect(x - 1, y - 1, w + 2, h + 2, 3);
  g.fill(PALETTE.stoneMid);
  // Arched top
  g.arc(x + w / 2, y + 2, w / 2, Math.PI, 0);
  g.fill(PALETTE.stoneMid);
  // Crystal blue glass
  g.roundRect(x + 1, y + 1, w - 2, h - 2, 2);
  g.fill(PALETTE.crystalBlue);
  g.arc(x + w / 2, y + 3, w / 2 - 2, Math.PI, 0);
  g.fill(PALETTE.crystalBlue);
  // Cross bar
  g.rect(x + w / 2 - 0.5, y, 1, h);
  g.fill(PALETTE.stoneMid);
  // Glow
  g.roundRect(x + 2, y + 2, w / 3, h / 3, 1);
  g.fill({ color: 0xFFFFFF, alpha: 0.35 });
}

// ─── Whale Lake (Sky Pool + Waterfalls) ──────────────
function drawLake(g: Graphics, w: number, h: number) {
  // Oval cyan pool
  g.ellipse(w / 2, h / 2, w / 2, h / 2);
  g.fill(PALETTE.waterMid);
  g.stroke({ width: 2, color: PALETTE.outline });

  // Brighter inner water
  g.ellipse(w / 2, h / 2 - 2, w / 2 - 6, h / 2 - 6);
  g.fill(PALETTE.waterBright);

  // Sparkling diamond points on surface
  const sparkles = [
    { x: w * 0.3, y: h * 0.4 },
    { x: w * 0.6, y: h * 0.35 },
    { x: w * 0.5, y: h * 0.6 },
    { x: w * 0.75, y: h * 0.5 },
    { x: w * 0.25, y: h * 0.65 },
  ];
  for (const s of sparkles) {
    // Diamond shape
    g.moveTo(s.x, s.y - 3);
    g.lineTo(s.x + 2, s.y);
    g.lineTo(s.x, s.y + 3);
    g.lineTo(s.x - 2, s.y);
    g.closePath();
    g.fill({ color: 0xFFFFFF, alpha: 0.6 });
  }

  // Waterfall indicators (narrow cyan rects at edges)
  g.rect(w * 0.2, h - 4, 8, 12);
  g.fill({ color: PALETTE.waterBright, alpha: 0.6 });
  g.rect(w * 0.7, h - 4, 8, 12);
  g.fill({ color: PALETTE.waterBright, alpha: 0.6 });
}

// ─── Degen Forest (Crystal Trees) ────────────────────
function drawCrystalForest(g: Graphics, w: number, h: number) {
  // Rune circles on ground
  for (let i = 0; i < 3; i++) {
    const rx = w * 0.2 + i * w * 0.3;
    const ry = h * 0.7 + (i % 2) * 10;
    g.circle(rx, ry, 8);
    g.stroke({ width: 1, color: PALETTE.ancientPurple, alpha: 0.3 });
    g.circle(rx, ry, 4);
    g.fill({ color: PALETTE.ancientPurple, alpha: 0.1 });
  }

  // Crystal trees
  for (let fx = 0; fx < Math.floor(w / TILE); fx++) {
    for (let fy = 0; fy < Math.floor(h / TILE); fy++) {
      const tx = fx * TILE + TILE / 2;
      const ty = fy * TILE + TILE;
      const scale = 0.7 + ((fx + fy) % 3) * 0.15;

      // Stone trunk
      g.roundRect(tx - 2 * scale, ty - 2, 4 * scale, 12 * scale, 2);
      g.fill(PALETTE.stoneMid);

      // Crystal hexagonal leaves (using triangles/diamonds)
      const leafColor = (fx + fy) % 2 === 0 ? PALETTE.crystalBlue : PALETTE.ancientPurple;
      const leafSize = 8 * scale;

      // Hexagonal canopy (6 triangles arranged)
      for (let a = 0; a < 6; a++) {
        const angle = (a / 6) * Math.PI * 2 - Math.PI / 2;
        const nextAngle = ((a + 1) / 6) * Math.PI * 2 - Math.PI / 2;
        g.moveTo(tx, ty - 10 * scale);
        g.lineTo(tx + Math.cos(angle) * leafSize, ty - 10 * scale + Math.sin(angle) * leafSize);
        g.lineTo(tx + Math.cos(nextAngle) * leafSize, ty - 10 * scale + Math.sin(nextAngle) * leafSize);
        g.closePath();
        g.fill({ color: leafColor, alpha: 0.7 + (a % 2) * 0.15 });
      }

      // Glow at top
      g.circle(tx, ty - 12 * scale, 4 * scale);
      g.fill({ color: PALETTE.glowGold, alpha: 0.15 });
    }
  }
}

// ─── HODL Park (Crystal Fountain Garden) ─────────────
function drawPark(g: Graphics, w: number, h: number) {
  // Checkerboard grass pattern
  for (let tx = 0; tx < Math.floor(w / 16); tx++) {
    for (let ty = 0; ty < Math.floor(h / 16); ty++) {
      const isLight = (tx + ty) % 2 === 0;
      g.rect(tx * 16, ty * 16, 16, 16);
      g.fill(isLight ? PALETTE.grassLight : PALETTE.grassMid);
    }
  }

  // Octagonal crystal fountain in center
  const fcx = w / 2;
  const fcy = h / 2;
  // Stone base (octagon)
  const octR = 16;
  g.moveTo(fcx + octR, fcy);
  for (let i = 1; i <= 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    g.lineTo(fcx + Math.cos(angle) * octR, fcy + Math.sin(angle) * octR);
  }
  g.closePath();
  g.fill(PALETTE.stoneLight);
  g.stroke({ width: 2, color: PALETTE.outline });

  // Water pool inside
  g.circle(fcx, fcy, 10);
  g.fill(PALETTE.waterBright);

  // Crystal spire
  g.moveTo(fcx, fcy - 20);
  g.lineTo(fcx + 4, fcy - 6);
  g.lineTo(fcx - 4, fcy - 6);
  g.closePath();
  g.fill(PALETTE.crystalBlue);
  g.stroke({ width: 1.5, color: PALETTE.outline });

  // Water arcs (simple curves)
  g.moveTo(fcx - 3, fcy - 8);
  g.quadraticCurveTo(fcx - 10, fcy - 14, fcx - 8, fcy - 4);
  g.stroke({ width: 1.5, color: PALETTE.waterBright, alpha: 0.6 });
  g.moveTo(fcx + 3, fcy - 8);
  g.quadraticCurveTo(fcx + 10, fcy - 14, fcx + 8, fcy - 4);
  g.stroke({ width: 1.5, color: PALETTE.waterBright, alpha: 0.6 });

  // Fantasy flowers
  const flowers = [
    { x: 15, y: 20, c: 0xFF00FF },
    { x: w - 20, y: 15, c: PALETTE.crystalBlue },
    { x: 20, y: h - 20, c: PALETTE.glowGold },
    { x: w - 15, y: h - 15, c: 0xFF00FF },
    { x: w / 2 - 25, y: h - 12, c: PALETTE.crystalBlue },
    { x: w / 2 + 25, y: 12, c: PALETTE.glowGold },
  ];
  for (const f of flowers) {
    if (f.x < w && f.y < h) {
      for (let p = 0; p < 5; p++) {
        const angle = (p / 5) * Math.PI * 2;
        g.circle(f.x + Math.cos(angle) * 3, f.y + Math.sin(angle) * 3, 2.5);
        g.fill(f.c);
      }
      g.circle(f.x, f.y, 2);
      g.fill(0xFFFFFF);
    }
  }
}

// ─── REKT Bridge (Rainbow Crystal) ───────────────────
function drawBridge(g: Graphics, w: number, h: number) {
  // Crystal platform
  g.roundRect(0, 2, w, h - 4, 6);
  g.fill({ color: PALETTE.crystalBlue, alpha: 0.4 });
  g.stroke({ width: 2.5, color: PALETTE.crystalBlue });

  // Rainbow stripes
  const rainbowColors = [0xFF0000, 0xFF7F00, 0xFFFF00, 0x00FF00, 0x0000FF, 0x8B00FF];
  const stripeH = (h - 8) / rainbowColors.length;
  for (let i = 0; i < rainbowColors.length; i++) {
    g.rect(4, 4 + i * stripeH, w - 8, stripeH);
    g.fill({ color: rainbowColors[i], alpha: 0.25 });
  }

  // White glow center line
  g.rect(0, h / 2 - 1, w, 2);
  g.fill({ color: 0xFFFFFF, alpha: 0.35 });

  // Crystal pillar posts
  for (let i = 0; i <= 3; i++) {
    const px = (i / 3) * (w - 8) + 4;
    // Diamond shape
    g.moveTo(px, -6);
    g.lineTo(px + 4, 2);
    g.lineTo(px, h + 4);
    g.lineTo(px - 4, 2);
    g.closePath();
    g.fill({ color: PALETTE.crystalBlue, alpha: 0.6 });
    g.stroke({ width: 1, color: PALETTE.outline, alpha: 0.5 });
  }
}

// ─── Rugged Cave (Ancient Dark Portal) ───────────────
function drawCave(g: Graphics, w: number, h: number) {
  // Two stone pillars
  const pillarW = w * 0.18;

  // Left pillar
  g.roundRect(w * 0.1, -4, pillarW, h + 8, 3);
  g.fill(PALETTE.stoneMid);
  g.stroke({ width: 2, color: PALETTE.outline });
  // Rune lines on left pillar
  for (let i = 0; i < 4; i++) {
    const ry = h * 0.15 + i * h * 0.2;
    g.rect(w * 0.1 + 3, ry, pillarW - 6, 2);
    g.fill({ color: PALETTE.ancientPurple, alpha: 0.4 });
  }

  // Right pillar
  g.roundRect(w - w * 0.1 - pillarW, -4, pillarW, h + 8, 3);
  g.fill(PALETTE.stoneMid);
  g.stroke({ width: 2, color: PALETTE.outline });
  // Rune lines on right pillar
  for (let i = 0; i < 4; i++) {
    const ry = h * 0.15 + i * h * 0.2;
    g.rect(w - w * 0.1 - pillarW + 3, ry, pillarW - 6, 2);
    g.fill({ color: PALETTE.ancientPurple, alpha: 0.4 });
  }

  // Broken arch connecting tops
  g.moveTo(w * 0.1, -4);
  g.quadraticCurveTo(w * 0.3, -18, w * 0.45, -10);
  g.stroke({ width: 3, color: PALETTE.stoneMid });
  g.moveTo(w - w * 0.1, -4);
  g.quadraticCurveTo(w * 0.7, -18, w * 0.55, -10);
  g.stroke({ width: 3, color: PALETTE.stoneMid });

  // Void portal — black ellipse
  g.ellipse(w / 2, h * 0.55, w / 3.5, h / 2.5);
  g.fill(0x0A0A0A);

  // Purple glow ring
  g.ellipse(w / 2, h * 0.55, w / 3.5 + 3, h / 2.5 + 3);
  g.stroke({ width: 3, color: PALETTE.ancientPurple, alpha: 0.6 });
  // Outer glow
  g.ellipse(w / 2, h * 0.55, w / 3.5 + 8, h / 2.5 + 8);
  g.fill({ color: PALETTE.ancientPurple, alpha: 0.08 });

  // Crystal blue pulse core
  g.circle(w / 2, h * 0.55, 6);
  g.fill({ color: PALETTE.crystalBlue, alpha: 0.4 });
  g.circle(w / 2, h * 0.55, 3);
  g.fill({ color: 0xFFFFFF, alpha: 0.3 });

  // Red glowing eyes
  g.circle(w / 2 - 8, h * 0.45, 2.5);
  g.fill(0xFF4444);
  g.circle(w / 2 + 8, h * 0.45, 2.5);
  g.fill(0xFF4444);
  g.circle(w / 2 - 8, h * 0.45, 1);
  g.fill({ color: 0xFFFFFF, alpha: 0.5 });
  g.circle(w / 2 + 8, h * 0.45, 1);
  g.fill({ color: 0xFFFFFF, alpha: 0.5 });

  // Skull at base
  g.circle(w / 2 + w / 3, h * 0.8, 5);
  g.fill(0xE0E0E0);
  g.circle(w / 2 + w / 3 - 2, h * 0.78, 1.5);
  g.fill(0x333333);
  g.circle(w / 2 + w / 3 + 2, h * 0.78, 1.5);
  g.fill(0x333333);
}

// ─── Moon Tower (Celestial Observatory) ──────────────
function drawTower(g: Graphics, w: number, h: number) {
  // Shadow
  g.ellipse(w / 2 + 3, h + 4, w / 2 + 4, 6);
  g.fill({ color: PALETTE.shadow, alpha: 0.12 });

  // Taller/narrower tower body with stone segments
  const towerW = w - 6;
  const towerH = h * 0.75;
  const towerX = 3;
  const towerY = h * 0.25;

  // Main body
  g.roundRect(towerX, towerY, towerW, towerH, 3);
  g.fill(PALETTE.stoneLight);
  g.stroke({ width: 2.5, color: PALETTE.outline });

  // Stone block segments
  for (let i = 0; i < 5; i++) {
    const sy = towerY + i * (towerH / 5);
    g.rect(towerX + 1, sy, towerW - 2, 1);
    g.fill({ color: 0x000000, alpha: 0.1 });
  }

  // Crystal blue windows going up
  for (let i = 0; i < 3; i++) {
    const wy = towerY + 8 + i * (towerH / 3.5);
    g.roundRect(w / 2 - 5, wy, 10, 10, 2);
    g.fill(PALETTE.crystalBlue);
    g.arc(w / 2, wy + 2, 5, Math.PI, 0);
    g.fill(PALETTE.crystalBlue);
    g.stroke({ width: 1, color: PALETTE.outline, alpha: 0.5 });
  }

  // Crystal spire top
  g.moveTo(w / 2, -24);
  g.lineTo(w / 2 + 8, towerY + 2);
  g.lineTo(w / 2 - 8, towerY + 2);
  g.closePath();
  g.fill(PALETTE.crystalBlue);
  g.stroke({ width: 2, color: PALETTE.glowGold });
  // Spire glow
  g.circle(w / 2, -10, 8);
  g.fill({ color: PALETTE.crystalBlue, alpha: 0.15 });

  // Large crescent moon at top
  g.arc(w / 2 + 2, -28, 10, 0.3, Math.PI * 1.7);
  g.fill(PALETTE.glowGold);
  // Cutout for crescent
  g.circle(w / 2 + 5, -30, 7);
  g.fill(PALETTE.skyTop); // "cut out" with sky color

  // Moon glow
  g.circle(w / 2 + 2, -28, 16);
  g.fill({ color: PALETTE.glowGold, alpha: 0.1 });

  // 3 orbiting star points
  const starPositions = [
    { x: w / 2 - 14, y: -20 },
    { x: w / 2 + 16, y: -16 },
    { x: w / 2 - 8, y: -36 },
  ];
  for (const sp of starPositions) {
    drawStar(g, sp.x, sp.y, 2.5, PALETTE.glowGold);
  }
}

// ─── Smol Character (Unchanged) ──────────────────────
export function createSmolSprite(smol: SmolCharacter): Container {
  const container = new Container();
  const g = new Graphics();
  const bodyColor = parseInt(smol.bodyColor.replace('#', ''), 16);
  const hatColor = parseInt(smol.hatColor.replace('#', ''), 16);

  // Shadow
  g.ellipse(0, 15, 9, 4);
  g.fill({ color: 0x000000, alpha: 0.15 });

  // Body (chibi round)
  g.circle(0, 0, 11);
  g.fill(bodyColor);

  // Body shine/highlight
  g.circle(-3, -4, 6);
  g.fill({ color: 0xFFFFFF, alpha: 0.15 });

  // Body outline
  g.circle(0, 0, 11);
  g.stroke({ width: 1.2, color: darkenColor(bodyColor, 30), alpha: 0.5 });

  // Eyes based on expression
  drawExpression(g, smol.expression);

  // Accessory
  drawAccessory(g, smol.accessory, hatColor);

  // Hat
  if (smol.hatType !== 'none') {
    drawHat(g, smol.hatType, hatColor);
  }

  // Legs
  g.roundRect(-5, 10, 4, 6, 2);
  g.fill(darkenColor(bodyColor, 15));
  g.roundRect(2, 10, 4, 6, 2);
  g.fill(darkenColor(bodyColor, 15));

  container.addChild(g);

  // Name tag with background
  const nameStyle = new TextStyle({
    fontSize: 8,
    fontFamily: 'sans-serif',
    fontWeight: 'bold',
    fill: 0xFFFFFF,
  });
  const nameText = new Text({ text: smol.name, style: nameStyle });
  nameText.anchor.set(0.5, 0);
  nameText.y = 19;

  // Name bg
  const nameBg = new Graphics();
  const nameW = nameText.width + 6;
  nameBg.roundRect(-nameW / 2, 17, nameW, 12, 4);
  nameBg.fill({ color: 0x000000, alpha: 0.35 });

  container.addChild(nameBg);
  container.addChild(nameText);

  // Skill badge
  const skillDef = SKILLS.find(s => s.id === smol.skill);
  if (skillDef) {
    const skillStyle = new TextStyle({
      fontSize: 7,
      fontFamily: 'sans-serif',
      fontWeight: 'bold',
      fill: 0xFFFFFF,
    });
    const skillText = new Text({ text: `${skillDef.emoji} ${skillDef.label}`, style: skillStyle });
    skillText.anchor.set(0.5, 0);
    skillText.y = nameText.y + 14;

    const skillBg = new Graphics();
    const skillW = skillText.width + 6;
    skillBg.roundRect(-skillW / 2, skillText.y - 1, skillW, 11, 4);
    skillBg.fill({ color: 0x000000, alpha: 0.3 });

    container.addChild(skillBg);
    container.addChild(skillText);
  }

  return container;
}

// ─── Update Smol Sprite Based on Activity (Unchanged) ─
export function updateSmolSprite(container: Container, smol: SmolCharacter) {
  const body = container.children[0] as Graphics;
  if (!body) return;

  // Keep: body(0), nameBg(1), nameText(2), skillBg(3), skillText(4)
  while (container.children.length > 5) {
    container.removeChildAt(container.children.length - 1);
  }

  if (smol.activity === 'coma') {
    body.rotation = Math.PI / 2;
    body.alpha = 0.7;
    const zzz = new Text({
      text: smol.animFrame % 120 < 60 ? '\u{1F480} zzz' : '\u{1F480} zZz',
      style: new TextStyle({ fontSize: 8, fill: 0xFFFFFF }),
    });
    zzz.anchor.set(0.5, 1);
    zzz.x = 0;
    zzz.y = -20;
    container.addChild(zzz);
  } else {
    body.rotation = 0;
    body.alpha = 1.0;
  }

  if (smol.activity === 'inside') {
    body.scale.set(0.6);
    body.alpha = 0.4;
    const poi = smol.activityPOI;
    let emoji = '\u{23F3}';
    if (poi === 'pumpfun-tavern') emoji = '\u{1F57A}';
    else if (poi === 'solana-bank') emoji = '\u{1F4B0}';
    else if (poi === 'dex-market') emoji = '\u{1F4CA}';
    else if (poi === 'diamond-temple') emoji = '\u{2728}';
    else if (poi === 'whale-lake') emoji = '\u{1F30A}';
    else if (poi === 'moon-tower') emoji = '\u{2B50}';
    else if (poi === 'degen-forest') emoji = '\u{1F332}';
    else if (poi === 'nft-gallery') emoji = '\u{1F3A8}';
    else if (poi === 'rugged-cave') emoji = '\u{1F480}';

    const actText = new Text({
      text: emoji,
      style: new TextStyle({ fontSize: 10 }),
    });
    actText.anchor.set(0.5, 1);
    actText.x = 0;
    actText.y = -16;
    container.addChild(actText);
  } else if (smol.activity !== 'coma') {
    body.scale.set(1);
  }

  if (smol.activity === 'drunk') {
    body.rotation = Math.sin(smol.animFrame * 0.1) * 0.15;
    const dizzy = new Text({
      text: smol.animFrame % 90 < 45 ? '\u{1F4AB}' : '\u{1F3BA}',
      style: new TextStyle({ fontSize: 8 }),
    });
    dizzy.anchor.set(0.5, 1);
    dizzy.x = 8;
    dizzy.y = -14;
    container.addChild(dizzy);
  }

  if (smol.activity === 'boosted') {
    const sparkle = new Graphics();
    const angle = smol.animFrame * 0.05;
    for (let i = 0; i < 4; i++) {
      const a = angle + (i * Math.PI) / 2;
      const r = 16 + Math.sin(smol.animFrame * 0.1 + i) * 3;
      sparkle.circle(Math.cos(a) * r, Math.sin(a) * r - 2, 1.5);
      sparkle.fill({ color: 0xFFD700, alpha: 0.6 + Math.sin(smol.animFrame * 0.15 + i) * 0.3 });
    }
    container.addChild(sparkle);
  }

  if (smol.activity === 'swimming') {
    body.y = Math.sin(smol.animFrame * 0.06) * 3;
    const splash = new Graphics();
    splash.circle(-6, 12, 2);
    splash.fill({ color: 0x7EC8E3, alpha: 0.5 });
    splash.circle(6, 13, 1.5);
    splash.fill({ color: 0x7EC8E3, alpha: 0.4 });
    container.addChild(splash);
  }

  if (smol.statusBubble && smol.bubbleTimer > 0) {
    const fadeAlpha = Math.min(1, smol.bubbleTimer / 60);
    const floatY = -28 - (180 - smol.bubbleTimer) * 0.05;

    const bubbleBg = new Graphics();
    const bubbleText = new Text({
      text: smol.statusBubble,
      style: new TextStyle({ fontSize: 7, fill: 0xFFFFFF, fontWeight: 'bold' }),
    });
    bubbleText.anchor.set(0.5, 0.5);
    bubbleText.x = 0;
    bubbleText.y = floatY;
    bubbleText.alpha = fadeAlpha;

    const bw = bubbleText.width + 8;
    bubbleBg.roundRect(-bw / 2, floatY - 7, bw, 14, 6);
    bubbleBg.fill({ color: 0x000000, alpha: 0.5 * fadeAlpha });

    container.addChild(bubbleBg);
    container.addChild(bubbleText);
  }
}

function drawExpression(g: Graphics, expression: string) {
  const ey = -2;
  switch (expression) {
    case 'happy':
      g.circle(-4, ey, 1.8);
      g.fill(0x333333);
      g.circle(4, ey, 1.8);
      g.fill(0x333333);
      g.circle(-3.2, ey - 0.8, 0.7);
      g.fill(0xFFFFFF);
      g.circle(4.8, ey - 0.8, 0.7);
      g.fill(0xFFFFFF);
      g.arc(0, ey + 3, 3.5, 0.1, Math.PI - 0.1);
      g.stroke({ width: 1.2, color: 0x333333 });
      break;
    case 'chill':
      g.moveTo(-6, ey);
      g.lineTo(-1, ey + 0.5);
      g.stroke({ width: 1.5, color: 0x333333 });
      g.moveTo(1, ey + 0.5);
      g.lineTo(6, ey);
      g.stroke({ width: 1.5, color: 0x333333 });
      g.arc(0, ey + 4, 2, 0.2, Math.PI - 0.2);
      g.stroke({ width: 1, color: 0x333333 });
      break;
    case 'excited':
      drawStar(g, -4, ey, 3, 0xFFD700);
      drawStar(g, 4, ey, 3, 0xFFD700);
      g.ellipse(0, ey + 5, 3, 2.5);
      g.fill(0x333333);
      g.ellipse(0, ey + 5, 2, 1.5);
      g.fill(0xFF8888);
      break;
    case 'sleepy':
      g.moveTo(-6, ey);
      g.lineTo(-1, ey + 1);
      g.stroke({ width: 1.5, color: 0x333333 });
      g.moveTo(1, ey + 1);
      g.lineTo(6, ey);
      g.stroke({ width: 1.5, color: 0x333333 });
      break;
    case 'cool':
      g.roundRect(-8, ey - 2, 7, 5, 1);
      g.fill(0x222222);
      g.roundRect(1, ey - 2, 7, 5, 1);
      g.fill(0x222222);
      g.rect(-1, ey, 2, 1);
      g.fill(0x222222);
      g.roundRect(-6, ey - 1, 2, 1.5, 0.5);
      g.fill({ color: 0xFFFFFF, alpha: 0.3 });
      break;
    case 'derp':
      g.circle(-3, ey, 2.5);
      g.fill(0xFFFFFF);
      g.circle(-3, ey + 1, 1.5);
      g.fill(0x333333);
      g.circle(4, ey - 1, 3);
      g.fill(0xFFFFFF);
      g.circle(4, ey, 2);
      g.fill(0x333333);
      break;
    case 'uwu':
      g.arc(-4, ey + 1, 2.5, Math.PI, 0);
      g.stroke({ width: 1.5, color: 0x333333 });
      g.arc(4, ey + 1, 2.5, Math.PI, 0);
      g.stroke({ width: 1.5, color: 0x333333 });
      g.moveTo(-2, ey + 4);
      g.lineTo(0, ey + 5.5);
      g.lineTo(2, ey + 4);
      g.stroke({ width: 1, color: 0x333333 });
      break;
    case 'sus':
      g.ellipse(-3, ey, 2, 1.5);
      g.fill(0xFFFFFF);
      g.circle(-2, ey, 1);
      g.fill(0x333333);
      g.ellipse(4, ey + 0.5, 2.5, 1);
      g.fill(0xFFFFFF);
      g.circle(4.5, ey + 0.5, 1);
      g.fill(0x333333);
      g.moveTo(-2, ey + 5);
      g.lineTo(3, ey + 5);
      g.stroke({ width: 1, color: 0x333333 });
      break;
    default:
      g.circle(-4, ey, 1.8);
      g.fill(0x333333);
      g.circle(4, ey, 1.8);
      g.fill(0x333333);
  }
}

function drawStar(g: Graphics, cx: number, cy: number, r: number, color: number) {
  const points: number[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.4;
    points.push(cx + Math.cos(angle) * radius);
    points.push(cy + Math.sin(angle) * radius);
  }
  g.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) {
    g.lineTo(points[i], points[i + 1]);
  }
  g.closePath();
  g.fill(color);
}

function drawHat(g: Graphics, type: string, color: number) {
  const hy = -12;
  switch (type) {
    case 'beanie':
      g.arc(0, hy + 2, 11, Math.PI, 0);
      g.fill(color);
      g.roundRect(-11, hy, 22, 4, 1);
      g.fill(darkenColor(color, 20));
      g.circle(0, hy - 8, 4);
      g.fill(lightenColor(color, 30));
      g.circle(-1, hy - 9, 1.5);
      g.fill({ color: 0xFFFFFF, alpha: 0.3 });
      break;
    case 'crown':
      g.rect(-9, hy - 2, 18, 8);
      g.fill(0xFFD700);
      g.moveTo(-9, hy - 2);
      g.lineTo(-7, hy - 8);
      g.lineTo(-3, hy - 2);
      g.fill(0xFFD700);
      g.moveTo(-3, hy - 2);
      g.lineTo(0, hy - 10);
      g.lineTo(3, hy - 2);
      g.fill(0xFFD700);
      g.moveTo(3, hy - 2);
      g.lineTo(7, hy - 8);
      g.lineTo(9, hy - 2);
      g.fill(0xFFD700);
      g.circle(0, hy + 2, 2);
      g.fill(0xFF1744);
      g.circle(0, hy + 2, 1);
      g.fill({ color: 0xFFFFFF, alpha: 0.3 });
      break;
    case 'wizard':
      g.moveTo(-12, hy + 4);
      g.lineTo(0, hy - 20);
      g.lineTo(12, hy + 4);
      g.closePath();
      g.fill(color);
      g.roundRect(-11, hy + 1, 22, 4, 1);
      g.fill(darkenColor(color, 25));
      drawStar(g, 2, hy - 8, 3, 0xFFD700);
      g.circle(0, hy - 19, 3);
      g.fill({ color: 0xFFD700, alpha: 0.3 });
      break;
    case 'cap':
      g.arc(0, hy + 2, 11, Math.PI, 0);
      g.fill(color);
      g.ellipse(8, hy + 3, 10, 3);
      g.fill(darkenColor(color, 10));
      g.circle(0, hy - 8, 2);
      g.fill(darkenColor(color, 20));
      break;
    case 'horns':
      g.moveTo(-8, hy + 4);
      g.quadraticCurveTo(-10, hy - 8, -5, hy - 10);
      g.lineTo(-4, hy + 4);
      g.closePath();
      g.fill(0xDD3333);
      g.moveTo(4, hy + 4);
      g.quadraticCurveTo(10, hy - 8, 5, hy - 10);
      g.lineTo(8, hy + 4);
      g.closePath();
      g.fill(0xDD3333);
      g.circle(-5, hy - 9, 2);
      g.fill(0xFF6666);
      g.circle(5, hy - 9, 2);
      g.fill(0xFF6666);
      break;
    case 'halo':
      g.ellipse(0, hy - 6, 12, 4);
      g.stroke({ width: 2.5, color: 0xFFD700 });
      g.ellipse(0, hy - 6, 12, 4);
      g.stroke({ width: 1, color: 0xFFF176, alpha: 0.5 });
      g.ellipse(0, hy - 6, 14, 6);
      g.fill({ color: 0xFFD700, alpha: 0.08 });
      break;
    case 'antenna':
      g.moveTo(0, hy + 2);
      g.quadraticCurveTo(6, hy - 14, 3, hy - 18);
      g.stroke({ width: 2, color: color });
      g.circle(3, hy - 18, 4);
      g.fill(0x76FF03);
      g.circle(2, hy - 19, 1.5);
      g.fill({ color: 0xFFFFFF, alpha: 0.4 });
      g.circle(3, hy - 18, 7);
      g.fill({ color: 0x76FF03, alpha: 0.1 });
      break;
  }
}

function drawAccessory(g: Graphics, accessory: string, hatColor: number) {
  const ey = -2;
  switch (accessory) {
    case 'blush':
      g.ellipse(-7, ey + 4, 3.5, 2.5);
      g.fill({ color: 0xFF9999, alpha: 0.45 });
      g.ellipse(7, ey + 4, 3.5, 2.5);
      g.fill({ color: 0xFF9999, alpha: 0.45 });
      break;
    case 'glasses':
      g.roundRect(-7, ey - 2, 6, 5, 2);
      g.stroke({ width: 1.2, color: 0x444444 });
      g.roundRect(2, ey - 2, 6, 5, 2);
      g.stroke({ width: 1.2, color: 0x444444 });
      g.moveTo(-1, ey + 0.5);
      g.lineTo(2, ey + 0.5);
      g.stroke({ width: 1, color: 0x444444 });
      g.roundRect(-5, ey - 1, 2, 1.5, 0.5);
      g.fill({ color: 0xFFFFFF, alpha: 0.3 });
      break;
    case 'mustache':
      g.moveTo(-5, ey + 5);
      g.quadraticCurveTo(-3, ey + 8, 0, ey + 6);
      g.quadraticCurveTo(3, ey + 8, 5, ey + 5);
      g.stroke({ width: 1.5, color: 0x5D4037 });
      break;
    case 'sparkle':
      drawStar(g, 10, -8, 3, 0xFFD700);
      drawStar(g, -9, -5, 2, 0xFFD700);
      drawStar(g, 7, 4, 2, 0xFFD700);
      break;
    case 'bow':
      g.moveTo(7, -11);
      g.quadraticCurveTo(14, -18, 12, -11);
      g.closePath();
      g.fill(0xFF69B4);
      g.moveTo(7, -11);
      g.quadraticCurveTo(14, -4, 12, -11);
      g.closePath();
      g.fill(0xFF69B4);
      g.circle(7, -11, 2);
      g.fill(0xFF1493);
      break;
    case 'scarf':
      g.roundRect(-10, 7, 20, 5, 2);
      g.fill(hatColor);
      g.roundRect(6, 7, 5, 10, 2);
      g.fill(hatColor);
      g.roundRect(-9, 8, 18, 2, 1);
      g.fill(darkenColor(hatColor, 20));
      break;
    case 'moon':
      g.arc(10, -10, 4, 0.5, Math.PI * 1.8);
      g.fill(0xFFD700);
      g.circle(8, -12, 3);
      g.fill({ color: 0xFFD700, alpha: 0 });
      break;
  }
}

function addLabel(container: Container, name: string, x: number, y: number, emoji: string) {
  const emojiText = new Text({
    text: emoji,
    style: new TextStyle({ fontSize: 18 }),
  });
  emojiText.anchor.set(0.5, 1);
  emojiText.x = x;
  emojiText.y = -12;
  container.addChild(emojiText);

  const style = new TextStyle({
    fontSize: 8,
    fontFamily: 'sans-serif',
    fontWeight: 'bold',
    fill: 0xFFFFFF,
  });
  const text = new Text({ text: name, style });
  text.anchor.set(0.5, 0);
  text.x = x;
  text.y = y;

  const bg = new Graphics();
  const bw = text.width + 8;
  bg.roundRect(x - bw / 2, y - 2, bw, 14, 5);
  bg.fill({ color: 0x000000, alpha: 0.4 });

  container.addChild(bg);
  container.addChild(text);
}

// ─── Color Helpers ────────────────────────────────────
function lightenColor(color: number, amount: number): number {
  const r = Math.min(255, ((color >> 16) & 0xFF) + amount);
  const g = Math.min(255, ((color >> 8) & 0xFF) + amount);
  const b = Math.min(255, (color & 0xFF) + amount);
  return (r << 16) | (g << 8) | b;
}

function darkenColor(color: number, amount: number): number {
  const r = Math.max(0, ((color >> 16) & 0xFF) - amount);
  const g = Math.max(0, ((color >> 8) & 0xFF) - amount);
  const b = Math.max(0, (color & 0xFF) - amount);
  return (r << 16) | (g << 8) | b;
}

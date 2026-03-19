'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import { SmolCharacter } from '@/types/world';
import { pois } from '@/data/pois';
import { updateSmol } from '@/lib/characters/movement';
import {
  createIslandsLayer,
  createBridgesLayer,
  createWaterfallLayer,
  createBuildingSprite,
  createSmolSprite,
  updateSmolSprite,
} from '@/lib/world/renderer';

const TILE = 32;
const MAP_WIDTH = 44 * TILE;   // 1408px
const MAP_HEIGHT = 28 * TILE;  // 896px

// ─── Fantasy Palette (matching renderer) ─────────────
const SKY = {
  top:    0x1A1A4E,
  mid:    0x7B2D8E,
  low:    0xFF6B35,
  bottom: 0xFFB347,
};

const PARTICLE_PALETTE = {
  glowGold:      0xFFD700,
  ancientPurple: 0x9C27B0,
  cloudWhite:    0xFFFFFF,
  waterMist:     0xE0F7FA,
  skyTop:        0x1A1A4E,
  crystalBlue:   0x00D4FF,
};

interface Props {
  smols: SmolCharacter[];
  onSmolsUpdate: (smols: SmolCharacter[]) => void;
}

// ─── Color Interpolation Helper ──────────────────────
function lerpColor(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 0xFF, ag = (a >> 8) & 0xFF, ab = a & 0xFF;
  const br = (b >> 16) & 0xFF, bg = (b >> 8) & 0xFF, bb = b & 0xFF;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}

export default function World({ smols, onSmolsUpdate }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [camera, setCamera] = useState({ x: MAP_WIDTH / 2 - 400, y: MAP_HEIGHT / 2 - 300 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, camX: 0, camY: 0 });
  const smolsRef = useRef(smols);
  const cameraRef = useRef(camera);
  const smolContainersRef = useRef<Map<string, { container: any; lastFrame: number }>>(new Map());
  const appRef = useRef<any>(null);
  const worldContainerRef = useRef<any>(null);

  smolsRef.current = smols;
  cameraRef.current = camera;

  // Initialize PixiJS
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let destroyed = false;

    async function init() {
      const PIXI = await import('pixi.js');
      if (destroyed) return;

      const app = new PIXI.Application();
      await app.init({
        resizeTo: window,
        backgroundColor: SKY.top,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      });
      if (destroyed || !el) { app.destroy(); return; }

      el.appendChild(app.canvas);
      appRef.current = app;

      // ═══════════════════════════════════════════════
      // LAYER 1: Sky Background (FIXED — does not move with camera)
      // ═══════════════════════════════════════════════
      const skyContainer = new PIXI.Container();
      app.stage.addChild(skyContainer);

      function drawSkyGradient() {
        const skyGfx = new PIXI.Graphics();
        const screenW = window.innerWidth;
        const screenH = window.innerHeight;
        const strips = 40;
        const stripH = screenH / strips;

        const stops = [
          { pos: 0.0, color: SKY.top },
          { pos: 0.35, color: SKY.mid },
          { pos: 0.7, color: SKY.low },
          { pos: 1.0, color: SKY.bottom },
        ];

        for (let i = 0; i < strips; i++) {
          const t = i / strips;
          let color: number;

          // Find which segment we're in
          let segIdx = 0;
          for (let s = 0; s < stops.length - 1; s++) {
            if (t >= stops[s].pos && t <= stops[s + 1].pos) {
              segIdx = s;
              break;
            }
          }
          const segT = (t - stops[segIdx].pos) / (stops[segIdx + 1].pos - stops[segIdx].pos);
          color = lerpColor(stops[segIdx].color, stops[segIdx + 1].color, segT);

          skyGfx.rect(0, i * stripH, screenW, stripH + 1);
          skyGfx.fill(color);
        }

        // Stars in top 35%
        const starLimit = screenH * 0.35;
        for (let s = 0; s < 35; s++) {
          const sx = Math.random() * screenW;
          const sy = Math.random() * starLimit;
          const sr = 0.8 + Math.random() * 0.7;
          skyGfx.circle(sx, sy, sr);
          skyGfx.fill({ color: 0xFFFFFF, alpha: 0.3 + Math.random() * 0.4 });
        }

        return skyGfx;
      }

      let skyGfx = drawSkyGradient();
      skyContainer.addChild(skyGfx);

      // ═══════════════════════════════════════════════
      // LAYER 2: Background Clouds (0.3x parallax, FIXED to stage)
      // ═══════════════════════════════════════════════
      const backCloudContainer = new PIXI.Container();
      app.stage.addChild(backCloudContainer);

      interface CloudParticle {
        gfx: any;
        x: number; y: number;
        speed: number;
        parallax: number;
        screenW: number;
      }

      const backClouds: CloudParticle[] = [];
      for (let i = 0; i < 5; i++) {
        const cg = new PIXI.Graphics();
        const scale = 0.8 + Math.random() * 0.6;
        // 3-ellipse cluster
        cg.ellipse(0, 0, 40 * scale, 14 * scale);
        cg.fill({ color: PARTICLE_PALETTE.cloudWhite, alpha: 0.12 });
        cg.ellipse(-20 * scale, 4 * scale, 25 * scale, 10 * scale);
        cg.fill({ color: PARTICLE_PALETTE.cloudWhite, alpha: 0.10 });
        cg.ellipse(22 * scale, 2 * scale, 28 * scale, 11 * scale);
        cg.fill({ color: PARTICLE_PALETTE.cloudWhite, alpha: 0.10 });

        const cx = Math.random() * (window.innerWidth + 200) - 100;
        const cy = window.innerHeight * 0.2 + Math.random() * window.innerHeight * 0.5;
        cg.x = cx;
        cg.y = cy;
        backCloudContainer.addChild(cg);
        backClouds.push({ gfx: cg, x: cx, y: cy, speed: 0.15 + Math.random() * 0.1, parallax: 0.3, screenW: window.innerWidth });
      }

      // ═══════════════════════════════════════════════
      // LAYER 3: Dragon/Airship Silhouettes (0.1x parallax)
      // ═══════════════════════════════════════════════
      const silhouetteContainer = new PIXI.Container();
      app.stage.addChild(silhouetteContainer);

      interface SilhouetteParticle {
        gfx: any;
        x: number; y: number;
        speed: number;
        screenW: number;
      }

      const silhouettes: SilhouetteParticle[] = [];
      for (let i = 0; i < 2; i++) {
        const sg = new PIXI.Graphics();
        if (i === 0) {
          // Dragon silhouette — simple geometric
          sg.moveTo(0, 0);
          sg.lineTo(20, -8);
          sg.lineTo(35, -5);
          sg.lineTo(50, -12);
          sg.lineTo(55, -5);
          sg.lineTo(40, 2);
          sg.lineTo(25, 5);
          sg.lineTo(10, 3);
          sg.closePath();
          sg.fill({ color: PARTICLE_PALETTE.skyTop, alpha: 0.15 });
          // Wings
          sg.moveTo(15, -2);
          sg.lineTo(5, -20);
          sg.lineTo(25, -8);
          sg.closePath();
          sg.fill({ color: PARTICLE_PALETTE.skyTop, alpha: 0.12 });
          sg.moveTo(30, -2);
          sg.lineTo(45, -22);
          sg.lineTo(40, -5);
          sg.closePath();
          sg.fill({ color: PARTICLE_PALETTE.skyTop, alpha: 0.12 });
        } else {
          // Airship silhouette
          sg.ellipse(25, 0, 30, 10);
          sg.fill({ color: PARTICLE_PALETTE.skyTop, alpha: 0.12 });
          // Gondola
          sg.roundRect(10, 10, 30, 8, 2);
          sg.fill({ color: PARTICLE_PALETTE.skyTop, alpha: 0.1 });
          // Fin
          sg.moveTo(50, -5);
          sg.lineTo(58, -10);
          sg.lineTo(55, 0);
          sg.closePath();
          sg.fill({ color: PARTICLE_PALETTE.skyTop, alpha: 0.1 });
        }

        const sx = Math.random() * window.innerWidth;
        const sy = window.innerHeight * 0.15 + Math.random() * window.innerHeight * 0.35;
        sg.x = sx;
        sg.y = sy;
        sg.scale.set(1.5 + Math.random());
        silhouetteContainer.addChild(sg);
        silhouettes.push({ gfx: sg, x: sx, y: sy, speed: 0.03 + Math.random() * 0.02, screenW: window.innerWidth });
      }

      // ═══════════════════════════════════════════════
      // LAYER 4: World Container (1:1 camera)
      // ═══════════════════════════════════════════════
      const worldContainer = new PIXI.Container();
      app.stage.addChild(worldContainer);
      worldContainerRef.current = worldContainer;

      // 4a. Islands layer
      const islands = createIslandsLayer();
      worldContainer.addChild(islands);

      // 4b. Crystal bridges
      const bridges = createBridgesLayer();
      worldContainer.addChild(bridges);

      // 4c. Waterfalls (animated later)
      const waterfalls = createWaterfallLayer();
      worldContainer.addChild(waterfalls);

      // 4d. POI buildings (sorted by y)
      const sortedPOIs = [...pois].sort((a, b) => a.y - b.y);
      for (const poi of sortedPOIs) {
        const building = createBuildingSprite(poi);
        building.x = poi.x * TILE;
        building.y = poi.y * TILE;
        worldContainer.addChild(building);
      }

      // 4e. Smol characters container
      const smolLayer = new PIXI.Container();
      smolLayer.label = 'smolLayer';
      worldContainer.addChild(smolLayer);

      // 4f. Fireflies + Floating Runes (worldContainer particles)
      const worldParticleContainer = new PIXI.Container();
      worldContainer.addChild(worldParticleContainer);

      interface WorldParticle {
        gfx: any;
        type: 'firefly' | 'rune' | 'mist';
        vx: number; vy: number;
        baseX: number; baseY: number;
        life: number;
        seed: number;
      }

      const worldParticles: WorldParticle[] = [];

      // Fireflies (15)
      for (let i = 0; i < 15; i++) {
        const pg = new PIXI.Graphics();
        pg.circle(0, 0, 2);
        pg.fill({ color: PARTICLE_PALETTE.glowGold, alpha: 0.6 });
        const px = Math.random() * MAP_WIDTH;
        const py = Math.random() * MAP_HEIGHT;
        pg.x = px;
        pg.y = py;
        worldParticleContainer.addChild(pg);
        worldParticles.push({
          gfx: pg, type: 'firefly',
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.3,
          baseX: px, baseY: py,
          life: Math.random() * 400,
          seed: Math.random() * 100,
        });
      }

      // Floating Runes (8)
      for (let i = 0; i < 8; i++) {
        const pg = new PIXI.Graphics();
        // Diamond shape
        pg.moveTo(0, -3);
        pg.lineTo(3, 0);
        pg.lineTo(0, 3);
        pg.lineTo(-3, 0);
        pg.closePath();
        pg.fill({ color: PARTICLE_PALETTE.ancientPurple, alpha: 0.25 });
        const px = Math.random() * MAP_WIDTH;
        const py = Math.random() * MAP_HEIGHT;
        pg.x = px;
        pg.y = py;
        worldParticleContainer.addChild(pg);
        worldParticles.push({
          gfx: pg, type: 'rune',
          vx: (Math.random() - 0.5) * 0.2,
          vy: -0.15 - Math.random() * 0.1,
          baseX: px, baseY: py,
          life: Math.random() * 500,
          seed: Math.random() * 100,
        });
      }

      // Waterfall mist (5)
      for (let i = 0; i < 5; i++) {
        const pg = new PIXI.Graphics();
        const mr = 3 + Math.random() * 2;
        pg.ellipse(0, 0, mr, mr * 0.6);
        pg.fill({ color: PARTICLE_PALETTE.waterMist, alpha: 0.2 });
        // Position near island 6 (whale lake)
        const px = 30 * TILE + Math.random() * 8 * TILE;
        const py = 24 * TILE + Math.random() * 3 * TILE;
        pg.x = px;
        pg.y = py;
        worldParticleContainer.addChild(pg);
        worldParticles.push({
          gfx: pg, type: 'mist',
          vx: (Math.random() - 0.5) * 0.3,
          vy: -0.2 - Math.random() * 0.15,
          baseX: px, baseY: py,
          life: Math.random() * 200,
          seed: Math.random() * 100,
        });
      }

      // ═══════════════════════════════════════════════
      // LAYER 5: Front Clouds (0.7x parallax)
      // ═══════════════════════════════════════════════
      const frontCloudContainer = new PIXI.Container();
      app.stage.addChild(frontCloudContainer);

      const frontClouds: CloudParticle[] = [];
      for (let i = 0; i < 5; i++) {
        const cg = new PIXI.Graphics();
        const scale = 0.6 + Math.random() * 0.5;
        cg.ellipse(0, 0, 35 * scale, 12 * scale);
        cg.fill({ color: PARTICLE_PALETTE.cloudWhite, alpha: 0.18 });
        cg.ellipse(-18 * scale, 3 * scale, 22 * scale, 9 * scale);
        cg.fill({ color: PARTICLE_PALETTE.cloudWhite, alpha: 0.14 });
        cg.ellipse(20 * scale, 2 * scale, 24 * scale, 10 * scale);
        cg.fill({ color: PARTICLE_PALETTE.cloudWhite, alpha: 0.14 });

        const cx = Math.random() * (window.innerWidth + 200) - 100;
        const cy = window.innerHeight * 0.3 + Math.random() * window.innerHeight * 0.5;
        cg.x = cx;
        cg.y = cy;
        frontCloudContainer.addChild(cg);
        frontClouds.push({ gfx: cg, x: cx, y: cy, speed: 0.25 + Math.random() * 0.15, parallax: 0.7, screenW: window.innerWidth });
      }

      // ═══════════════════════════════════════════════
      // LAYER 6: Stars overlay (FIXED, top area only) — handled inside sky already
      // ═══════════════════════════════════════════════

      // Track frame for star alpha pulse
      let frameCount = 0;

      // ═══════════════════════════════════════════════
      // GAME LOOP
      // ═══════════════════════════════════════════════
      app.ticker.add((ticker) => {
        frameCount++;
        const cam = cameraRef.current;
        worldContainer.x = -cam.x;
        worldContainer.y = -cam.y;

        // Parallax clouds
        for (const cloud of backClouds) {
          cloud.x += cloud.speed;
          if (cloud.x > cloud.screenW + 150) cloud.x = -150;
          cloud.gfx.x = cloud.x - cam.x * cloud.parallax;
          cloud.gfx.y = cloud.y;
        }
        for (const cloud of frontClouds) {
          cloud.x += cloud.speed;
          if (cloud.x > cloud.screenW + 150) cloud.x = -150;
          cloud.gfx.x = cloud.x - cam.x * cloud.parallax;
          cloud.gfx.y = cloud.y;
        }

        // Silhouettes (very slow)
        for (const sil of silhouettes) {
          sil.x += sil.speed;
          if (sil.x > sil.screenW + 100) sil.x = -100;
          sil.gfx.x = sil.x - cam.x * 0.1;
          sil.gfx.y = sil.y;
        }

        // Waterfall animation (subtle alpha pulse)
        if (waterfalls.children[0]) {
          (waterfalls.children[0] as any).alpha = 0.8 + Math.sin(frameCount * 0.05) * 0.2;
        }

        // World particles
        for (const p of worldParticles) {
          p.life++;
          if (p.type === 'firefly') {
            p.gfx.x += p.vx + Math.sin(p.life * 0.02 + p.seed) * 0.2;
            p.gfx.y += p.vy + Math.cos(p.life * 0.015 + p.seed) * 0.15;
            p.gfx.alpha = 0.3 + Math.sin(p.life * 0.04 + p.seed) * 0.35;
            // Wrap
            if (p.gfx.x < 0) p.gfx.x = MAP_WIDTH;
            if (p.gfx.x > MAP_WIDTH) p.gfx.x = 0;
            if (p.gfx.y < 0) p.gfx.y = MAP_HEIGHT;
            if (p.gfx.y > MAP_HEIGHT) p.gfx.y = 0;
          } else if (p.type === 'rune') {
            p.gfx.x += Math.sin(p.life * 0.01 + p.seed) * 0.3;
            p.gfx.y += p.vy;
            p.gfx.alpha = 0.15 + Math.sin(p.life * 0.03 + p.seed) * 0.1;
            if (p.gfx.y < 0) {
              p.gfx.y = MAP_HEIGHT;
              p.gfx.x = Math.random() * MAP_WIDTH;
            }
          } else if (p.type === 'mist') {
            p.gfx.x += p.vx;
            p.gfx.y += p.vy;
            p.gfx.alpha = Math.max(0, 0.2 - p.life * 0.001);
            if (p.gfx.alpha <= 0 || p.life > 200) {
              // Respawn near waterfall
              p.gfx.x = 30 * TILE + Math.random() * 8 * TILE;
              p.gfx.y = 24 * TILE + Math.random() * 2 * TILE;
              p.gfx.alpha = 0.2;
              p.life = 0;
            }
          }
        }

        // Update smols
        const currentSmols = smolsRef.current;
        const updated = currentSmols.map(updateSmol);
        smolsRef.current = updated;

        // Throttle React state updates
        if (app.ticker.FPS > 0 && Math.floor(ticker.lastTime / 2000) !== Math.floor((ticker.lastTime - ticker.deltaMS) / 2000)) {
          onSmolsUpdate(updated);
        }

        // Update/create smol sprites
        const existingIds = new Set(smolContainersRef.current.keys());
        for (const smol of updated) {
          let entry = smolContainersRef.current.get(smol.id);
          if (!entry) {
            const sprite = createSmolSprite(smol);
            smolLayer.addChild(sprite);
            entry = { container: sprite, lastFrame: 0 };
            smolContainersRef.current.set(smol.id, entry);
          }

          const c = entry.container;
          c.x = smol.x;
          c.y = smol.y;

          // Bounce animation
          if (smol.activity !== 'coma' && smol.activity !== 'inside') {
            if (smol.isMoving) {
              c.children[0].y = Math.sin(smol.animFrame * 0.3) * 2;
            } else {
              c.children[0].y = Math.sin(smol.animFrame * 0.05) * 0.5;
            }
          }

          updateSmolSprite(c, smol);
          existingIds.delete(smol.id);
        }

        // Remove departed smols
        for (const id of existingIds) {
          const entry = smolContainersRef.current.get(id);
          if (entry) {
            smolLayer.removeChild(entry.container);
            entry.container.destroy();
            smolContainersRef.current.delete(id);
          }
        }

        // Sort smols by y for depth
        smolLayer.children.sort((a, b) => a.y - b.y);
      });

      // Store for resize
      const resizeData = { skyContainer, skyGfx, drawSkyGradient, backClouds, frontClouds, silhouettes };

      const handleResize = () => {
        if (!appRef.current) return;
        appRef.current.renderer.resize(window.innerWidth, window.innerHeight);

        // Redraw sky
        resizeData.skyContainer.removeChild(resizeData.skyGfx);
        resizeData.skyGfx.destroy();
        resizeData.skyGfx = resizeData.drawSkyGradient();
        resizeData.skyContainer.addChild(resizeData.skyGfx);

        // Update cloud screen bounds
        const sw = window.innerWidth;
        for (const c of resizeData.backClouds) c.screenW = sw;
        for (const c of resizeData.frontClouds) c.screenW = sw;
        for (const s of resizeData.silhouettes) s.screenW = sw;
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }

    const cleanupPromise = init();

    return () => {
      destroyed = true;
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
      }
    };
  }, [onSmolsUpdate]);

  // Camera drag
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      camX: cameraRef.current.x,
      camY: cameraRef.current.y,
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      const dx = dragStart.current.x - e.clientX;
      const dy = dragStart.current.y - e.clientY;
      const maxX = MAP_WIDTH - window.innerWidth + 100;
      const maxY = MAP_HEIGHT - window.innerHeight + 100;
      setCamera({
        x: Math.max(-100, Math.min(maxX, dragStart.current.camX + dx)),
        y: Math.max(-100, Math.min(maxY, dragStart.current.camY + dy)),
      });
    },
    [isDragging]
  );

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'none' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    />
  );
}

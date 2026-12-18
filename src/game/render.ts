import type { TrackSpec } from "./types";
import { ROAD_WIDTH, SEGMENT_LENGTH, findSegment, interpolate, percentRemaining, type Segment, type Sprite, type World } from "./world";

const CAMERA_HEIGHT = 1000;
const FIELD_OF_VIEW = 100;
const CAMERA_DEPTH = 1 / Math.tan(((FIELD_OF_VIEW / 2) * Math.PI) / 180);
const LANES = 3;

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  kind: "spark" | "smoke" | "boost";
}

export interface RenderCar {
  id: string;
  z: number;
  x: number;
  color: string;
  isPlayer: boolean;
  ghost?: boolean;
  boost?: boolean;
}

export interface RenderState {
  world: World;
  position: number;
  playerX: number;
  speed: number;
  steer: number;
  time: number;
  racers: RenderCar[];
  particles: Particle[];
  shake: number;
  boost: number;
  offroad: boolean;
  carColor: string;
  accent: string;
  drawDistance: number;
  fogDensity: number;
  quality: "low" | "medium" | "high";
  cameraShake: boolean;
  particleFx: boolean;
  countdown: number;
}

interface Projected {
  x: number;
  y: number;
  w: number;
  scale: number;
}

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(hex: string, alpha: number) {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha))})`;
}

function polygon(ctx: CanvasRenderingContext2D, color: string, pts: number[]) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function project(p: Segment["p1"], cameraX: number, cameraY: number, cameraZ: number, width: number, height: number) {
  p.camera.x = p.world.x - cameraX;
  p.camera.y = p.world.y - cameraY;
  p.camera.z = p.world.z - cameraZ;
  const scale = CAMERA_DEPTH / Math.max(p.camera.z, 1);
  p.screen.scale = scale;
  p.screen.x = Math.round(width / 2 + (scale * p.camera.x * width) / 2);
  p.screen.y = Math.round(height / 2 - (scale * p.camera.y * height) / 2);
  p.screen.w = Math.round((scale * ROAD_WIDTH * width) / 2);
}

export class RoadRenderer {
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("2D canvas unavailable");
    this.ctx = ctx;
  }

  render(state: RenderState) {
    const rect = this.canvas.getBoundingClientRect();
    const targetDpr = Math.min(window.devicePixelRatio || 1, state.quality === "high" ? 2 : 1);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (w !== this.width || h !== this.height || targetDpr !== this.dpr) {
      this.width = w;
      this.height = h;
      this.dpr = targetDpr;
      this.canvas.width = Math.round(w * targetDpr);
      this.canvas.height = Math.round(h * targetDpr);
    }
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    const shake = state.cameraShake ? state.shake : 0;
    const shakeX = (Math.random() - 0.5) * shake * 22;
    const shakeY = (Math.random() - 0.5) * shake * 15;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    this.drawSky(state);
    this.drawRoad(state);
    this.drawParticles(state);
    if (state.speed > 210 && state.quality !== "low") this.drawSpeedLines(state);
    ctx.restore();
    this.drawVignette(state);
  }

  private drawSky(state: RenderState) {
    const { ctx, width: w, height: h } = this;
    const track = state.world.track;
    const horizon = h * 0.47;

    const sky = ctx.createLinearGradient(0, 0, 0, horizon + h * 0.08);
    sky.addColorStop(0, track.sky[0]);
    sky.addColorStop(0.62, track.sky[1]);
    sky.addColorStop(1, track.sky[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(-40, -40, w + 80, horizon + 40);

    const isNight = track.theme === "night";
    if (isNight || track.theme === "volcano") {
      const rand = (i: number) => ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1;
      for (let i = 0; i < (state.quality === "low" ? 45 : 110); i++) {
        const sx = rand(i) * w;
        const sy = rand(i + 300) * horizon * 0.85;
        const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(state.time * 1.5 + i));
        ctx.fillStyle = rgba("#ffffff", twinkle * 0.8);
        ctx.fillRect(sx, sy, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
      }
    }

    if (track.theme === "frost") {
      const aurora = ctx.createLinearGradient(0, horizon * 0.1, w, horizon * 0.8);
      aurora.addColorStop(0, "rgba(60,255,190,0)");
      aurora.addColorStop(0.4, "rgba(60,255,190,0.16)");
      aurora.addColorStop(0.7, "rgba(120,100,255,0.12)");
      aurora.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aurora;
      ctx.fillRect(0, 0, w, horizon);
    }

    const sunX = w * 0.68;
    const sunY = horizon - h * 0.11;
    const sunR = h * (track.theme === "night" ? 0.055 : 0.1);
    const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 4.5);
    glow.addColorStop(0, rgba(track.sun, isNight ? 0.3 : 0.55));
    glow.addColorStop(0.4, rgba(track.sun, 0.14));
    glow.addColorStop(1, rgba(track.sun, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - sunR * 5, sunY - sunR * 5, sunR * 10, sunR * 10);
    ctx.fillStyle = track.sun;
    ctx.globalAlpha = isNight ? 0.75 : 0.95;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();
    if (!isNight && track.theme !== "volcano") {
      ctx.fillStyle = rgba(track.sky[0], 0.28);
      for (let i = 0; i < 4; i++) ctx.fillRect(sunX - sunR, sunY + i * sunR * 0.32 - 2, sunR * 2, sunR * 0.08);
    }
    ctx.globalAlpha = 1;

    this.drawMountains(state, horizon);

    const haze = ctx.createLinearGradient(0, horizon - h * 0.12, 0, horizon + h * 0.12);
    haze.addColorStop(0, rgba(track.fog, 0));
    haze.addColorStop(0.5, rgba(track.fog, 0.55));
    haze.addColorStop(1, rgba(track.fog, 0));
    ctx.fillStyle = haze;
    ctx.fillRect(0, horizon - h * 0.12, w, h * 0.24);

    ctx.fillStyle = track.grass[0];
    ctx.fillRect(-40, horizon, w + 80, h - horizon + 40);
    ctx.fillStyle = rgba("#000000", 0.08);
    ctx.fillRect(-40, horizon, w + 80, 2);
  }

  private drawMountains(state: RenderState, horizon: number) {
    const { ctx, width: w } = this;
    const track = state.world.track;
    const layers = state.quality === "low" ? 1 : 2;
    for (let layer = 0; layer < layers; layer++) {
      const amp = hScale(this.height, layer === 0 ? 0.13 : 0.08);
      const base = horizon + (layer === 0 ? 2 : 8);
      ctx.fillStyle = rgba(layer === 0 ? track.sky[0] : track.fog, layer === 0 ? 0.42 : 0.3);
      ctx.beginPath();
      ctx.moveTo(-20, base);
      const count = 14;
      for (let i = 0; i <= count; i++) {
        const x = (i / count) * (w + 40) - 20;
        const wave = Math.sin(i * 2.3 + layer * 5.1) * 0.6 + Math.sin(i * 5.7 + layer) * 0.4;
        ctx.lineTo(x, base - amp * (0.35 + Math.abs(wave)));
      }
      ctx.lineTo(w + 20, base);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawRoad(state: RenderState) {
    const { ctx, width: w, height: h } = this;
    const world = state.world;
    const track = world.track;
    const base = findSegment(world, state.position);
    const basePercent = percentRemaining(state.position, SEGMENT_LENGTH);
    const playerY = interpolate(base.p1.world.y, base.p2.world.y, basePercent);
    const playerSeg = base;
    const cameraZ = state.position - (base.index >= world.segments.length - 1 ? world.length : 0);
    let maxY = h;
    let x = 0;
    let dx = -(playerSeg.curve * basePercent);

    const visible: { segment: Segment; fog: number }[] = [];
    for (let n = 0; n < state.drawDistance; n++) {
      const segment = world.segments[(base.index + n) % world.segments.length];
      const looped = segment.index < base.index;
      segment.clip = maxY;
      const fog = 1 / Math.exp((state.fogDensity * n * n) / (state.drawDistance * state.drawDistance));
      project(
        segment.p1,
        state.playerX * ROAD_WIDTH - x,
        playerY + CAMERA_HEIGHT,
        cameraZ - (looped ? world.length : 0),
        w,
        h,
      );
      project(
        segment.p2,
        state.playerX * ROAD_WIDTH - x - dx,
        playerY + CAMERA_HEIGHT,
        cameraZ - (looped ? world.length : 0),
        w,
        h,
      );
      x += dx;
      dx += segment.curve;

      if (segment.p1.camera.z <= CAMERA_DEPTH || segment.p2.screen.y >= segment.p1.screen.y || segment.p2.screen.y >= maxY) {
        continue;
      }
      this.drawSegment(segment, fog, track);
      visible.push({ segment, fog });
      maxY = segment.p2.screen.y;
    }

    for (let i = visible.length - 1; i >= 0; i--) {
      const { segment, fog } = visible[i];
      if (segment.p1.camera.z <= CAMERA_DEPTH) continue;
      for (const sprite of segment.sprites) {
        this.drawScenery(segment, sprite, fog, track, state.time);
      }
      for (const car of state.racers) {
        const carSeg = findSegment(world, car.z);
        if (carSeg.index !== segment.index) continue;
        const percent = percentRemaining(car.z, SEGMENT_LENGTH);
        const scale = interpolate(segment.p1.screen.scale, segment.p2.screen.scale, percent);
        const screenX = interpolate(segment.p1.screen.x, segment.p2.screen.x, percent);
        const screenY = interpolate(segment.p1.screen.y, segment.p2.screen.y, percent);
        this.drawCar(screenX + scale * car.x * ROAD_WIDTH * (w / 2), screenY, scale * (w / 2), car, fog, track, state.time);
      }
    }

    this.drawPlayer(state, w, h, track);
  }

  private drawSegment(segment: Segment, fog: number, track: TrackSpec) {
    const { ctx, width: w } = this;
    const p1 = segment.p1.screen;
    const p2 = segment.p2.screen;
    const grass = track.grass[segment.color];
    ctx.fillStyle = grass;
    ctx.fillRect(0, p2.y, w, p1.y - p2.y);

    const rumble1 = p1.w / Math.max(6, LANES * 2);
    const rumble2 = p2.w / Math.max(6, LANES * 2);
    const lane1 = p1.w / Math.max(32, LANES * 8);
    const lane2 = p2.w / Math.max(32, LANES * 8);
    const rumbleColor = track.rumble[segment.color];

    polygon(ctx, rumbleColor, [p1.x - p1.w - rumble1, p1.y, p1.x - p1.w, p1.y, p2.x - p2.w, p2.y, p2.x - p2.w - rumble2, p2.y]);
    polygon(ctx, rumbleColor, [p1.x + p1.w + rumble1, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x + p2.w + rumble2, p2.y]);
    polygon(ctx, track.road, [p1.x - p1.w, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x - p2.w, p2.y]);

    if (segment.color === 1) {
      for (let lane = 1; lane < LANES; lane++) {
        const l1 = p1.x - p1.w + (p1.w * 2 * lane) / LANES;
        const l2 = p2.x - p2.w + (p2.w * 2 * lane) / LANES;
        polygon(ctx, rgba(track.lane, 0.85), [l1 - lane1, p1.y, l1 + lane1, p1.y, l2 + lane2, p2.y, l2 - lane2, p2.y]);
      }
    }

    if (segment.index % 180 < 5) {
      const cells = 8;
      for (let i = 0; i < cells; i++) {
        if (i % 2 !== segment.color) continue;
        const a1 = p1.x - p1.w + (p1.w * 2 * i) / cells;
        const b1 = p1.x - p1.w + (p1.w * 2 * (i + 1)) / cells;
        const a2 = p2.x - p2.w + (p2.w * 2 * i) / cells;
        const b2 = p2.x - p2.w + (p2.w * 2 * (i + 1)) / cells;
        polygon(ctx, "#f5f5f7", [a1, p1.y, b1, p1.y, b2, p2.y, a2, p2.y]);
      }
    }

    if (fog < 1) {
      ctx.fillStyle = rgba(track.fog, 1 - fog);
      ctx.fillRect(0, p2.y, w, p1.y - p2.y + 1);
    }
  }

  private drawScenery(segment: Segment, sprite: Sprite, fog: number, track: TrackSpec, time: number) {
    const { ctx, height: h, width: w } = this;
    const scale = sprite.scale * segment.p1.screen.scale;
    const destW = spriteWidth(sprite.kind) * scale * (w / 2);
    const destH = spriteHeight(sprite.kind) * scale * (w / 2);
    if (destW < 1 || destW > w * 8) return;
    const x = segment.p1.screen.x + sprite.offset * segment.p1.screen.w - destW / 2;
    const y = segment.p1.screen.y - destH;
    const bottom = Math.min(segment.clip, segment.p1.screen.y);
    if (y > bottom || x > w + destW || x + destW < -destW) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 2, y - 2, destW + 4, Math.max(0, bottom - y) + 4);
    ctx.clip();
    ctx.globalAlpha = Math.max(0, fog);
    drawShape(ctx, sprite, x, y, destW, destH, track, time);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  private drawCar(
    x: number,
    y: number,
    scaleW: number,
    car: RenderCar,
    fog: number,
    track: TrackSpec,
    time: number,
  ) {
    const { ctx } = this;
    const w = Math.min(Math.max(scaleW * 0.055, 3), this.width * 0.32);
    const hgt = w * 0.62;
    if (x + w < 0 || x - w > this.width || y < -hgt) return;
    ctx.save();
    ctx.globalAlpha = car.ghost ? 0.36 * fog : fog;
    ctx.translate(x, y - hgt * 0.08);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.ellipse(0, hgt * 0.86, w * 0.52, hgt * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();

    if (car.ghost) {
      ctx.strokeStyle = "#8ff9ff";
      ctx.lineWidth = Math.max(1, w * 0.02);
      ctx.setLineDash([w * 0.08, w * 0.05]);
    }
    const body = car.color;
    polygon(ctx, rgba(body, car.ghost ? 0.15 : 1), [
      -w * 0.5, -hgt * 0.05,
      -w * 0.42, -hgt * 0.47,
      -w * 0.27, -hgt * 0.82,
      w * 0.27, -hgt * 0.82,
      w * 0.42, -hgt * 0.47,
      w * 0.5, -hgt * 0.05,
      w * 0.45, hgt * 0.2,
      -w * 0.45, hgt * 0.2,
    ]);
    ctx.setLineDash([]);
    polygon(ctx, car.ghost ? "rgba(140,230,255,0.25)" : "rgba(10,16,32,0.88)", [
      -w * 0.25, -hgt * 0.75,
      w * 0.25, -hgt * 0.75,
      w * 0.31, -hgt * 0.42,
      -w * 0.31, -hgt * 0.42,
    ]);
    polygon(ctx, car.ghost ? "rgba(200,255,255,0.2)" : rgba(body, 0.75), [
      -w * 0.31, -hgt * 0.4,
      w * 0.31, -hgt * 0.4,
      w * 0.42, hgt * 0.12,
      -w * 0.42, hgt * 0.12,
    ]);
    ctx.fillStyle = car.ghost ? "rgba(140,255,255,0.45)" : "#ff2b35";
    ctx.fillRect(-w * 0.41, -hgt * 0.02, w * 0.2, hgt * 0.14);
    ctx.fillRect(w * 0.21, -hgt * 0.02, w * 0.2, hgt * 0.14);
    ctx.fillStyle = car.ghost ? "rgba(255,255,255,0.3)" : "rgba(255,150,170,0.55)";
    ctx.fillRect(-w * 0.38, hgt * 0.05, w * 0.14, hgt * 0.05);
    ctx.fillRect(w * 0.24, hgt * 0.05, w * 0.14, hgt * 0.05);
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(-w * 0.52, hgt * 0.02, w * 0.09, hgt * 0.24);
    ctx.fillRect(w * 0.43, hgt * 0.02, w * 0.09, hgt * 0.24);
    if (car.boost && !car.ghost) {
      const flick = 0.7 + 0.3 * Math.sin(time * 40);
      ctx.fillStyle = `rgba(80,200,255,${0.8 * flick})`;
      ctx.beginPath();
      ctx.moveTo(-w * 0.22, hgt * 0.2);
      ctx.lineTo(0, hgt * (0.2 + 0.5 * flick));
      ctx.lineTo(w * 0.22, hgt * 0.2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    void track;
  }

  private drawPlayer(state: RenderState, w: number, h: number, track: TrackSpec) {
    const { ctx } = this;
    const carW = Math.min(w * 0.2, 250);
    const carH = carW * 0.62;
    const tilt = state.steer * 0.06 + (Math.random() - 0.5) * state.shake * 0.05;
    const baseY = h - carH * 0.52 - h * 0.035;
    ctx.save();
    ctx.translate(w / 2, baseY);
    ctx.rotate(tilt);
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.ellipse(0, carH * 0.5, carW * 0.47, carH * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    if (state.offroad) {
      ctx.fillStyle = "rgba(190,150,90,0.25)";
      ctx.fillRect(-carW * 0.6, carH * 0.35, carW * 1.2, carH * 0.2);
    }
    polygon(ctx, state.carColor, [
      -carW * 0.5, 0,
      -carW * 0.42, -carH * 0.42,
      -carW * 0.26, -carH * 0.76,
      carW * 0.26, -carH * 0.76,
      carW * 0.42, -carH * 0.42,
      carW * 0.5, 0,
      carW * 0.46, carH * 0.2,
      -carW * 0.46, carH * 0.2,
    ]);
    polygon(ctx, "rgba(10,16,32,0.92)", [
      -carW * 0.24, -carH * 0.69,
      carW * 0.24, -carH * 0.69,
      carW * 0.3, -carH * 0.4,
      -carW * 0.3, -carH * 0.4,
    ]);
    polygon(ctx, rgba(state.accent, 0.9), [-carW * 0.3, -carH * 0.38, carW * 0.3, -carH * 0.38, carW * 0.44, carH * 0.12, -carW * 0.44, carH * 0.12]);
    ctx.fillStyle = "#ff2b35";
    ctx.fillRect(-carW * 0.4, -carH * 0.04, carW * 0.2, carH * 0.15);
    ctx.fillRect(carW * 0.2, -carH * 0.04, carW * 0.2, carH * 0.15);
    ctx.fillStyle = "rgba(255,190,200,0.65)";
    ctx.fillRect(-carW * 0.37, carH * 0.02, carW * 0.14, carH * 0.05);
    ctx.fillRect(carW * 0.23, carH * 0.02, carW * 0.14, carH * 0.05);
    ctx.fillStyle = "#0b0d17";
    ctx.fillRect(-carW * 0.52, 0, carW * 0.1, carH * 0.25);
    ctx.fillRect(carW * 0.42, 0, carW * 0.1, carH * 0.25);
    if (state.boost > 0) {
      const flame = 0.6 + Math.random() * 0.5;
      const grad = ctx.createLinearGradient(0, carH * 0.15, 0, carH * 0.15 + carH * flame);
      grad.addColorStop(0, "rgba(255,255,255,0.95)");
      grad.addColorStop(0.3, "rgba(80,220,255,0.85)");
      grad.addColorStop(1, "rgba(90,60,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-carW * 0.22, carH * 0.16);
      ctx.lineTo(0, carH * (0.16 + 0.75 * flame));
      ctx.lineTo(carW * 0.22, carH * 0.16);
      ctx.fill();
    }
    ctx.restore();

    const shadow = ctx.createLinearGradient(0, h - h * 0.16, 0, h);
    shadow.addColorStop(0, "rgba(0,0,0,0)");
    shadow.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = shadow;
    ctx.fillRect(0, h - h * 0.16, w, h * 0.16);
    void track;
  }

  private drawParticles(state: RenderState) {
    if (!state.particleFx) return;
    const { ctx, width: w, height: h } = this;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const p of state.particles) {
      const t = p.life / p.maxLife;
      const px = w / 2 + p.x;
      const py = h - h * 0.11 + p.y;
      ctx.globalAlpha = Math.max(0, t) * (p.kind === "smoke" ? 0.35 : 0.9);
      ctx.fillStyle = p.color;
      if (p.kind === "smoke") {
        ctx.beginPath();
        ctx.arc(px, py, p.size * (1.6 - t), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(px, py, p.size * t, p.size * t * 0.5);
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  private drawSpeedLines(state: RenderState) {
    const { ctx, width: w, height: h } = this;
    const intensity = Math.min(1, (state.speed - 210) / 120 + state.boost * 0.5);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(180,225,255,${0.12 * intensity})`;
    ctx.lineWidth = 1.5;
    const cx = w / 2;
    const cy = h * 0.44;
    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2 + state.time * 0.12;
      const r1 = w * (0.24 + ((i * 7) % 5) * 0.03);
      const r2 = r1 + w * (0.05 + 0.08 * intensity);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1 * 0.65);
      ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2 * 0.65);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawVignette(state: RenderState) {
    const { ctx, width: w, height: h } = this;
    const grad = ctx.createRadialGradient(w / 2, h * 0.48, h * 0.3, w / 2, h * 0.48, h * 0.95);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.5)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    if (state.quality === "high") {
      ctx.fillStyle = "rgba(255,255,255,0.018)";
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
      if (state.offroad) {
        ctx.fillStyle = "rgba(255,140,60,0.05)";
        ctx.fillRect(0, 0, w, h);
      }
    }
  }
}

function hScale(h: number, v: number) {
  return h * v;
}

function spriteWidth(kind: Sprite["kind"]) {
  switch (kind) {
    case "city": return 130;
    case "arch": return 260;
    case "sign": return 110;
    case "neon": return 120;
    case "palm": return 130;
    case "pine": return 110;
    case "snow": return 110;
    case "cactus": return 90;
    case "rock": return 120;
    case "lava": return 120;
  }
}

function spriteHeight(kind: Sprite["kind"]) {
  switch (kind) {
    case "city": return 260;
    case "arch": return 110;
    case "sign": return 120;
    case "neon": return 150;
    case "palm": return 250;
    case "pine": return 210;
    case "snow": return 200;
    case "cactus": return 140;
    case "rock": return 90;
    case "lava": return 45;
  }
}

function drawShape(
  ctx: CanvasRenderingContext2D,
  sprite: Sprite,
  x: number,
  y: number,
  w: number,
  h: number,
  track: TrackSpec,
  time: number,
) {
  switch (sprite.kind) {
    case "palm": {
      ctx.strokeStyle = "#5c3a21";
      ctx.lineWidth = Math.max(1, w * 0.08);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y + h);
      ctx.quadraticCurveTo(x + w * (0.45 + sprite.variant * 0.04), y + h * 0.55, x + w * 0.55, y + h * 0.32);
      ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        ctx.strokeStyle = i % 2 ? "#1f8f5c" : "#2eb676";
        ctx.lineWidth = Math.max(1, w * 0.09);
        ctx.beginPath();
        ctx.moveTo(x + w * 0.55, y + h * 0.3);
        ctx.quadraticCurveTo(
          x + w * 0.55 + Math.cos(a) * w * 0.45,
          y + h * 0.22 + Math.sin(a) * h * 0.1,
          x + w * 0.55 + Math.cos(a) * w * 0.62,
          y + h * 0.32 + Math.sin(a) * h * 0.22,
        );
        ctx.stroke();
      }
      break;
    }
    case "pine":
    case "snow": {
      const trunk = sprite.kind === "snow" ? "#4d3b2f" : "#4a3120";
      ctx.fillStyle = trunk;
      ctx.fillRect(x + w * 0.46, y + h * 0.78, w * 0.08, h * 0.22);
      for (let i = 0; i < 3; i++) {
        const top = y + h * (0.04 + i * 0.24);
        const bottom = top + h * 0.4;
        polygon(ctx, sprite.kind === "snow" ? ["#e8f6ff", "#cfe7f2"][i % 2] : ["#145a3b", "#0e4630"][i % 2], [
          x + w * 0.5, top,
          x + w * (0.05 + i * 0.02), bottom,
          x + w * (0.95 - i * 0.02), bottom,
        ]);
      }
      break;
    }
    case "city": {
      const hgt = h * (0.75 + sprite.variant * 0.08);
      ctx.fillStyle = track.theme === "night" ? "#131b38" : "#5b5a72";
      ctx.fillRect(x + w * 0.15, y + h - hgt, w * 0.7, hgt);
      ctx.fillStyle = track.theme === "night" ? "#0d1330" : "#4a4a60";
      ctx.fillRect(x + w * 0.5, y + h - hgt * 0.75, w * 0.35, hgt * 0.75);
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 4; col++) {
          const lit = track.theme === "night" ? (row * 3 + col * sprite.variant) % 3 !== 0 : (row + col) % 2 === 0;
          ctx.fillStyle = lit ? (row % 3 === 0 ? "rgba(0,229,255,0.85)" : "rgba(255,214,110,0.7)") : "rgba(10,15,30,0.7)";
          ctx.fillRect(x + w * (0.22 + col * 0.15), y + h - hgt + h * 0.06 + row * hgt * 0.1, w * 0.07, hgt * 0.045);
        }
      }
      break;
    }
    case "cactus": {
      ctx.fillStyle = "#2f7d4d";
      ctx.fillRect(x + w * 0.42, y + h * 0.2, w * 0.16, h * 0.8);
      ctx.fillRect(x + w * 0.2, y + h * 0.45, w * 0.25, w * 0.14);
      ctx.fillRect(x + w * 0.2, y + h * 0.3, w * 0.12, h * 0.22);
      ctx.fillRect(x + w * 0.58, y + h * 0.55, w * 0.25, w * 0.14);
      ctx.fillRect(x + w * 0.71, y + h * 0.38, w * 0.12, h * 0.22);
      break;
    }
    case "rock": {
      polygon(ctx, "#4c3b34", [x, y + h, x + w * 0.18, y + h * 0.35, x + w * 0.5, y, x + w * 0.72, y + h * 0.42, x + w, y + h]);
      polygon(ctx, "rgba(255,100,50,0.35)", [x + w * 0.5, y, x + w * 0.72, y + h * 0.42, x + w * 0.56, y + h * 0.38]);
      break;
    }
    case "lava": {
      const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w * 0.7);
      glow.addColorStop(0, "rgba(255,220,100,0.95)");
      glow.addColorStop(0.4, "rgba(255,80,20,0.65)");
      glow.addColorStop(1, "rgba(255,50,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - w * 0.3, y - h * 0.6, w * 1.6, h * 2.2);
      break;
    }
    case "sign":
    case "neon": {
      const neon = sprite.kind === "neon";
      ctx.fillStyle = "#1a1c2c";
      ctx.fillRect(x + w * 0.47, y + h * 0.6, w * 0.06, h * 0.4);
      const bx = x + w * 0.08;
      const by = y + h * 0.08;
      const bw = w * 0.84;
      const bh = h * 0.55;
      ctx.fillStyle = neon ? "#0b0d1c" : "#20243a";
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = neon ? (sprite.variant % 2 ? "#ff2fb3" : "#00e5ff") : "#ffd400";
      ctx.lineWidth = Math.max(1, w * 0.025);
      ctx.strokeRect(bx, by, bw, bh);
      if (neon) {
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = w * 0.1;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.shadowBlur = 0;
      }
      ctx.fillStyle = neon ? "#d8faff" : "#ffe9a8";
      ctx.font = `bold ${Math.max(4, h * 0.12)}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(["TURBO", "APEX", "NITRO", "SHIFT"][sprite.variant % 4], bx + bw / 2, by + bh * 0.55);
      ctx.textAlign = "left";
      break;
    }
    case "arch": {
      ctx.fillStyle = "#242838";
      ctx.fillRect(x + w * 0.1, y + h * 0.25, w * 0.12, h * 0.75);
      ctx.fillRect(x + w * 0.78, y + h * 0.25, w * 0.12, h * 0.75);
      ctx.fillRect(x + w * 0.1, y + h * 0.2, w * 0.8, h * 0.22);
      ctx.fillStyle = track.theme === "night" ? "#00e5ff" : "#ff3b6b";
      ctx.fillRect(x + w * 0.1, y + h * 0.2, w * 0.8, h * 0.04);
      ctx.fillStyle = "#f5f5f7";
      ctx.font = `bold ${Math.max(4, h * 0.1)}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("APEX CIRCUIT", x + w / 2, y + h * 0.36);
      ctx.textAlign = "left";
      void time;
      break;
    }
  }
}

export function drawMinimap(canvas: HTMLCanvasElement, world: World, position: number, racers: RenderCar[]) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const pts: { x: number; y: number }[] = [];
  let heading = 0;
  let px = w / 2;
  let py = h / 2;
  const step = 22;
  for (let i = 0; i < world.segments.length; i += step) {
    heading += world.segments[i].curve * 0.012;
    px += Math.sin(heading) * step * 0.34;
    py -= Math.cos(heading) * step * 0.34;
    pts.push({ x: px, y: py });
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const scale = Math.min((w - 12) / spanX, (h - 12) / spanY);
  const ox = (w - spanX * scale) / 2 - minX * scale;
  const oy = (h - spanY * scale) / 2 - minY * scale;
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = p.x * scale + ox;
    const y = p.y * scale + oy;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const playerSeg = Math.floor((((position % world.length) + world.length) % world.length) / SEGMENT_LENGTH);
  const marker = pts[Math.floor(playerSeg / step)] ?? pts[0];
  ctx.fillStyle = "#ff3b6b";
  ctx.beginPath();
  ctx.arc(marker.x * scale + ox, marker.y * scale + oy, 3.5, 0, Math.PI * 2);
  ctx.fill();
  void racers;
}

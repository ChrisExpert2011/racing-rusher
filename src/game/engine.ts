import { AI_NAMES, getCar } from "./data";
import type { CarSpec, Difficulty, GameMode, KeyState, Settings, TrackSpec } from "./types";
import type { Particle, RenderCar } from "./render";
import { buildWorld, findSegment, overlap, type World } from "./world";

export interface Telemetry {
  speed: number;
  maxSpeed: number;
  gear: number;
  rpm: number;
  lap: number;
  totalLaps: number;
  position: number;
  totalRacers: number;
  time: number;
  lapTime: number;
  bestLap: number;
  lastLap: number;
  progress: number;
  boost: number;
  health: number;
  offroad: boolean;
  countdown: number;
  finished: boolean;
  collisions: number;
  delta: number;
  opponents: { name: string; color: string; gap: number; position: number }[];
  trackName: string;
  mode: GameMode;
  distance: number;
}

export interface RaceResultData {
  position: number;
  total: number;
  time: number;
  bestLap: number;
  trackId: string;
  mode: GameMode;
  finished: boolean;
  distance: number;
  collisions: number;
}

interface RacerRuntime {
  id: string;
  name: string;
  color: string;
  z: number;
  x: number;
  speed: number;
  skill: number;
  laneTarget: number;
  phase: number;
  isPlayer: boolean;
  finished: boolean;
  finishTime: number;
  lap: number;
  car: CarSpec;
}

export interface RaceConfig {
  mode: GameMode;
  track: TrackSpec;
  car: CarSpec;
  difficulty: Difficulty;
  settings: Settings;
  ghostTime?: number;
  opponentColor?: string;
}

const DIFF_MULT: Record<Difficulty, number> = { rookie: 0.86, pro: 0.94, legend: 1.02 };

export class RaceEngine {
  world: World;
  racers: RacerRuntime[] = [];
  particles: Particle[] = [];
  keys: KeyState = {};
  time = 0;
  countdown = 3.8;
  finishTime = 0;
  finished = false;
  health = 3;
  collisions = 0;
  shake = 0;
  offroad = false;
  boost = 100;
  boostActive = false;
  steer = 0;
  position = 1;
  lastLap = 0;
  bestLap = 0;
  lapStartTime = 0;
  playerLap = 1;
  totalLaps: number;
  distance = 0;
  delta = 0;

  private raf = 0;
  private lastFrame = 0;
  private emitTimer = 0;
  private contactCooldown = 0;
  private running = false;
  private paused = false;
  private started = false;
  private ghostZ = -999999;
  private readonly player: RacerRuntime;

  constructor(
    private config: RaceConfig,
    private renderFrame: (state: Parameters<import("./render").RoadRenderer["render"]>[0]) => void,
    private onTelemetry: (t: Telemetry) => void,
    private onFinish: (r: RaceResultData) => void,
    private onSound: (event: "beep" | "go" | "crash" | "lap" | "finish" | "boost") => void,
  ) {
    this.world = buildWorld(config.track);
    this.totalLaps = config.mode === "timeTrial" ? 3 : config.mode === "championship" ? 2 : config.track.laps;
    const playerColor = config.opponentColor ?? config.car.colors[0];
    this.player = {
      id: "player",
      name: "YOU",
      color: playerColor,
      z: 0,
      x: 0,
      speed: 0,
      skill: 1,
      laneTarget: 0,
      phase: 0,
      isPlayer: true,
      finished: false,
      finishTime: 0,
      lap: 1,
      car: config.car,
    };
    this.racers.push(this.player);
    if (config.mode === "arcade" || config.mode === "championship") this.spawnOpponents();
    if (config.mode === "survival") this.spawnTraffic();
  }

  private spawnOpponents() {
    const count = this.config.mode === "championship" ? 5 : 5;
    for (let i = 0; i < count; i++) {
      const skill = 0.78 + i * 0.045 + (this.config.difficulty === "legend" ? 0.08 : 0);
      const car = getCar(["vortex", "phantom", "inferno", "aurora", "titan"][i % 5]);
      this.racers.push({
        id: `ai-${i}`,
        name: AI_NAMES[i % AI_NAMES.length],
        color: car.colors[i % car.colors.length],
        z: 450 + i * 520,
        x: (i % 3) - 1 + 0.15,
        speed: 0,
        skill,
        laneTarget: (i % 3) - 1,
        phase: i * 1.7,
        isPlayer: false,
        finished: false,
        finishTime: 0,
        lap: 1,
        car,
      });
    }
  }

  private spawnTraffic() {
    for (let i = 0; i < 7; i++) {
      const car = getCar(["vortex", "phantom", "inferno", "aurora", "titan"][i % 5]);
      this.racers.push({
        id: `traffic-${i}`,
        name: "TRAFFIC",
        color: car.colors[i % car.colors.length],
        z: 1800 + i * 1600,
        x: (i % 3) - 1,
        speed: 120 + (i % 3) * 25,
        skill: 0.55,
        laneTarget: (i % 3) - 1,
        phase: i * 2.1,
        isPlayer: false,
        finished: false,
        finishTime: 0,
        lap: 1,
        car,
      });
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastFrame = performance.now();
    this.emit();
    this.raf = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.keys = {};
    if (!paused) this.lastFrame = performance.now();
  }

  get isPaused() {
    return this.paused;
  }

  setKey(code: string, down: boolean) {
    this.keys[code] = down;
  }

  clearKeys() {
    this.keys = {};
  }

  getRenderState() {
    const renderCars: RenderCar[] = this.racers
      .filter((r) => !r.isPlayer)
      .map((r) => ({ id: r.id, z: r.z, x: r.x, color: r.color, isPlayer: false, boost: false }));
    if (this.config.mode === "timeTrial" && this.config.ghostTime && this.config.settings.showGhost) {
      renderCars.push({ id: "ghost", z: this.ghostZ, x: 0, color: "#8ff9ff", isPlayer: false, ghost: true });
    }
    const seg = findSegment(this.world, this.player.z);
    return {
      world: this.world,
      position: this.player.z,
      playerX: this.player.x,
      speed: this.player.speed,
      steer: this.steer,
      time: this.time,
      racers: renderCars,
      particles: this.particles,
      shake: this.shake,
      boost: this.boostActive ? 1 : 0,
      offroad: this.offroad,
      carColor: this.player.color,
      accent: this.config.car.accent,
      drawDistance: this.config.settings.quality === "low" ? 130 : this.config.settings.quality === "medium" ? 190 : 260,
      fogDensity: this.config.track.theme === "night" || this.config.track.theme === "volcano" ? 4 : 5,
      quality: this.config.settings.quality,
      cameraShake: this.config.settings.cameraShake,
      particleFx: this.config.settings.particleFx,
      countdown: this.countdown,
    };
  }

  getSnapshot() {
    return { world: this.world, playerZ: this.player.z, racers: this.racers };
  }

  private loop = (now: number) => {
    if (!this.running) return;
    const dt = Math.min(0.05, Math.max(0, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    if (!this.paused) this.update(dt);
    this.renderFrame(this.getRenderState());
    this.emitTimer += dt;
    if (this.emitTimer > 0.08) {
      this.emitTimer = 0;
      this.emit();
    }
    if (this.running) this.raf = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    if (this.finished) {
      this.shake = Math.max(0, this.shake - dt * 2);
      this.updateParticles(dt);
      return;
    }
    if (!this.started) {
      const prev = Math.ceil(this.countdown);
      this.countdown -= dt;
      const now = Math.ceil(this.countdown);
      if (now !== prev && now >= 1 && now <= 3) this.onSound("beep");
      if (this.countdown <= 0) {
        this.countdown = 0;
        this.started = true;
        this.onSound("go");
      }
      this.renderFrame(this.getRenderState());
      return;
    }

    this.time += dt;
    this.contactCooldown = Math.max(0, this.contactCooldown - dt);
    this.shake = Math.max(0, this.shake - dt * 2.6);
    this.updatePlayer(dt);
    this.updateAI(dt);
    this.updateGhost();
    this.checkCollisions();
    this.updateParticles(dt);
    this.updateEvents(dt);
    this.updatePosition();
  }

  private updatePlayer(dt: number) {
    const car = this.config.car;
    const up = this.keys.ArrowUp || this.keys.KeyW;
    const down = this.keys.ArrowDown || this.keys.KeyS;
    const left = this.keys.ArrowLeft || this.keys.KeyA;
    const right = this.keys.ArrowRight || this.keys.KeyD;
    const wantsBoost = !!(this.keys.ShiftLeft || this.keys.ShiftRight || this.keys.Space);

    this.boostActive = wantsBoost && this.boost > 1 && this.player.speed > 40;
    if (this.boostActive) {
      this.boost = Math.max(0, this.boost - 26 * dt);
      if (Math.random() < 0.25) this.spawnParticle("boost");
      this.onSound("boost");
    } else {
      this.boost = Math.min(100, this.boost + 6.5 * dt);
    }

    const ratio = this.player.speed / car.topSpeed;
    if (up) {
      const accel = car.accel * (1.15 - ratio * 0.9) * (this.boostActive ? 1.55 : 1);
      this.player.speed += accel * dt * 3.6;
    } else {
      this.player.speed -= (7 + ratio * 9) * dt * 3.6;
    }
    if (down) this.player.speed -= car.brake * dt * 3.2;
    this.player.speed = Math.max(0, Math.min(car.topSpeed * (this.boostActive ? 1.16 : 1), this.player.speed));

    const steerInput = (left ? -1 : 0) + (right ? 1 : 0);
    const dir = this.config.settings.invertedSteering ? -steerInput : steerInput;
    this.steer += (dir - this.steer) * Math.min(1, dt * 8);
    const seg = findSegment(this.world, this.player.z);
    const grip = car.grip * (this.offroad ? 0.55 : 1);
    this.player.x += this.steer * car.handling * dt * (0.45 + ratio * 0.7);
    this.player.x -= seg.curve * ratio * ratio * dt * 0.26 / grip;
    this.player.x = Math.max(-1.9, Math.min(1.9, this.player.x));
    this.offroad = Math.abs(this.player.x) > 1;
    if (this.offroad) {
      this.player.speed = Math.max(0, this.player.speed - 42 * dt);
      this.shake = Math.max(this.shake, 0.35);
      if (Math.random() < 0.7) this.spawnParticle("smoke");
    }

    this.player.z += this.player.speed * 40 * dt;
    this.distance = this.player.z / 1000;
  }

  private updateAI(dt: number) {
    const diff = DIFF_MULT[this.config.difficulty];
    for (const ai of this.racers) {
      if (ai.isPlayer || ai.finished) continue;
      const seg = findSegment(this.world, ai.z);
      const curvePenalty = 1 - Math.min(0.42, Math.abs(seg.curve) * 0.1);
      const survivalRise = this.config.mode === "survival" ? Math.min(1.25, 1 + this.time / 140) : 1;
      const target = ai.car.topSpeed * (0.62 + ai.skill * 0.36) * diff * curvePenalty * survivalRise;
      ai.speed += (target - ai.speed) * Math.min(1, dt * (this.config.mode === "survival" ? 0.5 : 1.4));
      ai.z += ai.speed * 40 * dt;
      ai.x += (ai.laneTarget - ai.x) * Math.min(1, dt * 1.1) + Math.sin(this.time * 0.6 + ai.phase) * dt * 0.045;
      ai.x = Math.max(-0.85, Math.min(0.85, ai.x));

      if (ai.z - this.player.z > this.world.length * 0.9 && this.config.mode === "survival") {
        ai.z = this.player.z + 2200 + Math.random() * 4000;
        ai.speed = 130 + Math.random() * 60;
      }
      if (ai.z - this.player.z > this.world.length * 1.5 && this.config.mode !== "survival") {
        ai.z -= this.world.length;
      }
    }
  }

  private updateGhost() {
    if (!this.config.ghostTime) return;
    const lapProgress = Math.min(1, (this.time % this.config.ghostTime) / this.config.ghostTime);
    const lapIndex = Math.floor(this.time / this.config.ghostTime);
    this.ghostZ = lapIndex * this.world.length + lapProgress * this.world.length;
    const expected = lapProgress * this.config.ghostTime;
    this.delta = this.time % this.config.ghostTime - expected;
    const playerProgress = (this.player.z % this.world.length) / this.world.length;
    this.delta = Math.abs(playerProgress - lapProgress) > 0.5 ? 0 : this.delta;
  }

  private checkCollisions() {
    if (this.contactCooldown > 0 || this.config.mode === "timeTrial") return;
    for (const ai of this.racers) {
      if (ai.isPlayer) continue;
      if (Math.abs(ai.z - this.player.z) < 260 && overlap(this.player.x, 0.55, ai.x, 0.55, 1)) {
        this.contactCooldown = 1.2;
        this.player.speed *= 0.62;
        ai.speed *= 0.78;
        this.player.x += (this.player.x - ai.x) * 0.35;
        this.shake = 1;
        this.collisions++;
        if (this.config.mode === "survival") this.health--;
        for (let i = 0; i < 14; i++) this.spawnParticle("spark");
        this.onSound("crash");
        break;
      }
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.kind === "spark" ? 220 : -20) * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    if (this.particles.length > 180) this.particles.splice(0, this.particles.length - 180);
  }

  private spawnParticle(kind: Particle["kind"]) {
    const color = kind === "spark" ? "#ffcf6b" : kind === "boost" ? "#5ce1ff" : "#8a8a94";
    this.particles.push({
      x: (Math.random() - 0.5) * 90,
      y: (Math.random() - 0.5) * 12,
      vx: (Math.random() - 0.5) * (kind === "spark" ? 260 : 60),
      vy: kind === "spark" ? -120 - Math.random() * 140 : -30 - Math.random() * 60,
      life: 0.35 + Math.random() * (kind === "smoke" ? 0.8 : 0.4),
      maxLife: 0.8,
      color,
      size: kind === "smoke" ? 8 + Math.random() * 14 : 3 + Math.random() * 4,
      kind,
    });
  }

  private updateEvents(dt: number) {
    const newLap = Math.floor(this.player.z / this.world.length) + 1;
    if (newLap > this.playerLap && this.config.mode !== "survival") {
      const lapTime = this.time - this.lapStartTime;
      this.lastLap = lapTime;
      this.bestLap = this.bestLap === 0 ? lapTime : Math.min(this.bestLap, lapTime);
      this.lapStartTime = this.time;
      this.playerLap = newLap;
      this.onSound("lap");
      if (newLap > this.totalLaps) this.finish(true);
    }
    for (const ai of this.racers) {
      if (!ai.isPlayer && !ai.finished && Math.floor(ai.z / this.world.length) + 1 > this.totalLaps && this.config.mode !== "survival") {
        ai.finished = true;
        ai.finishTime = this.time;
      }
    }
    if (this.config.mode === "survival" && this.health <= 0) this.finish(false);
    void dt;
  }

  private updatePosition() {
    const order = [...this.racers].sort((a, b) => b.z - a.z);
    this.position = order.indexOf(this.player) + 1;
  }

  private finish(completed: boolean) {
    if (this.finished) return;
    this.finished = true;
    this.finishTime = this.time;
    this.onSound("finish");
    this.onFinish({
      position: this.position,
      total: this.racers.length,
      time: this.time,
      bestLap: this.bestLap || this.time,
      trackId: this.config.track.id,
      mode: this.config.mode,
      finished: completed,
      distance: this.distance,
      collisions: this.collisions,
    });
  }

  private emit() {
    const sorted = [...this.racers].sort((a, b) => b.z - a.z);
    this.onTelemetry({
      speed: this.player.speed,
      maxSpeed: this.config.car.topSpeed,
      gear: Math.min(6, Math.max(1, Math.floor(this.player.speed / (this.config.car.topSpeed / 6)) + 1)),
      rpm: Math.min(1, (this.player.speed % (this.config.car.topSpeed / 6)) / (this.config.car.topSpeed / 6) + 0.15),
      lap: Math.min(this.playerLap, this.totalLaps),
      totalLaps: this.totalLaps,
      position: this.position,
      totalRacers: this.racers.length,
      time: this.time,
      lapTime: this.time - this.lapStartTime,
      bestLap: this.bestLap,
      lastLap: this.lastLap,
      progress: (this.player.z % this.world.length) / this.world.length,
      boost: this.boost,
      health: this.health,
      offroad: this.offroad,
      countdown: this.countdown,
      finished: this.finished,
      collisions: this.collisions,
      delta: this.delta,
      opponents: sorted
        .filter((r) => !r.isPlayer)
        .slice(0, 6)
        .map((r, i) => ({
          name: r.name,
          color: r.color,
          gap: (r.z - this.player.z) / 1000,
          position: i + 1,
        })),
      trackName: this.config.track.name,
      mode: this.config.mode,
      distance: this.distance,
    });
  }
}

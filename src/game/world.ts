import type { TrackSpec } from "./types";

export const SEGMENT_LENGTH = 200;
export const ROAD_WIDTH = 2000;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Sprite {
  kind: "palm" | "pine" | "city" | "cactus" | "rock" | "snow" | "sign" | "arch" | "lava" | "neon";
  offset: number;
  scale: number;
  variant: number;
  color?: string;
}

export interface Segment {
  index: number;
  p1: { world: Vec3; camera: Vec3; screen: { x: number; y: number; w: number; scale: number } };
  p2: { world: Vec3; camera: Vec3; screen: { x: number; y: number; w: number; scale: number } };
  curve: number;
  color: number;
  sprites: Sprite[];
  cars: number[];
  clip: number;
}

export interface World {
  segments: Segment[];
  length: number;
  track: TrackSpec;
}

export function createPoint(z: number, y: number) {
  return {
    world: { x: 0, y, z },
    camera: { x: 0, y: 0, z: 0 },
    screen: { x: 0, y: 0, w: 0, scale: 0 },
  };
}

export function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const SCENERY_MAP: Record<string, Sprite["kind"]> = {
  palm: "palm",
  pine: "pine",
  city: "city",
  cactus: "cactus",
  rock: "rock",
  snow: "snow",
};

export function buildWorld(track: TrackSpec): World {
  const rand = seededRandom(hashString(track.id));
  const segments: Segment[] = [];
  const curveFactor = track.curves;
  const hillFactor = track.hills;

  const addSegment = (curve: number, y: number) => {
    const n = segments.length;
    segments.push({
      index: n,
      p1: createPoint(n * SEGMENT_LENGTH, segments.length ? segments[n - 1].p2.world.y : 0),
      p2: createPoint((n + 1) * SEGMENT_LENGTH, y),
      curve,
      color: Math.floor(n / 3) % 2,
      sprites: [],
      cars: [],
      clip: 0,
    });
  };

  const addRoad = (enter: number, hold: number, leave: number, curve: number, y: number) => {
    const startY = segments.length ? segments[segments.length - 1].p2.world.y : 0;
    const endY = startY + y * hillFactor;
    const total = enter + hold + leave;
    for (let i = 0; i < enter; i++) addSegment(easeIn(0, curve, i / enter), easeInOut(startY, endY, i / total));
    for (let i = 0; i < hold; i++) addSegment(curve, easeInOut(startY, endY, (enter + i) / total));
    for (let i = 0; i < leave; i++) addSegment(easeInOut(curve, 0, i / leave), easeInOut(startY, endY, (enter + hold + i) / total));
  };

  const straight = (n: number, y = 0) => addRoad(n, n, n, 0, y);
  const curve = (n: number, dir: number, y = 0, strength = 1) =>
    addRoad(n, n, n, dir * strength * 2.4 * curveFactor, y);
  const hill = (n: number, height: number) => addRoad(n, n, n, 0, height * 900);

  straight(30);
  curve(55, 0.6, 0, 0.7);
  straight(40, 320);
  curve(45, -1, -260, 0.9);
  hill(60, 1.2);
  curve(70, 1, 400, 0.8);
  straight(35);
  curve(30, -0.55, -200, 1.1);
  curve(30, 0.55, 180, 1.1);
  straight(50, 500);
  curve(65, -0.9, -300, 0.85);
  hill(50, -1.1);
  curve(55, 0.75, 220, 1);
  straight(45);
  curve(40, -1.2, -180, 1.2);
  curve(40, 1.2, 180, 1.2);
  straight(60, 650);
  curve(80, 0.5, -400, 0.6);
  hill(70, 1.4);
  curve(45, -0.8, 260, 0.9);
  straight(40);
  curve(50, 1, -200, 1.05);
  curve(50, -1, 200, 1.05);
  straight(70, -450);
  curve(60, 0.7, 320, 0.8);
  hill(55, -1.2);
  curve(45, -0.65, -200, 0.9);
  straight(40);

  while (segments.length < 1100) {
    const r = rand();
    if (r < 0.3) straight(20 + Math.floor(rand() * 25), (rand() - 0.5) * 500);
    else if (r < 0.7) curve(25 + Math.floor(rand() * 25), rand() > 0.5 ? 1 : -1, (rand() - 0.5) * 500, 0.5 + rand() * 0.8);
    else hill(25 + Math.floor(rand() * 20), (rand() > 0.5 ? 1 : -1) * (0.6 + rand()));
  }

  const sceneryKind = SCENERY_MAP[track.scenery] ?? "pine";
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    const isStraight = Math.abs(segment.curve) < 0.15;
    if (i % (isStraight ? 9 : 14) === 0) {
      const side = rand() > 0.5 ? 1 : -1;
      segment.sprites.push({
        kind: sceneryKind,
        offset: side * (1.25 + rand() * 2.1),
        scale: 0.75 + rand() * 0.8,
        variant: Math.floor(rand() * 3),
      });
      if (rand() > 0.45) {
        segment.sprites.push({
          kind: sceneryKind,
          offset: -side * (1.3 + rand() * 2.3),
          scale: 0.7 + rand() * 0.85,
          variant: Math.floor(rand() * 3),
        });
      }
    }
    if (i % 90 === 30 && isStraight) {
      segment.sprites.push({ kind: "arch", offset: 0, scale: 1, variant: 0 });
    }
    if (i % 140 === 70) {
      const side = rand() > 0.5 ? 1 : -1;
      segment.sprites.push({
        kind: track.theme === "night" || track.theme === "volcano" ? "neon" : "sign",
        offset: side * 1.55,
        scale: 0.9 + rand() * 0.4,
        variant: Math.floor(rand() * 4),
      });
    }
    if (track.theme === "volcano" && i % 12 === 4) {
      segment.sprites.push({
        kind: "lava",
        offset: (rand() > 0.5 ? 1 : -1) * (1.5 + rand()),
        scale: 0.6 + rand() * 0.6,
        variant: 0,
      });
    }
  }

  return { segments, length: segments.length * SEGMENT_LENGTH, track };
}

function easeIn(a: number, b: number, percent: number) {
  return a + (b - a) * Math.pow(percent, 2);
}

function easeInOut(a: number, b: number, percent: number) {
  return a + (b - a) * (-Math.cos(percent * Math.PI) / 2 + 0.5);
}

export function findSegment(world: World, z: number): Segment {
  const wrapped = ((z % world.length) + world.length) % world.length;
  return world.segments[Math.floor(wrapped / SEGMENT_LENGTH)];
}

export function percentRemaining(n: number, total: number) {
  return (n % total) / total;
}

export function interpolate(a: number, b: number, percent: number) {
  return a + (b - a) * percent;
}

export function overlap(x1: number, w1: number, x2: number, w2: number, percent = 1) {
  const half1 = (w1 * percent) / 2;
  const half2 = (w2 * percent) / 2;
  return !((x1 + half1 < x2 - half2) || (x1 - half1 > x2 + half2));
}

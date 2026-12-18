import type { CarSpec, Difficulty, GameMode, Progress, Settings, TrackSpec } from "./types";
import type { RaceResultData } from "./engine";

export const CARS: CarSpec[] = [
  {
    id: "vortex",
    name: "Vortex GT",
    manufacturer: "Apex Motors",
    description: "Balanced and forgiving. The perfect first machine for the asphalt.",
    topSpeed: 268,
    accel: 32,
    handling: 4.6,
    grip: 0.86,
    brake: 62,
    colors: ["#ff3b6b", "#ff9f1c", "#38e8ff", "#b56cff"],
    accent: "#ff3b6b",
    price: 0,
    stats: { speed: 62, acceleration: 66, handling: 72 },
  },
  {
    id: "phantom",
    name: "Phantom R",
    manufacturer: "Kuro Industries",
    description: "A midnight silhouette with surgical cornering and brutal grip.",
    topSpeed: 292,
    accel: 36,
    handling: 5.4,
    grip: 0.94,
    brake: 70,
    colors: ["#7c5cff", "#00e5ff", "#ff2fb3", "#f4f4f4"],
    accent: "#7c5cff",
    price: 12000,
    stats: { speed: 74, acceleration: 72, handling: 88 },
  },
  {
    id: "inferno",
    name: "Inferno V12",
    manufacturer: "Rosso Corse",
    description: "A thunderous V12 built for endless straights and brave souls.",
    topSpeed: 328,
    accel: 34,
    handling: 3.9,
    grip: 0.78,
    brake: 58,
    colors: ["#ff2d2d", "#ffb300", "#2b2b35", "#e9e9ef"],
    accent: "#ff4b2b",
    price: 24000,
    stats: { speed: 96, acceleration: 80, handling: 54 },
  },
  {
    id: "aurora",
    name: "Aurora E-X",
    manufacturer: "Nordvolt",
    description: "Silent electric fury. Instant torque and a laser-sharp chassis.",
    topSpeed: 306,
    accel: 46,
    handling: 5.8,
    grip: 0.97,
    brake: 78,
    colors: ["#26ffc3", "#3aa0ff", "#c8ff3a", "#ffffff"],
    accent: "#26ffc3",
    price: 36000,
    stats: { speed: 84, acceleration: 98, handling: 92 },
  },
  {
    id: "titan",
    name: "Titan X9",
    manufacturer: "Ironclad",
    description: "An absolute monster. Unstable at the limit, unbeatable in a straight line.",
    topSpeed: 352,
    accel: 40,
    handling: 3.4,
    grip: 0.72,
    brake: 54,
    colors: ["#ffd400", "#ff6a00", "#1e2430", "#9dff3c"],
    accent: "#ffd400",
    price: 60000,
    stats: { speed: 100, acceleration: 90, handling: 40 },
  },
];

export const TRACKS: TrackSpec[] = [
  {
    id: "coast",
    name: "Neon Coast",
    location: "Pacific Shore · USA",
    description: "Sunset palms, ocean air and sweeping bends along the shoreline.",
    laps: 3,
    difficulty: "rookie",
    curves: 0.75,
    hills: 0.35,
    length: 6200,
    theme: "sunset",
    sky: ["#2b1055", "#ff7a59", "#ffcf6b"],
    fog: "#f9a06b",
    road: "#31323e",
    grass: ["#1c6b57", "#195a4b"],
    rumble: ["#ff4d6d", "#fff2e9"],
    lane: "#e8e8f0",
    sun: "#ffd98a",
    scenery: "palm",
  },
  {
    id: "midnight",
    name: "Midnight Circuit",
    location: "Neo Tokyo · Japan",
    description: "A rain-slick night run beneath a skyline of electric billboards.",
    laps: 3,
    difficulty: "pro",
    curves: 0.9,
    hills: 0.2,
    length: 7400,
    theme: "night",
    sky: ["#050616", "#131a45", "#2b2f6b"],
    fog: "#0e1436",
    road: "#1d2130",
    grass: ["#10182b", "#0c1324"],
    rumble: ["#00e5ff", "#ff2fb3"],
    lane: "#a9d8ff",
    sun: "#7ab8ff",
    scenery: "city",
  },
  {
    id: "alpine",
    name: "Alpine Ascent",
    location: "Dolomites · Italy",
    description: "High-altitude hairpins, freezing air and dramatic elevation changes.",
    laps: 2,
    difficulty: "pro",
    curves: 1.15,
    hills: 1.2,
    length: 8800,
    theme: "frost",
    sky: ["#0b2a4a", "#4a86b8", "#b9e6ff"],
    fog: "#cfe8f5",
    road: "#353b48",
    grass: ["#d9ecf5", "#c4dce9"],
    rumble: ["#2d7dd2", "#ffffff"],
    lane: "#ffffff",
    sun: "#fff6e0",
    scenery: "snow",
  },
  {
    id: "dunes",
    name: "Scorched Dunes",
    location: "Sahara · Morocco",
    description: "Blistering heat, loose sand and endless horizon straightaways.",
    laps: 3,
    difficulty: "rookie",
    curves: 0.6,
    hills: 0.8,
    length: 6800,
    theme: "desert",
    sky: ["#3d1b0c", "#e06a2b", "#ffd18a"],
    fog: "#eab27a",
    road: "#4a3b30",
    grass: ["#c99a55", "#b98645"],
    rumble: ["#ffffff", "#e8492e"],
    lane: "#ffe9c9",
    sun: "#fff0b8",
    scenery: "cactus",
  },
  {
    id: "redwood",
    name: "Redwood Rush",
    location: "Northern California · USA",
    description: "A narrow ribbon of tarmac tearing through ancient forest.",
    laps: 3,
    difficulty: "pro",
    curves: 1.05,
    hills: 0.7,
    length: 7900,
    theme: "day",
    sky: ["#185a8a", "#65b5d8", "#bfe7f2"],
    fog: "#a9d6e6",
    road: "#32363c",
    grass: ["#1f6b38", "#18592e"],
    rumble: ["#ffffff", "#e34b34"],
    lane: "#f5f5ee",
    sun: "#fff4cc",
    scenery: "pine",
  },
  {
    id: "volcano",
    name: "Volcano Run",
    location: "Sicily · Italy",
    description: "The final trial. Ash in the air, lava at the roadside, no mercy.",
    laps: 4,
    difficulty: "legend",
    curves: 1.3,
    hills: 1.0,
    length: 9600,
    theme: "volcano",
    sky: ["#1a0510", "#5c0d18", "#c22d1a"],
    fog: "#6c1f18",
    road: "#2a2628",
    grass: ["#3d2a24", "#2c1e1a"],
    rumble: ["#ff9d00", "#ff3114"],
    lane: "#ffd2a1",
    sun: "#ff7b3d",
    scenery: "rock",
  },
];

export const MODES: { id: GameMode; name: string; tagline: string; description: string; icon: string; color: string }[] = [
  {
    id: "arcade",
    name: "Arcade Race",
    tagline: "PLACE 1ST",
    description: "Classic circuit racing against five rivals. Clean laps, fast overtakes.",
    icon: "flag",
    color: "#ff3b6b",
  },
  {
    id: "timeTrial",
    name: "Time Trial",
    tagline: "BEAT THE CLOCK",
    description: "No traffic. Just you, the asphalt and the ghost of your best run.",
    icon: "clock",
    color: "#38e8ff",
  },
  {
    id: "championship",
    name: "Championship",
    tagline: "CONQUER THE SERIES",
    description: "A four-race series. Points count. Only the champion takes the crown.",
    icon: "trophy",
    color: "#ffd400",
  },
  {
    id: "survival",
    name: "Survival",
    tagline: "OUTRUN THE PACK",
    description: "Endless traffic, rising speed. One collision and the run is over.",
    icon: "bolt",
    color: "#b56cff",
  },
];

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  rookie: "ROOKIE",
  pro: "PRO",
  legend: "LEGEND",
};

export const DEFAULT_SETTINGS: Settings = {
  master: 0.8,
  music: 0.55,
  sfx: 0.85,
  quality: "high",
  showMinimap: true,
  showGhost: true,
  cameraShake: true,
  particleFx: true,
  invertedSteering: false,
};

export const DEFAULT_PROGRESS: Progress = {
  credits: 8000,
  unlockedCars: ["vortex", "phantom"],
  unlockedTracks: ["coast", "dunes", "midnight", "redwood"],
  bestTimes: {},
  championshipWins: 0,
  totalRaces: 0,
  totalDistance: 0,
};

export const AI_NAMES = ["S. Vega", "K. Mori", "L. Rossi", "A. Novak", "D. Cruz", "M. Khan"];

export function getCar(id: string): CarSpec {
  return CARS.find((c) => c.id === id) ?? CARS[0];
}

export function getTrack(id: string): TrackSpec {
  return TRACKS.find((t) => t.id === id) ?? TRACKS[0];
}

export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "--:--.---";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
}

export function ordinal(n: number): string {
  const suffix = n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th";
  return `${n}${suffix}`;
}

export function computeReward(result: Pick<RaceResultData, "finished" | "position" | "distance" | "collisions">): number {
  return Math.max(250, Math.round(
    (result.finished ? 3200 : 900) / Math.max(1, result.position) + result.distance * 12 - result.collisions * 120,
  ));
}

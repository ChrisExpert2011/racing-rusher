export type Screen =
  | "splash"
  | "menu"
  | "mode"
  | "track"
  | "garage"
  | "settings"
  | "howto"
  | "race"
  | "pause"
  | "results";

export type GameMode = "arcade" | "timeTrial" | "championship" | "survival";

export type Difficulty = "rookie" | "pro" | "legend";

export interface CarSpec {
  id: string;
  name: string;
  manufacturer: string;
  description: string;
  topSpeed: number;
  accel: number;
  handling: number;
  grip: number;
  brake: number;
  colors: string[];
  accent: string;
  price: number;
  stats: { speed: number; acceleration: number; handling: number };
}

export interface TrackSpec {
  id: string;
  name: string;
  location: string;
  description: string;
  laps: number;
  difficulty: Difficulty;
  curves: number;
  hills: number;
  length: number;
  theme: TrackTheme;
  sky: [string, string];
  fog: string;
  road: string;
  grass: [string, string];
  rumble: [string, string];
  lane: string;
  sun: string;
  scenery: SceneryKind;
}

export type TrackTheme = "sunset" | "night" | "day" | "desert" | "frost" | "volcano";
export type SceneryKind = "palm" | "pine" | "city" | "cactus" | "rock" | "snow";

export interface Settings {
  master: number;
  music: number;
  sfx: number;
  quality: "low" | "medium" | "high";
  showMinimap: boolean;
  showGhost: boolean;
  cameraShake: boolean;
  particleFx: boolean;
  invertedSteering: boolean;
}

export interface Progress {
  credits: number;
  unlockedCars: string[];
  unlockedTracks: string[];
  bestTimes: Record<string, number>;
  championshipWins: number;
  totalRaces: number;
  totalDistance: number;
}

export interface RacerState {
  id: string;
  name: string;
  color: string;
  z: number;
  x: number;
  speed: number;
  lap: number;
  progress: number;
  finished: boolean;
  finishTime: number;
  lastLapTime: number;
  bestLapTime: number;
  aiSkill: number;
  isPlayer: boolean;
}

export interface RaceResult {
  position: number;
  total: number;
  time: number;
  bestLap: number;
  trackId: string;
  mode: GameMode;
  earned: number;
  finished: boolean;
}

export type KeyState = Record<string, boolean>;

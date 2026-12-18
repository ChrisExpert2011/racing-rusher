import { useEffect, useRef } from "react";
import { RaceEngine, type RaceResultData, type Telemetry } from "../game/engine";
import { RoadRenderer, drawMinimap, type RenderCar } from "../game/render";
import { formatTime } from "../game/data";
import type { KeyState } from "../game/types";
import type { RaceConfig } from "../game/engine";

export interface RaceViewProps {
  config: RaceConfig;
  raceKey: number;
  paused: boolean;
  telemetry: Telemetry | null;
  onTelemetry: (t: Telemetry) => void;
  onFinish: (r: RaceResultData) => void;
  onSound: (e: "beep" | "go" | "crash" | "lap" | "finish" | "boost") => void;
  onPause: () => void;
}

export function RaceView({
  config,
  raceKey,
  paused,
  telemetry,
  onTelemetry,
  onFinish,
  onSound,
  onPause,
}: RaceViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<RaceEngine | null>(null);
  const callbacks = useRef({ onTelemetry, onFinish, onSound, onPause });
  callbacks.current = { onTelemetry, onFinish, onSound, onPause };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new RoadRenderer(canvas);
    const engine = new RaceEngine(
      config,
      (state) => renderer.render(state),
      (t) => callbacks.current.onTelemetry(t),
      (r) => callbacks.current.onFinish(r),
      (e) => callbacks.current.onSound(e),
    );
    engineRef.current = engine;
    engine.start();

    const keyMap: Record<string, string> = {
      ArrowUp: "ArrowUp",
      KeyW: "KeyW",
      ArrowDown: "ArrowDown",
      KeyS: "KeyS",
      ArrowLeft: "ArrowLeft",
      KeyA: "KeyA",
      ArrowRight: "ArrowRight",
      KeyD: "KeyD",
      Space: "Space",
      ShiftLeft: "ShiftLeft",
      ShiftRight: "ShiftRight",
    };
    const down = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        e.preventDefault();
        callbacks.current.onPause();
        return;
      }
      const code = keyMap[e.code];
      if (!code) return;
      e.preventDefault();
      engine.setKey(code, true);
    };
    const up = (e: KeyboardEvent) => {
      const code = keyMap[e.code];
      if (code) engine.setKey(code, false);
    };
    const blur = () => engine.clearKeys();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      engine.stop();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      engineRef.current = null;
    };
  }, [config, raceKey]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  const touch = (code: keyof KeyState, down: boolean) => {
    engineRef.current?.setKey(code, down);
  };

  return (
    <div className="race-view">
      <canvas ref={canvasRef} className="race-canvas" />
      <HUD
        telemetry={telemetry}
        config={config}
        paused={paused}
        onPause={onPause}
        getSnapshot={() => engineRef.current?.getSnapshot() ?? null}
      />
      <div className="touch-controls" aria-label="Touch controls">
        <div className="touch-cluster">
          <button className="touch-btn" onPointerDown={() => touch("ArrowLeft", true)} onPointerUp={() => touch("ArrowLeft", false)} onPointerLeave={() => touch("ArrowLeft", false)}>◀</button>
          <button className="touch-btn" onPointerDown={() => touch("ArrowRight", true)} onPointerUp={() => touch("ArrowRight", false)} onPointerLeave={() => touch("ArrowRight", false)}>▶</button>
        </div>
        <div className="touch-cluster">
          <button className="touch-btn small" onPointerDown={() => touch("ArrowDown", true)} onPointerUp={() => touch("ArrowDown", false)} onPointerLeave={() => touch("ArrowDown", false)}>BRAKE</button>
          <button className="touch-btn" onPointerDown={() => touch("ArrowUp", true)} onPointerUp={() => touch("ArrowUp", false)} onPointerLeave={() => touch("ArrowUp", false)}>GAS</button>
          <button className="touch-btn boost" onPointerDown={() => touch("ShiftLeft", true)} onPointerUp={() => touch("ShiftLeft", false)} onPointerLeave={() => touch("ShiftLeft", false)}>NOS</button>
        </div>
      </div>
    </div>
  );
}

function HUD({
  telemetry,
  config,
  paused,
  onPause,
  getSnapshot,
}: {
  telemetry: Telemetry | null;
  config: RaceConfig;
  paused: boolean;
  onPause: () => void;
  getSnapshot: () => { world: import("../game/world").World; playerZ: number; racers: RenderCar[] } | null;
}) {
  const mapRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!config.settings.showMinimap) return;
    let raf = 0;
    const loop = () => {
      const canvas = mapRef.current;
      const snap = getSnapshot();
      if (canvas && snap) drawMinimap(canvas, snap.world, snap.playerZ, snap.racers as RenderCar[]);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [config.settings.showMinimap, getSnapshot]);

  if (!telemetry) return null;
  const speedPct = Math.min(1, telemetry.speed / Math.max(1, telemetry.maxSpeed));
  const circumference = 2 * Math.PI * 54;
  const lapText = telemetry.mode === "survival" ? `${telemetry.distance.toFixed(1)} KM` : `LAP ${Math.min(telemetry.lap, telemetry.totalLaps)}/${telemetry.totalLaps}`;

  return (
    <div className={`hud ${paused ? "hud-paused" : ""}`}>
      <div className="hud-top">
        <div className="hud-chip hud-position">
          <span className="chip-label">POS</span>
          <strong>{telemetry.mode === "timeTrial" ? "TT" : `${telemetry.position}/${telemetry.totalRacers}`}</strong>
        </div>
        <div className="hud-chip hud-lap">
          <span className="chip-label">{telemetry.mode === "survival" ? "DIST" : "LAP"}</span>
          <strong>{lapText}</strong>
        </div>
        <div className="hud-chip hud-clock">
          <span className="chip-label">TIME</span>
          <strong className="mono">{formatTime(telemetry.time)}</strong>
        </div>
        <div className="hud-chip hud-best">
          <span className="chip-label">BEST</span>
          <strong className="mono">{formatTime(telemetry.bestLap)}</strong>
        </div>
        <button className="hud-pause-btn" onClick={onPause} aria-label="Pause">
          <span />
          <span />
        </button>
      </div>

      {telemetry.mode === "timeTrial" && telemetry.delta !== 0 && (
        <div className={`delta-badge ${telemetry.delta > 0 ? "slow" : "fast"}`}>
          {telemetry.delta > 0 ? "+" : ""}{telemetry.delta.toFixed(2)}s
        </div>
      )}

      {telemetry.countdown > 0 && (
        <div className="countdown-overlay">
          <div className="countdown-number" key={Math.ceil(telemetry.countdown)}>
            {Math.ceil(telemetry.countdown) > 3 ? "READY" : Math.ceil(telemetry.countdown)}
          </div>
          <div className="countdown-sub">GET READY TO RACE</div>
        </div>
      )}

      {telemetry.offroad && <div className="offroad-warning">OFF ROAD · SLOW DOWN</div>}
      {telemetry.mode === "survival" && (
        <div className="health-bar">
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < telemetry.health ? "alive" : "dead"}>◆</span>
          ))}
        </div>
      )}

      {config.settings.showMinimap && (
        <div className="minimap-wrap">
          <div className="minimap-title">CIRCUIT MAP</div>
          <canvas ref={mapRef} className="minimap" width={160} height={120} />
        </div>
      )}

      <div className="standings">
        <div className="standings-title">LIVE STANDINGS</div>
        {telemetry.mode === "timeTrial" ? (
          <div className="standings-row ghost-row">GHOST RUN ACTIVE</div>
        ) : (
          telemetry.opponents.map((o, i) => (
            <div className={`standings-row ${o.name === "YOU" ? "you" : ""}`} key={`${o.name}-${i}`}>
              <span className="stand-pos">{i + 2}</span>
              <span className="stand-dot" style={{ background: o.color }} />
              <span className="stand-name">{o.name}</span>
              <span className="stand-gap mono">{o.gap >= 0 ? "+" : ""}{o.gap.toFixed(1)}</span>
            </div>
          ))
        )}
      </div>

      <div className="speedo">
        <svg viewBox="0 0 140 140" className="speedo-ring">
          <circle cx="70" cy="70" r="54" className="ring-bg" />
          <circle
            cx="70"
            cy="70"
            r="54"
            className="ring-fill"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - speedPct)}
          />
          <circle cx="70" cy="70" r="44" className="ring-inner" />
        </svg>
        <div className="speedo-value">
          <strong>{Math.round(telemetry.speed)}</strong>
          <span>KM/H</span>
        </div>
        <div className="gear-badge">GEAR {telemetry.gear}</div>
      </div>

      <div className="boost-meter">
        <div className="boost-label"><span>NITRO</span><span>{Math.round(telemetry.boost)}%</span></div>
        <div className="boost-track"><div style={{ width: `${telemetry.boost}%` }} /></div>
      </div>

      <div className="hud-footer">
        <span>W / ↑ ACCELERATE</span>
        <span>A D / ← → STEER</span>
        <span>S / ↓ BRAKE</span>
        <span>SHIFT / SPACE NITRO</span>
        <span>ESC PAUSE</span>
      </div>
    </div>
  );
}

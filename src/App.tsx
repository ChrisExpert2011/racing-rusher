import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AttractMode } from "./components/AttractMode";
import { RaceView } from "./components/RaceView";
import {
  GarageScreen,
  HowToScreen,
  MainMenu,
  ModeScreen,
  PauseOverlay,
  ResultsOverlay,
  SettingsScreen,
  SplashScreen,
  TrackScreen,
} from "./components/Screens";
import { AudioEngine } from "./game/audio";
import { DEFAULT_PROGRESS, computeReward, getCar, getTrack } from "./game/data";
import type { RaceConfig, RaceResultData, Telemetry } from "./game/engine";
import { loadProgress, loadSettings, saveProgress, saveSettings } from "./game/persistence";
import type { Difficulty, GameMode, Progress, Screen, Settings } from "./game/types";

const SERIES_TRACKS = ["coast", "dunes", "midnight", "redwood"];

interface Series {
  active: boolean;
  round: number;
  points: number;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("splash");
  const [mode, setMode] = useState<GameMode>("arcade");
  const [trackId, setTrackId] = useState("coast");
  const [carId, setCarId] = useState("vortex");
  const [colorIndex, setColorIndex] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>("pro");
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [telemetry, setTelemetry] = useState<Telemetry | null>(null);
  const [result, setResult] = useState<RaceResultData | null>(null);
  const [activeConfig, setActiveConfig] = useState<RaceConfig | null>(null);
  const [raceKey, setRaceKey] = useState(0);
  const [garageSelection, setGarageSelection] = useState(false);
  const [series, setSeries] = useState<Series>({ active: false, round: 0, points: 0 });
  const [isChampion, setIsChampion] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const audioRef = useRef<AudioEngine | null>(null);
  if (!audioRef.current) audioRef.current = new AudioEngine();
  const audio = audioRef.current;

  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveProgress(progress), [progress]);
  useEffect(() => audio.setSettings(settings), [audio, settings]);

  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [audio]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => () => {
    audio.stopEngine();
    audio.stopMusic();
  }, [audio]);

  const inRace = screen === "race" || screen === "pause" || screen === "results";
  const track = getTrack(trackId);
  const ghostTime = mode === "timeTrial" ? progress.bestTimes[trackId] : undefined;

  const handleSound = useCallback((event: Parameters<AudioEngine["playEvent"]>[0]) => audio.playEvent(event), [audio]);

  const handleTelemetry = useCallback(
    (t: Telemetry) => {
      setTelemetry(t);
      audio.tick(t.speed, t.maxSpeed, t.speed > 30);
    },
    [audio],
  );

  const handleFinish = useCallback(
    (r: RaceResultData) => {
      setResult(r);
      setScreen("results");
      audio.stopEngine();
      audio.stopMusic();
      const earned = computeReward(r);
      const champion = r.mode === "championship" && series.active && series.round === 3 && r.finished && r.position === 1;
      setIsChampion(champion);
      setProgress((prev) => {
        const bestTimes = { ...prev.bestTimes };
        const candidate = r.mode === "timeTrial" ? r.bestLap : r.time;
        if (r.finished && (bestTimes[r.trackId] === undefined || candidate < bestTimes[r.trackId])) {
          bestTimes[r.trackId] = candidate;
        }
        const unlockedTracks = [...prev.unlockedTracks];
        if (r.finished && r.position === 1 && !unlockedTracks.includes("alpine")) unlockedTracks.push("alpine");
        if (champion && !unlockedTracks.includes("volcano")) unlockedTracks.push("volcano");
        return {
          ...prev,
          credits: prev.credits + earned,
          bestTimes,
          unlockedTracks,
          championshipWins: prev.championshipWins + (champion ? 1 : 0),
          totalRaces: prev.totalRaces + 1,
          totalDistance: prev.totalDistance + r.distance,
        };
      });
      if (r.mode === "championship") {
        setSeries((prev) => ({
          ...prev,
          points: prev.points + (r.finished ? Math.max(0, 6 - r.position) : 0),
        }));
      }
    },
    [audio, series.active, series.round],
  );

  const launchRace = useCallback(
    (overrides?: Partial<Pick<RaceConfig, "mode" | "track" | "car">>) => {
      audio.unlock();
      const raceMode = overrides?.mode ?? mode;
      const raceTrack = overrides?.track ?? getTrack(trackId);
      const raceCar = overrides?.car ?? getCar(carId);
      const config: RaceConfig = {
        mode: raceMode,
        track: raceTrack,
        car: raceCar,
        difficulty,
        settings,
        ghostTime: raceMode === "timeTrial" ? progress.bestTimes[raceTrack.id] : undefined,
        opponentColor: raceCar.colors[colorIndex],
      };
      setActiveConfig(config);
      setTelemetry(null);
      setResult(null);
      setIsChampion(false);
      setRaceKey((k) => k + 1);
      setScreen("race");
      audio.startEngine();
      audio.startMusic(raceTrack.theme);
    },
    [audio, carId, colorIndex, difficulty, mode, progress.bestTimes, settings, trackId],
  );

  const goMenu = useCallback(() => {
    audio.stopEngine();
    audio.stopMusic();
    setActiveConfig(null);
    if (screen === "results" && result?.mode === "championship" && result.finished && series.round < 3) {
      const next = series.round + 1;
      setSeries((prev) => ({ ...prev, round: next }));
      setTrackId(SERIES_TRACKS[next]);
    }
    setScreen("menu");
  }, [audio, result, screen, series.round]);

  const togglePause = useCallback(() => {
    setScreen((current) => (current === "race" ? "pause" : current === "pause" ? "race" : current));
  }, []);

  const pickMode = (next: GameMode) => {
    setMode(next);
    if (next === "championship") {
      setSeries({ active: true, round: 0, points: 0 });
      setTrackId(SERIES_TRACKS[0]);
      setGarageSelection(true);
      setScreen("garage");
    } else {
      setScreen("track");
    }
  };

  const confirmTrack = () => {
    setGarageSelection(true);
    setScreen("garage");
  };

  const buyCar = (id: string) => {
    const car = getCar(id);
    if (progress.unlockedCars.includes(id)) {
      setCarId(id);
      setColorIndex(0);
      return;
    }
    if (progress.credits < car.price) {
      setToast("NOT ENOUGH CREDITS");
      return;
    }
    setProgress((prev) => ({
      ...prev,
      credits: prev.credits - car.price,
      unlockedCars: [...prev.unlockedCars, id],
    }));
    setCarId(id);
    setColorIndex(0);
    setToast(`${car.name.toUpperCase()} ACQUIRED`);
  };

  const resetProgress = () => {
    setProgress({ ...DEFAULT_PROGRESS });
    setSeries({ active: false, round: 0, points: 0 });
    setToast("PROGRESS RESET");
  };

  const nextRound = () => {
    const next = series.round + 1;
    setSeries((prev) => ({ ...prev, round: next }));
    const nextTrack = getTrack(SERIES_TRACKS[Math.min(next, SERIES_TRACKS.length - 1)]);
    setTrackId(nextTrack.id);
    const config: RaceConfig = {
      mode: "championship",
      track: nextTrack,
      car: getCar(carId),
      difficulty,
      settings,
      opponentColor: getCar(carId).colors[colorIndex],
    };
    setActiveConfig(config);
    setTelemetry(null);
    setResult(null);
    setIsChampion(false);
    setRaceKey((k) => k + 1);
    setScreen("race");
    audio.startEngine();
    audio.startMusic(nextTrack.theme);
  };

  return (
    <div className="app-root">
      {!inRace && <AttractMode track={track} speed={screen === "splash" ? 1.25 : 0.8} />}
      <div className="global-noise" aria-hidden="true" />
      <div className="global-grid" aria-hidden="true" />

      {screen === "splash" && <SplashScreen progress={progress} onStart={() => { audio.unlock(); setScreen("menu"); }} />}

      {screen === "menu" && (
        <MainMenu
          progress={progress}
          showContinue={series.active && series.round > 0 && series.round < 4}
          onNavigate={(target) => {
            if (target === "garage") setGarageSelection(false);
            setScreen(target);
          }}
          onContinue={() => {
            setMode("championship");
            setGarageSelection(true);
            setScreen("garage");
          }}
        />
      )}

      {screen === "mode" && <ModeScreen progress={progress} onPick={pickMode} onBack={() => setScreen("menu")} />}

      {screen === "track" && (
        <TrackScreen
          mode={mode}
          selected={trackId}
          unlocked={progress.unlockedTracks}
          bestTimes={progress.bestTimes}
          onSelect={setTrackId}
          onBack={() => setScreen("mode")}
          onConfirm={confirmTrack}
          difficulty={difficulty}
          onDifficulty={setDifficulty}
        />
      )}

      {screen === "garage" && (
        <GarageScreen
          unlocked={progress.unlockedCars}
          credits={progress.credits}
          selected={carId}
          colorIndex={colorIndex}
          selectionMode={garageSelection}
          mode={mode}
          track={track}
          round={series.round}
          onColor={setColorIndex}
          onSelect={(id) => { setCarId(id); setColorIndex(0); }}
          onBuy={buyCar}
          onBack={() => setScreen(garageSelection ? (mode === "championship" ? "mode" : "track") : "menu")}
          onConfirm={() => (garageSelection ? launchRace() : setToast("MACHINE READY"))}
        />
      )}

      {screen === "settings" && (
        <SettingsScreen settings={settings} onChange={setSettings} onBack={() => setScreen("menu")} onReset={resetProgress} />
      )}

      {screen === "howto" && <HowToScreen onBack={() => setScreen("menu")} />}

      {inRace && activeConfig && (
        <>
          <RaceView
            config={activeConfig}
            raceKey={raceKey}
            paused={screen === "pause"}
            telemetry={telemetry}
            onTelemetry={handleTelemetry}
            onFinish={handleFinish}
            onSound={handleSound}
            onPause={togglePause}
          />
          {screen === "pause" && (
            <PauseOverlay
              telemetry={telemetry}
              onResume={togglePause}
              onRestart={() => launchRace()}
              onQuit={goMenu}
            />
          )}
          {screen === "results" && result && (
            <ResultsOverlay
              result={result}
              progress={progress}
              mode={result.mode}
              hasNext={result.mode === "championship" && series.round < 3}
              isChampion={isChampion}
              onRetry={() => launchRace()}
              onNext={nextRound}
              onMenu={goMenu}
            />
          )}
        </>
      )}

      {toast && <div className="toast"><span className="live-dot" />{toast}</div>}

      {!inRace && (
        <div className="corner-version">
          <span>APEX RUSH</span>
          <span>v1.0 · REAL-TIME BUILD</span>
        </div>
      )}
    </div>
  );
}

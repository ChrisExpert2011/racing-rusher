import { CARS, DIFFICULTY_LABEL, MODES, TRACKS, computeReward, formatTime, getCar, getTrack, ordinal } from "../game/data";
import type { CarSpec, Difficulty, GameMode, Progress, Settings, TrackSpec } from "../game/types";
import type { RaceResultData, Telemetry } from "../game/engine";

export function Brand({ small = false }: { small?: boolean }) {
  return (
    <div className={`brand ${small ? "brand-small" : ""}`}>
      <div className="brand-mark">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M6 38 L18 8 L24 24 L30 8 L42 38 L32 38 L24 18 L16 38 Z" />
        </svg>
      </div>
      <div className="brand-text">
        <strong>APEX</strong>
        <span>RUSH</span>
      </div>
    </div>
  );
}

export function ModeIcon({ mode }: { mode: GameMode }) {
  const paths: Record<GameMode, string> = {
    arcade: "M6 3v18M6 4h11l-2 4 2 4H6M20 3v18",
    timeTrial: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l4 2",
    championship: "M7 4h10v5a5 5 0 0 1-10 0V4Zm5 10v4m-4 3h8m-10-17H4v3a4 4 0 0 0 3 4m14-7h3v3a4 4 0 0 1-3 4",
    survival: "M13 2 4 13h7l-2 9 11-12h-7l3-8Z",
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[mode]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SplashScreen({ progress, onStart }: { progress: Progress; onStart: () => void }) {
  return (
    <div className="screen splash-screen">
      <div className="splash-vignette" />
      <div className="splash-content">
        <div className="eyebrow"><span className="live-dot" /> APEX RACING LEAGUE · SEASON 01</div>
        <h1 className="game-logo">
          <span className="logo-apex">APEX</span>
          <span className="logo-rush">RUSH</span>
        </h1>
        <div className="logo-rule"><span /></div>
        <p className="splash-tagline">Six circuits. Five machines. One line between glory and the guardrail.</p>
        <button className="btn btn-primary btn-xl pulse-btn" onClick={onStart}>
          IGNITE ENGINE <span className="btn-arrow">→</span>
        </button>
        <div className="splash-meta">
          <div><strong>{progress.totalRaces}</strong><span>RACES RUN</span></div>
          <div><strong>{progress.championshipWins}</strong><span>TITLES</span></div>
          <div><strong>{progress.unlockedCars.length}/5</strong><span>MACHINES</span></div>
        </div>
      </div>
      <div className="splash-footer">
        <span>KEYBOARD + TOUCH READY</span>
        <span>REAL-TIME RENDERING · NO DOWNLOADS</span>
      </div>
    </div>
  );
}

export function MainMenu({
  progress,
  showContinue,
  onNavigate,
  onContinue,
}: {
  progress: Progress;
  showContinue: boolean;
  onNavigate: (screen: "mode" | "garage" | "settings" | "howto") => void;
  onContinue: () => void;
}) {
  const items: { key: "mode" | "garage" | "settings" | "howto"; label: string; sub: string; icon: string }[] = [
    { key: "mode", label: "RACE", sub: "ENTER THE CIRCUIT", icon: "flag" },
    { key: "garage", label: "GARAGE", sub: "MACHINES & LIVERIES", icon: "car" },
    { key: "settings", label: "SETTINGS", sub: "AUDIO · VISUALS · CONTROL", icon: "gear" },
    { key: "howto", label: "HOW TO PLAY", sub: "MASTER THE LINE", icon: "help" },
  ];
  return (
    <div className="screen menu-screen">
      <div className="menu-left">
        <Brand />
        <div className="menu-headline">
          <span className="kicker">WELCOME BACK, DRIVER</span>
          <h2>Choose your<br /><em>next move.</em></h2>
        </div>
        <div className="profile-card">
          <div className="profile-row"><span>DRIVER LEVEL</span><strong>{Math.min(50, 1 + Math.floor(progress.totalRaces / 3))}</strong></div>
          <div className="profile-bar"><div style={{ width: `${Math.min(100, ((progress.totalRaces % 3) / 3) * 100)}%` }} /></div>
          <div className="profile-stats">
            <div><strong>{progress.credits.toLocaleString()}</strong><span>CREDITS</span></div>
            <div><strong>{progress.totalRaces}</strong><span>RACES</span></div>
            <div><strong>{progress.championshipWins}</strong><span>TITLES</span></div>
          </div>
        </div>
        <div className="menu-footnote">© APEX RUSH · REAL-TIME SIMULATION BUILD</div>
      </div>
      <div className="menu-right">
        <nav className="menu-nav">
          {items.map((item, i) => (
            <button key={item.key} className="menu-item" onClick={() => onNavigate(item.key)} style={{ animationDelay: `${i * 70}ms` }}>
              <span className="menu-icon">
                {item.icon === "flag" && <svg viewBox="0 0 24 24"><path d="M6 3v18M6 4h11l-2 4 2 4H6" /></svg>}
                {item.icon === "car" && <svg viewBox="0 0 24 24"><path d="M3 15h18l-2-6H5l-2 6Zm2 0v3m14-3v3M7 12h10" /></svg>}
                {item.icon === "gear" && <svg viewBox="0 0 24 24"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1" /></svg>}
                {item.icon === "help" && <svg viewBox="0 0 24 24"><path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.7v.5m0 3h.01" /></svg>}
              </span>
              <span className="menu-item-copy"><strong>{item.label}</strong><small>{item.sub}</small></span>
              <span className="menu-arrow">→</span>
            </button>
          ))}
          {showContinue && (
            <button className="menu-item continue-item" onClick={onContinue}>
              <span className="menu-icon"><ModeIcon mode="championship" /></span>
              <span className="menu-item-copy"><strong>CONTINUE SERIES</strong><small>CHAMPIONSHIP IN PROGRESS</small></span>
              <span className="menu-arrow">→</span>
            </button>
          )}
        </nav>
        <div className="menu-tip"><span>TIP</span> Hold <kbd>SHIFT</kbd> or <kbd>SPACE</kbd> to deploy nitro on the straights.</div>
      </div>
    </div>
  );
}

export function ModeScreen({
  progress,
  onPick,
  onBack,
}: {
  progress: Progress;
  onPick: (mode: GameMode) => void;
  onBack: () => void;
}) {
  return (
    <div className="screen inner-screen">
      <header className="screen-header">
        <button className="btn btn-ghost" onClick={onBack}>← BACK</button>
        <Brand small />
        <div className="header-credits">{progress.credits.toLocaleString()} CR</div>
      </header>
      <div className="screen-title">
        <span className="kicker">01 / RACE FORMAT</span>
        <h2>Select your <em>discipline.</em></h2>
      </div>
      <div className="mode-grid">
        {MODES.map((mode, i) => (
          <button key={mode.id} className="mode-card" onClick={() => onPick(mode.id)} style={{ animationDelay: `${i * 80}ms`, ["--card-accent" as string]: mode.color }}>
            <div className="mode-card-top"><ModeIcon mode={mode.id} /><span>{mode.tagline}</span></div>
            <h3>{mode.name}</h3>
            <p>{mode.description}</p>
            <div className="mode-card-bottom"><span>SELECT</span><span>→</span></div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function TrackScreen({
  mode,
  selected,
  unlocked,
  bestTimes,
  onSelect,
  onBack,
  onConfirm,
  difficulty,
  onDifficulty,
}: {
  mode: GameMode;
  selected: string;
  unlocked: string[];
  bestTimes: Record<string, number>;
  onSelect: (id: string) => void;
  onBack: () => void;
  onConfirm: () => void;
  difficulty: Difficulty;
  onDifficulty: (d: Difficulty) => void;
}) {
  const track = getTrack(selected);
  return (
    <div className="screen inner-screen">
      <header className="screen-header">
        <button className="btn btn-ghost" onClick={onBack}>← BACK</button>
        <Brand small />
        <div className="header-credits">{MODES.find((m) => m.id === mode)?.name.toUpperCase()}</div>
      </header>
      <div className="screen-title">
        <span className="kicker">02 / CIRCUIT</span>
        <h2>Pick your <em>battleground.</em></h2>
      </div>
      <div className="track-layout">
        <div className="track-grid">
          {TRACKS.map((t, i) => {
            const locked = !unlocked.includes(t.id);
            return (
              <button
                key={t.id}
                className={`track-card ${selected === t.id ? "selected" : ""} ${locked ? "locked" : ""}`}
                onClick={() => !locked && onSelect(t.id)}
                style={{ animationDelay: `${i * 55}ms`, ["--sky-a" as string]: t.sky[0], ["--sky-b" as string]: t.sky[2] }}
              >
                <div className="track-preview">
                  <div className="preview-sun" />
                  <div className="preview-road" />
                  <div className="preview-ridge" />
                  {locked && <div className="lock-badge">LOCKED</div>}
                </div>
                <div className="track-card-body">
                  <div className="track-card-name">{t.name}</div>
                  <div className="track-card-loc">{t.location}</div>
                  <div className="track-card-meta">
                    <span className={`diff-pill diff-${t.difficulty}`}>{DIFFICULTY_LABEL[t.difficulty]}</span>
                    <span>{t.laps} LAPS</span>
                    <span>{(t.length / 1000).toFixed(1)} KM</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <aside className="detail-panel">
          <div className="detail-kicker">SELECTED CIRCUIT</div>
          <h3>{track.name}</h3>
          <p>{track.description}</p>
          <div className="detail-stats">
            <div><span>DIFFICULTY</span><strong>{DIFFICULTY_LABEL[track.difficulty]}</strong></div>
            <div><span>LAPS</span><strong>{track.laps}</strong></div>
            <div><span>CURVES</span><strong>{Math.round(track.curves * 100)}%</strong></div>
            <div><span>ELEVATION</span><strong>{Math.round(track.hills * 100)}%</strong></div>
          </div>
          <div className="best-time"><span>YOUR BEST</span><strong className="mono">{formatTime(bestTimes[track.id] ?? 0)}</strong></div>
          <div className="difficulty-picker">
            <span>OPPONENT SKILL</span>
            <div className="segmented">
              {(["rookie", "pro", "legend"] as Difficulty[]).map((d) => (
                <button key={d} className={difficulty === d ? "active" : ""} onClick={() => onDifficulty(d)}>{DIFFICULTY_LABEL[d]}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary btn-block" onClick={onConfirm}>CONFIRM CIRCUIT <span>→</span></button>
        </aside>
      </div>
    </div>
  );
}

export function CarPreview({ car, color }: { car: CarSpec; color: string }) {
  return (
    <svg className="car-preview" viewBox="0 0 320 140" aria-hidden="true">
      <defs>
        <linearGradient id={`body-${car.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} />
          <stop offset="100%" stopColor="#161627" />
        </linearGradient>
        <linearGradient id={`glass-${car.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9fe9ff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#243b66" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="118" rx="130" ry="13" fill="rgba(0,0,0,0.45)" />
      <path d="M30 92 L48 62 L96 51 L124 25 L196 25 L224 51 L272 62 L290 92 L284 108 L36 108 Z" fill={`url(#body-${car.id})`} stroke={car.accent} strokeWidth="2" />
      <path d="M112 49 L136 30 L184 30 L208 49 L202 62 L118 62 Z" fill={`url(#glass-${car.id})`} />
      <path d="M60 70 L260 70 L272 90 L48 90 Z" fill={car.accent} opacity="0.55" />
      <path d="M42 86 H72 V101 H40 Z M248 86 H278 V101 H246 Z" fill="#0d1020" />
      <rect x="52" y="78" width="34" height="9" rx="2" fill="#ff3345" />
      <rect x="234" y="78" width="34" height="9" rx="2" fill="#ff3345" />
      <path d="M96 108 H224" stroke={car.accent} strokeWidth="3" opacity="0.7" />
    </svg>
  );
}

export function GarageScreen({
  unlocked,
  credits,
  selected,
  colorIndex,
  selectionMode,
  mode,
  track,
  round,
  onColor,
  onSelect,
  onBuy,
  onBack,
  onConfirm,
}: {
  unlocked: string[];
  credits: number;
  selected: string;
  colorIndex: number;
  selectionMode: boolean;
  mode: GameMode;
  track: TrackSpec;
  round: number;
  onColor: (i: number) => void;
  onSelect: (id: string) => void;
  onBuy: (id: string) => void;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const car = getCar(selected);
  const isUnlocked = unlocked.includes(car.id);
  return (
    <div className="screen inner-screen">
      <header className="screen-header">
        <button className="btn btn-ghost" onClick={onBack}>← BACK</button>
        <Brand small />
        <div className="header-credits">{credits.toLocaleString()} CR</div>
      </header>
      <div className="screen-title">
        <span className="kicker">{selectionMode ? "03 / YOUR MACHINE" : "GARAGE"}</span>
        <h2>{selectionMode ? "Choose your <em>weapon.</em>" : "Tune your <em>machine.</em>"}</h2>
      </div>
      {selectionMode && mode === "championship" && (
        <div className="round-banner">CHAMPIONSHIP · ROUND {round + 1} / 4 · {track.name.toUpperCase()}</div>
      )}
      <div className="garage-layout">
        <div className="garage-stage">
          <div className="stage-grid" />
          <div className="stage-glow" style={{ background: car.accent }} />
          <CarPreview car={car} color={car.colors[colorIndex]} />
          <div className="stage-car-name">
            <span>{car.manufacturer}</span>
            <h3>{car.name}</h3>
          </div>
          <div className="color-swatches">
            {car.colors.map((c, i) => (
              <button
                key={c}
                className={`swatch ${colorIndex === i ? "active" : ""}`}
                style={{ background: c }}
                onClick={() => onColor(i)}
                aria-label={`Color ${i + 1}`}
              />
            ))}
          </div>
          <div className="stage-stats">
            {Object.entries(car.stats).map(([key, value]) => (
              <div key={key} className="stat-row">
                <span>{key.toUpperCase()}</span>
                <div className="stat-bar"><div style={{ width: `${value}%`, background: car.accent }} /></div>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <p className="car-description">{car.description}</p>
        </div>
        <div className="garage-list">
          {CARS.map((c, i) => {
            const owned = unlocked.includes(c.id);
            return (
              <button
                key={c.id}
                className={`car-row ${selected === c.id ? "selected" : ""}`}
                onClick={() => owned && onSelect(c.id)}
                style={{ animationDelay: `${i * 50}ms`, ["--row-accent" as string]: c.accent }}
              >
                <span className="car-row-swatch" style={{ background: c.colors[0] }} />
                <span className="car-row-copy"><strong>{c.name}</strong><small>{c.manufacturer}</small></span>
                <span className="car-row-speed mono">{c.topSpeed} KM/H</span>
                {owned ? (
                  <span className="car-row-owned">{selected === c.id ? "EQUIPPED" : "OWNED"}</span>
                ) : (
                  <span
                    className="car-row-buy"
                    role="button"
                    tabIndex={0}
                    onClick={(e) => { e.stopPropagation(); onBuy(c.id); }}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); onBuy(c.id); } }}
                  >
                    {credits >= c.price ? `BUY ${c.price.toLocaleString()}` : "LOCKED"}
                  </span>
                )}
              </button>
            );
          })}
          {!isUnlocked ? (
            <button className="btn btn-primary btn-block" disabled={credits < car.price} onClick={() => onBuy(car.id)}>
              PURCHASE · {car.price.toLocaleString()} CR
            </button>
          ) : (
            <button className="btn btn-primary btn-block" onClick={onConfirm}>
              {selectionMode ? "START RACE" : "EQUIPPED"} <span>→</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function SettingsScreen({
  settings,
  onChange,
  onBack,
  onReset,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onBack: () => void;
  onReset: () => void;
}) {
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => onChange({ ...settings, [key]: value });
  const sliders: { key: "master" | "music" | "sfx"; label: string; sub: string }[] = [
    { key: "master", label: "MASTER VOLUME", sub: "Overall output level" },
    { key: "music", label: "MUSIC", sub: "Synth soundtrack" },
    { key: "sfx", label: "EFFECTS", sub: "Engine, crashes & UI" },
  ];
  const toggles: { key: "showMinimap" | "showGhost" | "cameraShake" | "particleFx" | "invertedSteering"; label: string; sub: string }[] = [
    { key: "showMinimap", label: "CIRCUIT MINIMAP", sub: "Show live track overview" },
    { key: "showGhost", label: "GHOST RIDER", sub: "Race your best time trial run" },
    { key: "cameraShake", label: "CAMERA SHAKE", sub: "Impact and off-road feedback" },
    { key: "particleFx", label: "PARTICLE EFFECTS", sub: "Sparks, smoke and nitro trails" },
    { key: "invertedSteering", label: "INVERT STEERING", sub: "Flip left and right inputs" },
  ];
  return (
    <div className="screen inner-screen">
      <header className="screen-header">
        <button className="btn btn-ghost" onClick={onBack}>← BACK</button>
        <Brand small />
        <div className="header-credits">SYSTEM CONFIG</div>
      </header>
      <div className="screen-title">
        <span className="kicker">SYSTEM / OPTIONS</span>
        <h2>Dial in your <em>experience.</em></h2>
      </div>
      <div className="settings-layout">
        <section className="settings-panel">
          <h3>AUDIO</h3>
          {sliders.map((s) => (
            <div className="setting-row" key={s.key}>
              <div className="setting-copy"><strong>{s.label}</strong><span>{s.sub}</span></div>
              <div className="range-wrap">
                <input type="range" min={0} max={1} step={0.01} value={settings[s.key]} onChange={(e) => set(s.key, Number(e.target.value))} />
                <span className="mono">{Math.round(settings[s.key] * 100)}%</span>
              </div>
            </div>
          ))}
        </section>
        <section className="settings-panel">
          <h3>DISPLAY</h3>
          <div className="setting-row">
            <div className="setting-copy"><strong>RENDER QUALITY</strong><span>Draw distance and effects</span></div>
            <div className="segmented">
              {(["low", "medium", "high"] as Settings["quality"][]).map((q) => (
                <button key={q} className={settings.quality === q ? "active" : ""} onClick={() => set("quality", q)}>{q.toUpperCase()}</button>
              ))}
            </div>
          </div>
          {toggles.slice(0, 4).map((t) => (
            <div className="setting-row" key={t.key}>
              <div className="setting-copy"><strong>{t.label}</strong><span>{t.sub}</span></div>
              <button className={`toggle ${settings[t.key] ? "on" : ""}`} onClick={() => set(t.key, !settings[t.key])} aria-label={t.label}><span /></button>
            </div>
          ))}
        </section>
        <section className="settings-panel">
          <h3>CONTROLS & DATA</h3>
          {toggles.slice(4).map((t) => (
            <div className="setting-row" key={t.key}>
              <div className="setting-copy"><strong>{t.label}</strong><span>{t.sub}</span></div>
              <button className={`toggle ${settings[t.key] ? "on" : ""}`} onClick={() => set(t.key, !settings[t.key])} aria-label={t.label}><span /></button>
            </div>
          ))}
          <div className="setting-row danger-row">
            <div className="setting-copy"><strong>RESET PROGRESS</strong><span>Erase unlocks, credits and records</span></div>
            <button className="btn btn-danger" onClick={onReset}>RESET</button>
          </div>
        </section>
      </div>
    </div>
  );
}

export function HowToScreen({ onBack }: { onBack: () => void }) {
  const rows = [
    { key: "W / ↑", label: "ACCELERATE", desc: "Hold to build speed. Watch the revs before shifting." },
    { key: "A D / ← →", label: "STEER", desc: "Ease into corners. Oversteer kills momentum." },
    { key: "S / ↓", label: "BRAKE", desc: "Brake early, apex late, exit hard." },
    { key: "SHIFT / SPACE", label: "NITRO", desc: "Burn the blue bar for a sudden burst of speed." },
    { key: "ESC", label: "PAUSE", desc: "Freeze the action and catch your breath." },
  ];
  return (
    <div className="screen inner-screen">
      <header className="screen-header">
        <button className="btn btn-ghost" onClick={onBack}>← BACK</button>
        <Brand small />
        <div className="header-credits">DRIVER MANUAL</div>
      </header>
      <div className="screen-title">
        <span className="kicker">TRAINING / BASICS</span>
        <h2>Learn the <em>racing line.</em></h2>
      </div>
      <div className="howto-layout">
        <div className="howto-card">
          <div className="howto-label">CONTROLS</div>
          {rows.map((r) => (
            <div className="control-row" key={r.key}>
              <kbd>{r.key}</kbd>
              <div><strong>{r.label}</strong><span>{r.desc}</span></div>
            </div>
          ))}
        </div>
        <div className="howto-card tips-card">
          <div className="howto-label">PRO TIPS</div>
          <div className="tip"><strong>01</strong><span>Stay off the grass. It shreds your speed and grip.</span></div>
          <div className="tip"><strong>02</strong><span>Nitro is fastest on straights, never mid-corner.</span></div>
          <div className="tip"><strong>03</strong><span>Clean laps beat risky overtakes. Protect your line.</span></div>
          <div className="tip"><strong>04</strong><span>Time Trial unlocks a ghost of your fastest lap.</span></div>
          <div className="tip"><strong>05</strong><span>Win the championship to unlock the volcano circuit.</span></div>
        </div>
      </div>
    </div>
  );
}

export function PauseOverlay({
  telemetry,
  onResume,
  onRestart,
  onQuit,
}: {
  telemetry: Telemetry | null;
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}) {
  return (
    <div className="overlay pause-overlay">
      <div className="overlay-panel pause-panel">
        <div className="overlay-kicker">RACE SUSPENDED</div>
        <h2>PAUSED</h2>
        <div className="pause-stats">
          <div><span>TIME</span><strong className="mono">{formatTime(telemetry?.time ?? 0)}</strong></div>
          <div><span>POSITION</span><strong>{telemetry?.mode === "timeTrial" ? "TT" : ordinal(telemetry?.position ?? 1)}</strong></div>
          <div><span>LAP</span><strong>{telemetry?.lap ?? 1}/{telemetry?.totalLaps ?? 1}</strong></div>
        </div>
        <button className="btn btn-primary btn-block" onClick={onResume}>RESUME RACE <span>→</span></button>
        <button className="btn btn-ghost btn-block" onClick={onRestart}>RESTART</button>
        <button className="btn btn-ghost btn-block" onClick={onQuit}>QUIT TO MENU</button>
      </div>
    </div>
  );
}

export function ResultsOverlay({
  result,
  progress,
  mode,
  hasNext,
  isChampion,
  onRetry,
  onNext,
  onMenu,
}: {
  result: RaceResultData;
  progress: Progress;
  mode: GameMode;
  hasNext: boolean;
  isChampion: boolean;
  onRetry: () => void;
  onNext: () => void;
  onMenu: () => void;
}) {
  const track = getTrack(result.trackId);
  const earned = computeReward(result);
  return (
    <div className="overlay results-overlay">
      <div className="overlay-panel results-panel">
        <div className="overlay-kicker">{isChampion ? "SERIES COMPLETE" : result.finished ? "RACE COMPLETE" : "RUN TERMINATED"} · {track.name.toUpperCase()}</div>
        <div className="result-hero">
          <div className={`result-position ${result.position === 1 && result.finished ? "winner" : ""}`}>
            <strong>{result.finished ? ordinal(result.position) : "DNF"}</strong>
            <span>{result.finished ? `OF ${result.total}` : "NO FINISH"}</span>
          </div>
          <div className="result-headline">
            <h2>{isChampion ? "CHAMPION!" : result.position === 1 && result.finished ? "VICTORY!" : result.finished ? "FINISHED" : "WIPEOUT"}</h2>
            <p>{isChampion ? "The series is yours. The crown stays with you." : result.finished ? "The checkered flag waves. Nice driving." : "The pack caught up with you. Go again?"}</p>
          </div>
        </div>
        <div className="result-grid">
          <div><span>TOTAL TIME</span><strong className="mono">{formatTime(result.time)}</strong></div>
          <div><span>BEST LAP</span><strong className="mono">{formatTime(result.bestLap)}</strong></div>
          <div><span>DISTANCE</span><strong className="mono">{result.distance.toFixed(2)} KM</strong></div>
          <div><span>COLLISIONS</span><strong className="mono">{result.collisions}</strong></div>
        </div>
        <div className="reward-row">
          <span>CREDITS EARNED</span>
          <strong>+{earned.toLocaleString()} CR</strong>
          <span className="reward-balance">BALANCE {progress.credits.toLocaleString()} CR</span>
        </div>
        <div className="result-actions">
          {mode === "championship" && hasNext && <button className="btn btn-primary" onClick={onNext}>NEXT ROUND <span>→</span></button>}
          <button className="btn btn-ghost" onClick={onRetry}>RETRY</button>
          <button className="btn btn-ghost" onClick={onMenu}>MENU</button>
        </div>
      </div>
    </div>
  );
}

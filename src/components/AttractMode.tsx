import { useEffect, useRef } from "react";
import type { TrackSpec } from "../game/types";
import { RoadRenderer } from "../game/render";
import { buildWorld } from "../game/world";

export function AttractMode({ track, speed = 1 }: { track: TrackSpec; speed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new RoadRenderer(canvas);
    const world = buildWorld(track);
    let raf = 0;
    let last = performance.now();
    let position = 0;
    let t = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      position += 5200 * dt * speed;
      renderer.render({
        world,
        position,
        playerX: Math.sin(t * 0.45) * 0.25,
        speed: 240 * speed,
        steer: Math.sin(t * 0.45) * 0.15,
        time: t,
        racers: [0, 1, 2].map((i) => ({
          id: `demo-${i}`,
          z: position + 3800 + i * 2600 + Math.sin(t * 0.7 + i) * 900,
          x: (i % 3) - 1,
          color: ["#7c5cff", "#ffd400", "#26ffc3"][i],
          isPlayer: false,
        })),
        particles: [],
        shake: 0,
        boost: 0,
        offroad: false,
        carColor: "#ff3b6b",
        accent: "#ff3b6b",
        drawDistance: 230,
        fogDensity: 4.5,
        quality: "medium",
        cameraShake: false,
        particleFx: false,
        countdown: 0,
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [track, speed]);

  return <canvas ref={ref} className="attract-canvas" aria-hidden="true" />;
}

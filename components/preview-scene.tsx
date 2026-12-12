'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { BACKDROP_PRESETS, DARK_STAGE_CLASSES, type BackdropPreset } from '@/lib/backdrop';
import { usePreviewSettings } from '@/components/preview-settings';
import { useLiquidReducedMotion } from '@/components/ui/liquid-glass-provider';

/* -------------------------------------------------------------------------- */
/* Motion                                                                     */
/* -------------------------------------------------------------------------- */

/** Numbers that look random and are the same on the server and in the browser. */
function randomFrom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * Brownian motion along one axis that ends where it began, so it can repeat without a jump: a sum
 * of waves, the slow ones far and the quick ones only a little. Starts at `0`, reaches about `1`.
 */
function wander(random: () => number) {
  const waves = Array.from({ length: 8 }, (_, i) => ({
    turns: (i + 1) * Math.PI * 2,
    phase: random() * Math.PI * 2,
    reach: (0.45 + random() * 0.4) / (i + 1),
  }));
  return (t: number) =>
    waves.reduce(
      (sum, { turns, phase, reach }) =>
        sum + reach * (Math.sin(turns * t + phase) - Math.sin(phase)),
      0
    );
}

/** Points of a way, joined by straight lines. (Many more take Safari a while to set up.) */
const STEPS = 60;

/** Lets an element drift about its place. `reach`: in % of the longer side of the scene. */
function drift(
  element: HTMLElement,
  random: () => number,
  { reach, turn = 0, swell = 0, seconds }: { reach: number; turn?: number; swell?: number; seconds: number }
) {
  const [x, y, r, s] = Array.from({ length: 4 }, () => wander(random));
  return element.animate(
    Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = i / STEPS;
      return {
        transform: `translate(${(x(t) * reach).toFixed(3)}cqmax, ${(y(t) * reach).toFixed(3)}cqmax) rotate(${(r(t) * turn).toFixed(2)}deg) scale(${Math.max(0.4, 1 + s(t) * swell).toFixed(3)})`,
      };
    }),
    { duration: seconds * 1000, iterations: Infinity }
  );
}

/** Frames a second below which a moving scene is too much for the device. */
const LEAST_RATE = 24;
let tooSlow = false;

/** Calls `onSlow` once the page has been below `LEAST_RATE` for two spells of two seconds in a row. */
function watchRate(onSlow: () => void) {
  let frame = 0;
  let last = 0;
  let began = 0;
  let frames = 0;
  let slowSpells = 0;
  const tick = (now: number) => {
    // (A long gap is a hidden tab or the page being set up, not a slow animation)
    if (!began || now - last > 400) {
      began = now;
      frames = 0;
    } else if (now - began > 2000) {
      slowSpells = (frames * 1000) / (now - began) < LEAST_RATE ? slowSpells + 1 : 0;
      began = now;
      frames = 0;
      if (slowSpells === 2) return onSlow();
    }
    last = now;
    frames++;
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

/**
 * Runs the animations `start` returns, unless motion is to be reduced. They rest while the scene is
 * off screen: a docs page holds many previews, and glass over a moving scene is drawn every frame.
 * They come to rest for good where that is more than the device can do.
 */
function useSceneMotion(start: (scene: HTMLElement) => Animation[]) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useLiquidReducedMotion();
  const { ready } = usePreviewSettings();

  React.useEffect(() => {
    const scene = ref.current;
    if (!scene || reduceMotion || !ready) return;
    const running = start(scene);
    let unwatch = () => {};
    const move = (onScreen: boolean) => {
      unwatch();
      const moves = onScreen && !tooSlow;
      for (const animation of running) {
        if (moves) animation.play();
        else animation.pause();
      }
      // (This also tells the glass above it, as no event does: to follow again, or to take one
      // last picture)
      scene.dataset.motion = moves ? 'on' : onScreen ? 'off' : 'away';
      if (!moves) return;
      unwatch = watchRate(() => {
        tooSlow = true;
        move(true);
      });
    };
    const observer = new IntersectionObserver(
      (entries) => move(entries[entries.length - 1].isIntersecting),
      // Back in time to be in the glass before it shows
      { rootMargin: '20%' }
    );
    observer.observe(scene);
    return () => {
      observer.disconnect();
      unwatch();
      delete scene.dataset.motion;
      for (const animation of running) animation.cancel();
    };
  }, [ready, reduceMotion, start]);

  return ref;
}

const partsOf = (scene: HTMLElement, name: string) => [
  ...scene.querySelectorAll<HTMLElement>(`[data-part="${name}"]`),
];

const SCENE_CLASS =
  'pointer-events-none absolute inset-0 overflow-clip select-none [container-type:size]';

/* -------------------------------------------------------------------------- */
/* Drifting pills                                                             */
/* -------------------------------------------------------------------------- */

const PILL_COLORS = [
  '#0088ff, #38bdf8, #2dd4bf',
  '#ff383c, #f472b6, #fb923c',
  '#6366f1, #a855f7, #ec4899',
  '#facc15, #fb923c, #f43f5e',
  '#10b981, #22d3ee, #3b82f6',
  '#8b5cf6, #38bdf8, #34d399',
  '#fb7185, #c084fc, #60a5fa',
  '#14b8a6, #a3e635, #facc15',
];

const PILLS = (() => {
  const random = randomFrom(2027);
  const columns = 5;
  const rows = 4;
  return Array.from({ length: columns * rows }, (_, i) => ({
    left: ((i % columns) + 0.1 + random() * 0.8) * (100 / columns),
    top: (Math.floor(i / columns) + 0.1 + random() * 0.8) * (100 / rows),
    width: 7 + random() ** 1.5 * 13,
    turn: random() * 180 - 90,
    colors: PILL_COLORS[i % PILL_COLORS.length],
  })).sort((a, b) => b.width - a.width);
})();

function startPills(scene: HTMLElement) {
  const random = randomFrom(51);
  return partsOf(scene, 'pill').map((pill, i) =>
    // (The small ones are last, and the liveliest)
    drift(pill, random, {
      reach: 6 + (i / PILLS.length) * 4,
      turn: 45,
      seconds: 90 - (i / PILLS.length) * 30,
    })
  );
}

/** Many coloured pills in Brownian motion. */
function DriftingPills() {
  const ref = useSceneMotion(startPills);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      dir="ltr"
      className={cn(
        SCENE_CLASS,
        // So many layers of their own cost Safari a lot even where nobody sees them
        'data-[motion=away]:*:hidden',
        'bg-[linear-gradient(135deg,#dbeafe_0%,#fce7f3_48%,#e0f2fe_100%)] dark:bg-[linear-gradient(135deg,#0f172a_0%,#1e1b4b_50%,#082f49_100%)]'
      )}
    >
      {PILLS.map((pill, i) => (
        <span
          key={i}
          data-part="pill"
          className="absolute rounded-full opacity-90"
          style={{
            left: `${(pill.left).toFixed(2)}%`,
            top: `${(pill.top).toFixed(2)}%`,
            width: `${pill.width.toFixed(2)}cqmax`,
            height: `${(pill.width * 0.42).toFixed(2)}cqmax`,
            marginLeft: `${(pill.width / -2).toFixed(2)}cqmax`,
            marginTop: `${(pill.width * -0.21).toFixed(2)}cqmax`,
            rotate: `${pill.turn.toFixed(1)}deg`,
            backgroundImage: `linear-gradient(90deg, ${pill.colors})`,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.28)_0px,rgba(255,255,255,0.28)_2px,transparent_2px,transparent_36px)] dark:bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.1)_0px,rgba(255,255,255,0.1)_2px,transparent_2px,transparent_36px)]" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Refraction lines                                                           */
/* -------------------------------------------------------------------------- */

const LINES = [
  'LIQUID GLASS · REFRACTION · 27 · OPTICAL LENS · MACOS & IOS',
  'SQUIRCLE SDF · REAL DISPLACEMENT · SPECULAR RIM · BACKDROP BLUR',
  'APPLE DESIGN SYSTEM · CLEAR TO TINTED · ADAPTIVE TRANSLUCENCY',
  'CHROMATIC DISPERSION · EDGE BEZEL · CONTINUOUS CURVATURE · UI',
];
const NOTES = [
  'Liquid Glass · Optical Refraction · macOS 27 & iOS 27 · Continuous Curvature · Adaptive Tint · Specular Rim · Displacement Map',
  'blur(6px–30px) · saturate(180%) · refractionGain(0.4–1.6) · SDF Bezel · Over-Glass · Dynamic Tint 0.0 → 1.0',
];
/** `copies`: enough of the text for a wide screen, and one more to run out of it. */
const LINE_SIZES = [
  { copies: 3, className: 'text-3xl sm:text-4xl' },
  { copies: 4, className: 'text-2xl sm:text-3xl text-neutral-900/26 dark:text-white/26' },
  { copies: 4, className: 'text-xl sm:text-2xl tracking-wide' },
];

function startLines(scene: HTMLElement) {
  return partsOf(scene, 'line').map((line, i) => {
    const copies = line.childElementCount;
    return line.animate(
      { transform: ['translateX(0)', `translateX(${-100 / copies}%)`] },
      {
        // In px a second, whatever the size of the text
        duration: (line.offsetWidth / copies / (16 + (i % 3) * 6)) * 1000,
        iterations: Infinity,
        // Neighbours pass each other
        direction: i % 2 ? 'reverse' : 'normal',
      }
    );
  });
}

/** A line of text several times over: it starts again where the second copy begins. */
function RunningLine({
  text,
  copies,
  className,
}: {
  text: string;
  copies: number;
  className?: string;
}) {
  return (
    <p data-part="line" className={cn('flex w-max whitespace-pre', className)}>
      {Array.from({ length: copies }, (_, i) => (
        <span key={i}>{`${text} · `}</span>
      ))}
    </p>
  );
}

/** Lines of text running past each other over a fine grid. */
function RefractionLines() {
  const ref = useSceneMotion(startLines);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      dir="ltr"
      className={cn(
        SCENE_CLASS,
        'bg-gradient-to-br from-sky-50 via-white to-rose-50 dark:from-slate-950 dark:via-neutral-950 dark:to-indigo-950'
      )}
    >
      <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(0,136,255,0.14)_0px,rgba(0,136,255,0.14)_2px,transparent_2px,transparent_28px),repeating-linear-gradient(0deg,rgba(255,56,60,0.1)_0px,rgba(255,56,60,0.1)_2px,transparent_2px,transparent_28px)]" />
      <div className="absolute top-6 left-10 size-28 rounded-full bg-gradient-to-tr from-sky-400 to-cyan-300 opacity-80" />
      <div className="absolute right-12 bottom-6 size-32 rounded-full bg-gradient-to-tr from-rose-500 to-amber-300 opacity-75" />
      <div className="absolute inset-0 flex flex-col justify-between gap-2.5 overflow-clip py-4 font-semibold tracking-tight text-neutral-900/22 dark:text-white/22">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="flex flex-col gap-1">
            <RunningLine
              text={LINES[i % LINES.length]}
              copies={LINE_SIZES[i % LINE_SIZES.length].copies}
              className={cn('leading-none', LINE_SIZES[i % LINE_SIZES.length].className)}
            />
            <p className="truncate font-mono text-[11px] font-medium tracking-widest text-neutral-900/24 uppercase dark:text-white/24">
              {`${NOTES[i % NOTES.length]} · `.repeat(3)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Dark aurora                                                                */
/* -------------------------------------------------------------------------- */

/** Soft lights: centre and size in % of the scene, colour as RGB channels. */
const LIGHTS = [
  { x: 14, y: 16, w: 78, h: 96, color: '14 165 233', alpha: 0.85 },
  { x: 44, y: 34, w: 74, h: 92, color: '99 102 241', alpha: 0.8 },
  { x: 74, y: 8, w: 70, h: 88, color: '217 70 239', alpha: 0.75 },
  { x: 96, y: 56, w: 66, h: 96, color: '37 99 235', alpha: 0.85 },
  { x: 72, y: 92, w: 80, h: 84, color: '34 211 238', alpha: 0.65 },
  { x: 34, y: 96, w: 78, h: 86, color: '16 185 129', alpha: 0.75 },
  { x: 2, y: 72, w: 58, h: 84, color: '139 92 246', alpha: 0.7 },
];

/** Laser beams: the middle of their way in % of the scene, length in % of its longer side. */
const BEAMS = [
  { x: 12, y: 40, length: 32, color: '56 189 248', seconds: 15 },
  { x: 32, y: 66, length: 26, color: '232 121 249', seconds: 12 },
  { x: 51, y: 34, length: 36, color: '129 140 248', seconds: 17 },
  { x: 70, y: 70, length: 28, color: '52 211 153', seconds: 13 },
  { x: 89, y: 42, length: 32, color: '244 114 182', seconds: 16 },
];

function startAurora(scene: HTMLElement) {
  const random = randomFrom(88);
  return [
    ...partsOf(scene, 'light').map((light) =>
      drift(light, random, { reach: 9, turn: 18, swell: 0.22, seconds: 40 + random() * 20 })
    ),
    ...partsOf(scene, 'beam').map((beam, i) => {
      const animation = beam.animate(
        { transform: ['translateX(-60cqmax)', 'translateX(60cqmax)'] },
        {
          duration: BEAMS[i].seconds * 1000,
          iterations: Infinity,
          direction: i % 2 ? 'reverse' : 'normal',
        }
      );
      // From where it stands without motion
      animation.currentTime = BEAMS[i].seconds * 500;
      return animation;
    }),
  ];
}

/** Northern lights swaying over a dark sky, with laser beams shooting through them. */
function DarkAurora() {
  const ref = useSceneMotion(startAurora);
  return (
    <div ref={ref} aria-hidden="true" dir="ltr" className={cn(SCENE_CLASS, 'bg-neutral-950')}>
      {LIGHTS.map(({ x, y, w, h, color, alpha }, i) => (
        <span
          key={i}
          data-part="light"
          className="absolute"
          style={{
            left: `${x - w / 2}%`,
            top: `${y - h / 2}%`,
            width: `${w}%`,
            height: `${h}%`,
            // Falls off like a blurred light, which costs far more to draw behind moving glass
            backgroundImage: `radial-gradient(closest-side, rgb(${color} / ${alpha}), rgb(${color} / ${(alpha * 0.66).toFixed(3)}) 32%, rgb(${color} / ${(alpha * 0.22).toFixed(3)}) 66%, rgb(${color} / 0))`,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-[repeating-linear-gradient(125deg,rgba(255,255,255,0.16)_0px,rgba(255,255,255,0.16)_1.5px,transparent_1.5px,transparent_24px)]" />
      {BEAMS.map(({ x, y, length, color }, i) => (
        <span
          key={i}
          data-part="beam"
          // Along the fine lines
          className="absolute h-7 -rotate-55"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: `${length}cqmax`,
            marginLeft: `${length / -2}cqmax`,
            backgroundImage: `linear-gradient(90deg, rgb(${color} / 0), rgb(${color}) 35%, rgb(255 255 255) 50%, rgb(${color}) 65%, rgb(${color} / 0)), radial-gradient(closest-side, rgb(${color} / 0.6), rgb(${color} / 0.18) 50%, rgb(${color} / 0))`,
            backgroundSize: '100% 3px, 100% 100%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function Scene({ preset }: { preset: BackdropPreset }) {
  if (preset === 'editorial') return <RefractionLines />;
  if (preset === 'aurora') return <DarkAurora />;
  if (preset === 'clean') {
    return <div className="pointer-events-none absolute inset-0 bg-background" />;
  }
  return <DriftingPills />;
}

function PreviewScene({ preset }: { preset: BackdropPreset }) {
  const { ready } = usePreviewSettings();
  if (ready) return <Scene preset={preset} />;
  // The exported page: CSS shows the one that was chosen (see `BACKDROP_SCRIPT`)
  return BACKDROP_PRESETS.map((each) => (
    <div key={each} data-scene={each}>
      <Scene preset={each} />
    </div>
  ));
}

/** A stage with the preview background chosen in the site's settings. The dark one makes it dark. */
export function BackdropStage({ className, children, ...props }: React.ComponentProps<'div'>) {
  const { backdrop } = usePreviewSettings();
  return (
    <div
      data-backdrop-stage=""
      className={cn(
        'relative isolate overflow-clip',
        backdrop === 'aurora' && DARK_STAGE_CLASSES,
        className
      )}
      // (`BACKDROP_SCRIPT` may have made it dark before React took over)
      suppressHydrationWarning
      {...props}
    >
      <PreviewScene preset={backdrop} />
      {children}
    </div>
  );
}

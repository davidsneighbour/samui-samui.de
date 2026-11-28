/**
 * Geometry for the theme-switch brush stroke ("swoosh").
 *
 * The stroke is a wide, wobbly band along a quadratic curve that starts
 * off-screen at one corner, bows towards the neighbouring corner, and leaves
 * the screen at the opposite corner. With the default orientation it runs
 * from the bottom left, through about 25% from the top and left, to the top
 * right. Thin bristle streaks, paint droplets, and a late spreading wash
 * complete the reveal so the new theme covers the full viewport at the end.
 *
 * Everything random is decided once in `createSwooshPlan()`. The plan is then
 * sampled per animation frame with `swooshClipPath()`, which returns one SVG
 * path string with several sub-paths. All sub-paths share one orientation, so
 * the default `nonzero` fill rule draws their union.
 */

export type SwooshRandom = () => number;

type Point = { x: number; y: number };

type Wave = { amplitude: number; frequency: number; phase: number };

type Streak = {
  /** Offset from the curve as a multiple of the band half-width. */
  offset: number;
  /** Half-thickness as a multiple of the band half-width. */
  thickness: number;
  /** How far the streak trails behind the stroke head (arc fraction). */
  lag: number;
  /** Arc fraction where the streak starts. */
  start: number;
};

type Droplet = {
  /** Arc fraction where the droplet lands. */
  at: number;
  /** Signed distance from the curve as a multiple of the band half-width. */
  offset: number;
  /** Radius in pixels. */
  radius: number;
  wobble: Wave;
};

export type SwooshPlan = {
  width: number;
  height: number;
  /** Total duration in milliseconds. */
  duration: number;
  /** Hue shift in degrees for the "wet paint" colour settle. */
  hueShift: number;
  start: Point;
  control: Point;
  end: Point;
  halfWidth: number;
  edgeWaves: [Wave[], Wave[]];
  streaks: Streak[];
  droplets: Droplet[];
  washCentre: Point;
  washRadius: number;
  washWaves: Wave[];
  /** Arc-length lookup: `lengths[i]` is the arc fraction at `t = i / (n - 1)`. */
  lengths: number[];
};

const BAND_SAMPLES = 56;
const STREAK_SAMPLES = 20;
const DROPLET_SAMPLES = 10;
const WASH_SAMPLES = 64;
const WASH_NOISE = 0.07;

/** Head travel ends at this share of the duration. */
export const SWOOSH_HEAD_END = 0.5;
/** The wash starts spreading at this share of the duration. */
export const SWOOSH_WASH_START = 0.34;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
const easeOutQuart = (t: number): number => 1 - (1 - t) ** 4;
const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const easeOutBack = (t: number): number => {
  const c = 1.7;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

const between = (random: SwooshRandom, min: number, max: number): number =>
  min + (max - min) * random();

const waves = (
  random: SwooshRandom,
  count: number,
  amplitude: number,
  minFrequency: number,
  maxFrequency: number,
): Wave[] =>
  Array.from({ length: count }, () => ({
    amplitude: amplitude * between(random, 0.4, 1),
    frequency: between(random, minFrequency, maxFrequency),
    phase: between(random, 0, Math.PI * 2),
  }));

const waveAt = (list: Wave[], position: number): number =>
  list.reduce(
    (sum, wave) =>
      sum + wave.amplitude * Math.sin(position * wave.frequency + wave.phase),
    0,
  );

const quadratic = (plan: SwooshPlan, t: number): Point => {
  const u = 1 - t;
  return {
    x: u * u * plan.start.x + 2 * u * t * plan.control.x + t * t * plan.end.x,
    y: u * u * plan.start.y + 2 * u * t * plan.control.y + t * t * plan.end.y,
  };
};

const tangent = (plan: SwooshPlan, t: number): Point => {
  const u = 1 - t;
  const dx =
    2 * u * (plan.control.x - plan.start.x) +
    2 * t * (plan.end.x - plan.control.x);
  const dy =
    2 * u * (plan.control.y - plan.start.y) +
    2 * t * (plan.end.y - plan.control.y);
  const length = Math.hypot(dx, dy) || 1;
  return { x: dx / length, y: dy / length };
};

/** Map an arc-length fraction to the curve parameter `t`. */
const parameterAt = (plan: SwooshPlan, arc: number): number => {
  const { lengths } = plan;
  const target = clamp01(arc);
  let low = 0;
  let high = lengths.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if ((lengths[middle] ?? 0) < target) low = middle;
    else high = middle;
  }
  const a = lengths[low] ?? 0;
  const b = lengths[high] ?? 1;
  const local = b === a ? 0 : (target - a) / (b - a);
  return (low + local) / (lengths.length - 1);
};

const frame = (plan: SwooshPlan, arc: number) => {
  const t = parameterAt(plan, arc);
  const point = quadratic(plan, t);
  const direction = tangent(plan, t);
  return { normal: { x: -direction.y, y: direction.x }, point };
};

const signedArea = (points: Point[]): number => {
  let area = 0;
  for (let index = 0; index < points.length; index += 1) {
    const a = points[index] as Point;
    const b = points[(index + 1) % points.length] as Point;
    area += a.x * b.y - b.x * a.y;
  }
  return area / 2;
};

/**
 * Draw a closed, smooth outline through the points: a Catmull-Rom spline
 * converted to cubic Bézier segments, so the edges curve instead of kinking
 * at every sample.
 */
const subPath = (points: Point[]): string => {
  if (points.length < 3) return '';
  const ordered = signedArea(points) < 0 ? [...points].reverse() : points;
  const count = ordered.length;
  const at = (index: number) => ordered[(index + count) % count] as Point;
  const format = (value: number) => value.toFixed(1);
  const pair = (point: Point) => `${format(point.x)} ${format(point.y)}`;
  let path = `M${pair(at(0))}`;
  for (let index = 0; index < count; index += 1) {
    const previous = at(index - 1);
    const current = at(index);
    const next = at(index + 1);
    const after = at(index + 2);
    const first = {
      x: current.x + (next.x - previous.x) / 6,
      y: current.y + (next.y - previous.y) / 6,
    };
    const second = {
      x: next.x - (after.x - current.x) / 6,
      y: next.y - (after.y - current.y) / 6,
    };
    path += `C${pair(first)} ${pair(second)} ${pair(next)}`;
  }
  return `${path}Z`;
};

/**
 * Pick every random property of one stroke. Pass a seeded `random` in tests;
 * the browser uses `Math.random`, so no two theme switches look the same.
 */
export function createSwooshPlan(
  width: number,
  height: number,
  random: SwooshRandom = Math.random,
): SwooshPlan {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const diagonal = Math.hypot(w, h);

  // Always bottom to top: from the bottom left to the top right, or mirrored
  // from the bottom right to the top left, chosen at random.
  const flipX = random() < 0.5;
  const place = (x: number, y: number): Point => ({
    x: (flipX ? 1 - x : x) * w,
    y: y * h,
  });

  const overshoot = between(random, 0.05, 0.1);
  const start = place(-overshoot, 1 + overshoot);
  const end = place(1 + overshoot, -overshoot);
  // A control point at the corner makes the curve pass about 25% from the
  // top and left; jitter it so every stroke bends a little differently.
  const control = place(
    between(random, -0.1, 0.12),
    between(random, -0.1, 0.12),
  );

  const plan: SwooshPlan = {
    control,
    droplets: Array.from({ length: Math.round(between(random, 5, 11)) }, () => {
      const side = random() < 0.72 ? 1 : -1;
      return {
        at: between(random, 0.25, 0.97),
        offset: side * between(random, 1.35, 2.6),
        radius: diagonal * between(random, 0.006, 0.022),
        wobble: { amplitude: 0.18, frequency: 3, phase: random() * 6.28 },
      };
    }),
    duration: Math.round(between(random, 1450, 1900)),
    edgeWaves: [waves(random, 3, 0.07, 3, 14), waves(random, 3, 0.07, 3, 14)],
    end,
    halfWidth: diagonal * between(random, 0.075, 0.11),
    height: h,
    hueShift: between(random, -16, 16),
    lengths: [],
    start,
    streaks: Array.from({ length: Math.round(between(random, 4, 7)) }, () => {
      const side = random() < 0.5 ? -1 : 1;
      return {
        lag: between(random, 0.02, 0.18),
        offset: side * between(random, 1.02, 1.32),
        start: between(random, 0, 0.35),
        thickness: between(random, 0.025, 0.07),
      };
    }),
    washCentre: { x: 0, y: 0 },
    washRadius: 0,
    washWaves: waves(random, 4, WASH_NOISE / 4, 2, 9).map((wave) => ({
      ...wave,
      frequency: Math.round(wave.frequency),
    })),
    width: w,
  };

  const steps = 256;
  const lengths = [0];
  let previous = quadratic(plan, 0);
  let total = 0;
  for (let index = 1; index <= steps; index += 1) {
    const next = quadratic(plan, index / steps);
    total += Math.hypot(next.x - previous.x, next.y - previous.y);
    lengths.push(total);
    previous = next;
  }
  plan.lengths = lengths.map((length) => length / (total || 1));

  // The wash grows from a random point beside the stroke, on the side that
  // still needs the most paint, until it covers the farthest corner.
  const washFrame = frame(plan, between(random, 0.35, 0.65));
  const centreCorner = place(1, 1);
  const towardsCorner =
    washFrame.normal.x * (centreCorner.x - washFrame.point.x) +
      washFrame.normal.y * (centreCorner.y - washFrame.point.y) >
    0
      ? 1
      : -1;
  plan.washCentre = {
    x: washFrame.point.x + washFrame.normal.x * towardsCorner * plan.halfWidth,
    y: washFrame.point.y + washFrame.normal.y * towardsCorner * plan.halfWidth,
  };
  const farthest = Math.max(
    ...[
      [0, 0],
      [w, 0],
      [0, h],
      [w, h],
    ].map(([x = 0, y = 0]) =>
      Math.hypot(x - plan.washCentre.x, y - plan.washCentre.y),
    ),
  );
  plan.washRadius = (farthest / (1 - WASH_NOISE)) * 1.03;

  return plan;
}

const band = (plan: SwooshPlan, head: number, swell: number): Point[] => {
  if (head <= 0) return [];
  const left: Point[] = [];
  const right: Point[] = [];
  const nose = 0.07;
  for (let index = 0; index <= BAND_SAMPLES; index += 1) {
    const arc = (head * index) / BAND_SAMPLES;
    const { point, normal } = frame(plan, arc);
    // Rounded, blunt brush front over the last part of the stroke.
    const fromHead = head - arc;
    const front =
      fromHead < nose ? Math.sqrt(1 - (1 - fromHead / nose) ** 2) : 1;
    const base = plan.halfWidth * swell * front;
    const position = arc * Math.PI * 2;
    const [leftWaves, rightWaves] = plan.edgeWaves;
    const l = base * (1 + waveAt(leftWaves, position));
    const r = base * (1 + waveAt(rightWaves, position));
    left.push({ x: point.x + normal.x * l, y: point.y + normal.y * l });
    right.push({ x: point.x - normal.x * r, y: point.y - normal.y * r });
  }
  return [...left, ...right.reverse()];
};

const streak = (
  plan: SwooshPlan,
  item: Streak,
  head: number,
  swell: number,
): Point[] => {
  const end = Math.min(head - item.lag, 1);
  if (end <= item.start) return [];
  const outer: Point[] = [];
  const inner: Point[] = [];
  for (let index = 0; index <= STREAK_SAMPLES; index += 1) {
    const share = index / STREAK_SAMPLES;
    const arc = item.start + (end - item.start) * share;
    const { point, normal } = frame(plan, arc);
    // Taper both ends like a dry bristle.
    const taper = Math.sin(Math.PI * share) ** 0.6;
    const centre = plan.halfWidth * swell * item.offset;
    const half = plan.halfWidth * swell * item.thickness * taper;
    outer.push({
      x: point.x + normal.x * (centre + half),
      y: point.y + normal.y * (centre + half),
    });
    inner.push({
      x: point.x + normal.x * (centre - half),
      y: point.y + normal.y * (centre - half),
    });
  }
  return [...outer, ...inner.reverse()];
};

const blob = (
  centre: Point,
  radius: number,
  wobble: Wave[],
  samples: number,
): Point[] => {
  if (radius <= 0.5) return [];
  return Array.from({ length: samples }, (_, index) => {
    const angle = (index / samples) * Math.PI * 2;
    const r = radius * (1 + waveAt(wobble, angle));
    return {
      x: centre.x + Math.cos(angle) * r,
      y: centre.y + Math.sin(angle) * r,
    };
  });
};

/**
 * Return the clip-path `path()` data for one moment of the stroke.
 * `progress` runs from 0 (nothing painted) to 1 (viewport fully covered).
 */
export function swooshClipPath(plan: SwooshPlan, progress: number): string {
  const p = clamp01(progress);
  if (p >= 1) {
    return `M0 0H${plan.width}V${plan.height}H0Z`;
  }

  const headProgress = clamp01(p / SWOOSH_HEAD_END);
  // Overshoot the end a little so the rounded front leaves the screen.
  const head = easeOutQuart(headProgress) * 1.08;
  // The brush presses down a little more as it travels.
  const swell = 0.7 + 0.55 * easeInOutCubic(clamp01(p / 0.8));

  const parts: string[] = [subPath(band(plan, head, swell))];

  for (const item of plan.streaks) {
    parts.push(subPath(streak(plan, item, head, swell)));
  }

  for (const droplet of plan.droplets) {
    const landed = clamp01((head - droplet.at) / 0.12);
    if (landed <= 0) continue;
    const { point, normal } = frame(plan, droplet.at);
    const distance = plan.halfWidth * swell * droplet.offset;
    parts.push(
      subPath(
        blob(
          {
            x: point.x + normal.x * distance,
            y: point.y + normal.y * distance,
          },
          droplet.radius * easeOutBack(landed),
          [droplet.wobble],
          DROPLET_SAMPLES,
        ),
      ),
    );
  }

  const washProgress = clamp01(
    (p - SWOOSH_WASH_START) / (1 - SWOOSH_WASH_START),
  );
  if (washProgress > 0) {
    parts.push(
      subPath(
        blob(
          plan.washCentre,
          plan.washRadius * easeInOutCubic(washProgress),
          plan.washWaves,
          WASH_SAMPLES,
        ),
      ),
    );
  }

  return parts.join('');
}

/**
 * CSS filter for the new theme while the paint "dries": slightly too vivid
 * and tinted at first, settling to no filter at the end.
 */
export function swooshFilter(plan: SwooshPlan, progress: number): string {
  const wet = 1 - easeInOutCubic(clamp01(progress));
  if (wet <= 0.001) return 'none';
  const saturate = 1 + 0.45 * wet;
  const brightness = 1 + 0.06 * wet;
  const hue = plan.hueShift * wet;
  return `saturate(${saturate.toFixed(3)}) brightness(${brightness.toFixed(3)}) hue-rotate(${hue.toFixed(1)}deg)`;
}

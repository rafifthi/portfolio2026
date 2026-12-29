import * as THREE from "three";
import { flashFrame } from "@/lib/flash";

/**
 * Galaxy wallpaper + "Core Run" mini game.
 *
 * One WebGL scene drives both: an open star tunnel that runs to a glowing core.
 * In idle mode it is an ambient wallpaper (slow drift + twinkle, or a single
 * still frame when motion is paused). In a run, a spaceship flies in from
 * behind the camera into the very same sky, with aliens to dodge or shoot down,
 * asteroids to dodge, warp streaks and a HUD fed through `onHud`. Nothing in the scene is
 * swapped between the two, so entering and leaving a run is one continuous shot.
 *
 * The render loop only runs while something moves: a paused wallpaper or a
 * paused run costs nothing but a redraw on resize.
 */

/** A shield lost to a collision, or an alien shot down. */
export type RunEvent = "hit" | "kill";

export type RunPhase = "idle" | "countdown" | "running" | "paused" | "crashed" | "finished";

export interface RunHud {
  phase: RunPhase;
  /** km/h */
  speed: number;
  /** metres left to the core */
  remaining: number;
  total: number;
  /** seconds since the start signal */
  elapsed: number;
  shields: number;
  /** 3, 2, 1 during the countdown, 0 otherwise */
  countdown: number;
  message: string;
  best: number | null;
  newBest: boolean;
}

export interface RunInput {
  left: boolean;
  right: boolean;
  boost: boolean;
  brake: boolean;
  /** Held to keep firing. */
  fire: boolean;
  /** Analog steering from the touch stick, -1 (left) to 1 (right); adds to left/right. */
  steer: number;
}

const NO_INPUT: RunInput = { left: false, right: false, boost: false, brake: false, fire: false, steer: 0 };

/** Ink: Manga, two values, black sky and paper. Anime: Retro Anime, painted (see DESIGN.md). */
export type SkyMode = "ink" | "anime";

interface Palette {
  /** The sky, and the ink side of every printed material. */
  bg: THREE.Color;
  /** Stars, speed lines, hulls, line art and the planet's light side. */
  paper: THREE.Color;
  /** The starburst core and the ship's exhaust. */
  core: THREE.Color;
  /** The stars: paper in Manga, pale cyan in Retro Anime. */
  star: THREE.Color;
}

const PALETTES: Record<SkyMode, Palette> = {
  ink: { bg: new THREE.Color("#000000"), paper: new THREE.Color("#f3f1ec"), core: new THREE.Color("#f3f1ec"), star: new THREE.Color("#f3f1ec") },
  // Matches the anime-* tokens in globals.css: near-black sky, cel paper, a violet-white light.
  anime: { bg: new THREE.Color("#05040b"), paper: new THREE.Color("#f4ecdc"), core: new THREE.Color("#e6d4ff"), star: new THREE.Color("#b9b3d6") },
};

/**
 * Retro Anime's painted world, matching the anime-* tokens in globals.css. Only
 * the painted layers read these (the sky, the lit planet, the core's glow), and
 * those layers are hidden in Manga mode, so they need no per-mode copy.
 */
const PAINT = {
  skyTop: new THREE.Color("#05040b"),
  violet: new THREE.Color("#1a0d2a"),
  horizon: new THREE.Color("#7a0d1c"),
  horizonHot: new THREE.Color("#e0253a"),
  dusk: new THREE.Color("#1a1230"),
  cloudLit: new THREE.Color("#f3b6a4"),
  cloudShade: new THREE.Color("#5a3f86"),
  line: new THREE.Color("#17142c"),
  // The planet: a dark Earth under red air, its oceans and land barely lit.
  ocean: new THREE.Color("#0c1a33"),
  oceanDeep: new THREE.Color("#060c1e"),
  land: new THREE.Color("#1f2a26"),
  landShade: new THREE.Color("#121a18"),
  cloud: new THREE.Color("#8a8fa6"),
  cloudShadeEarth: new THREE.Color("#3a3f58"),
  atmo: new THREE.Color("#b3152b"),
  atmoEdge: new THREE.Color("#ff5a5a"),
  night: new THREE.Color("#030308"),
  lightWarm: new THREE.Color("#ffd9a8"),
  // Rocks: cold grey-mauve stone with a near-black violet shadow (lit faces sit at 42% of the way up).
  rockDark: new THREE.Color("#120c1e"),
  rockLit: new THREE.Color("#b9a7b5"),
  // The alien drifters: a red cel pair.
  alienLit: new THREE.Color("#e8414a"),
  alienDark: new THREE.Color("#6e1430"),
  /** Manga only: the aliens' red outline glow, the one colour in the black-and-white sky. */
  alienGlow: new THREE.Color("#ff2f45"),
};
const STAR_OPACITY = 0.95;

/** The winged fighter's held wing poses: 0 folded back, 1 fanned wide. */
const WING_POSES = { folded: 0, cruise: 0.45, spread: 1 } as const;

/** World size of the starburst plane; the long rays reach out past the orbit. */
const BURST_SIZE = 1000;

// World layout (units are arbitrary "world" units; the camera sits at z≈17).
const CORE_Z = -874;
const CORE_RADIUS = 46;
const CORE_Y = 2.6;
const STAR_Z_MIN = CORE_Z - 34;
const STAR_Z_RANGE = 18 - STAR_Z_MIN;

// Game tuning.
const RUN_DISTANCE = 3000; // metres to the core
const WORLD_PER_METER = 0.6;
const MAX_SPEED = 320;
const CRUISE_SPEED = 150;
const BRAKE_SPEED = 60;
const CRAFT_SCALE = 0.5;
const DRIFTER_SCALE = 0.46;
const ALIEN_SCALE = DRIFTER_SCALE * 1.15;
/** Widest the flight corridor gets; narrow screens clamp it to what is visible. */
const MAX_LANE = 5.2;
const SHIP_Z = 7.5;
const SHIP_Y = 0.2;
const SHIP_HALF_W = 1.0 * CRAFT_SCALE;
const SHIP_HALF_L = 1.3 * CRAFT_SCALE;
const MAX_SHIELDS = 3;
const SPAWN_Z = -300;

// Weapon tuning. One shot is a pair of bolts, one from each rail, and counts as one hit.
const ALIEN_HITS = 3;
const FIRE_INTERVAL = 0.2; // seconds between shots while fire is held
const SHOT_SPEED = 190; // world units a second
const SHOT_RANGE_Z = -170; // shots die out here, before aliens are too small to aim at
const SHOT_HALF_W = 0.3;
const BURST_STEPS = [0.7, 1, 0.6]; // held sizes of an impact star, a twelfth of a second each

const BEST_KEY = "galaxy-core-run-best";

const IDLE_CAMERA = new THREE.Vector3(0, 2.7, 17);
const RUN_CAMERA = new THREE.Vector3(0, 3.1, 16);
/** The ship enters from behind and below the camera, and leaves ahead toward the core. */
const SHIP_ENTRY_Z = 22;
const LEAVE_SECONDS = 1.6;

const MESSAGES: { at: number; text: string }[] = [
  { at: 0, text: "Three shots take down an alien." },
  { at: 0.25, text: "Traffic thickens near the middle." },
  { at: 0.5, text: "Halfway. The core is listening." },
  { at: 0.75, text: "Almost there. Don't blink." },
  { at: 0.92, text: "Into the light." },
];

const STAR_COMMON = /* glsl */ `
  uniform float uTravel;
  uniform float uTime;
  uniform float uWarp;
  uniform float uPixelRatio;
  uniform float uZMin;
  uniform float uZRange;
  uniform vec3 uInk;

  vec3 starPos(vec3 p, float flow) {
    if (flow > 0.5) {
      p.z = uZMin + mod(p.z - uZMin + uTravel, uZRange);
    }
    return p;
  }

  float seamFade(float z, float flow) {
    if (flow < 0.5) return 1.0;
    float t = (z - uZMin) / uZRange;
    return smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.96, 1.0, t));
  }
`;

const POINTS_VERT = /* glsl */ `
  ${STAR_COMMON}
  attribute float aFlow;
  attribute float aSize;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 p = starPos(position, aFlow);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    float att = clamp(240.0 / max(depth, 1.0), 0.55, 3.0);
    gl_PointSize = aSize * uPixelRatio * att;
    float twinkle = 0.62 + 0.38 * sin(uTime * (0.5 + aPhase * 1.8) + aPhase * 6.2831);
    vAlpha = twinkle * seamFade(p.z, aFlow) * smoothstep(0.5, 7.0, depth) * (1.0 - 0.55 * uWarp * aFlow);
  }
`;

const POINTS_FRAG = /* glsl */ `
  uniform vec3 uInk;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    // A hard-edged dot, like a speck of white ink: no soft falloff.
    float d = length(gl_PointCoord - 0.5);
    float a = 1.0 - smoothstep(0.36, 0.46, d);
    if (a < 0.01) discard;
    gl_FragColor = vec4(uInk, a * vAlpha * uOpacity);
  }
`;

/**
 * Ships and rocks are printed, not lit: one hard light step, each side filled
 * with paper, ink, or a screened tone (45° dots, or diagonal hatching).
 * Normals come from screen derivatives, so every facet reads flat, like a cel.
 */
const TOON_VERT = /* glsl */ `
  varying vec3 vViewPos;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;
const TOON_FRAG = /* glsl */ `
  uniform vec3 uPaper;
  uniform vec3 uInk;
  uniform float uPR;
  uniform float uLitTone;
  uniform float uShadeTone;
  uniform float uPainted;
  uniform vec3 uCelDark;
  uniform vec3 uRim;
  uniform float uHatch;
  uniform float uTinted;
  uniform vec3 uTintDark;
  uniform vec3 uTintLit;
  varying vec3 vViewPos;

  float printTone(float tone, vec2 frag) {
    if (tone >= 0.999) return 1.0;
    if (tone <= 0.001) return 0.0;
    float cell = 4.0 * uPR;
    if (uHatch > 0.5) {
      float v = abs(mod(frag.x + frag.y, cell) / cell - 0.5) * 2.0;
      float aa = 1.0 / cell;
      return 1.0 - smoothstep(tone - aa, tone + aa, v);
    }
    vec2 r = mat2(0.7071, -0.7071, 0.7071, 0.7071) * frag;
    vec2 g = mod(r, cell) - 0.5 * cell;
    float rad = cell * sqrt(tone / 3.14159);
    return 1.0 - smoothstep(rad - 0.6, rad + 0.6, length(g));
  }

  void main() {
    vec3 n = normalize(cross(dFdx(vViewPos), dFdy(vViewPos)));
    float light = dot(n, normalize(vec3(0.35, 0.8, 0.5)));
    float tone = light > 0.12 ? uLitTone : uShadeTone;
    if (uPainted > 0.5) {
      // Retro Anime: painted like a 90s cel. Three hard values, no gradients:
      // a cool violet shadow, the base colour, and a highlight shape where the
      // light hits square on. Tinted parts (the alien) take their own cel pair.
      vec3 lo = uTinted > 0.5 ? uTintDark : uCelDark;
      vec3 hi = uTinted > 0.5 ? uTintLit : uPaper;
      vec3 col = mix(lo, hi, tone);
      // The highlight cel: a paler, warmer step of the base, only on lit faces.
      col = mix(col, mix(hi, vec3(1.0, 0.98, 0.93), 0.55), step(0.78, light) * step(0.5, tone));
      vec3 v = normalize(-vViewPos);
      // Kira: a hard white glint where the light reflects straight at the camera.
      float spec = dot(reflect(-normalize(vec3(0.35, 0.8, 0.5)), n), v);
      col = mix(col, vec3(1.0), step(0.93, spec) * 0.9);
      // Back-light: the core sits behind everything, so edges turned away from
      // the camera catch a bold orange rim, the strongest light in the frame.
      float rim = 1.0 - abs(dot(n, v));
      col = mix(col, uRim, step(0.82, rim) * 0.85);
      gl_FragColor = vec4(col, 1.0);
    } else {
      gl_FragColor = vec4(mix(uInk, uPaper, printTone(tone, gl_FragCoord.xy)), 1.0);
    }
    #include <colorspace_fragment>
  }
`;

/** Line art: a back-face shell pushed out along the normals, filled with paper. */
const OUTLINE_VERT = /* glsl */ `
  uniform float uThick;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * uThick, 1.0);
  }
`;
const OUTLINE_FRAG = /* glsl */ `
  uniform vec3 uPaper;
  uniform float uPainted;
  uniform vec3 uLine;
  void main() {
    // Manga draws paper line art on ink; a cel is outlined in dark line ink.
    gl_FragColor = vec4(uPainted > 0.5 ? uLine : uPaper, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * Danger glow for Manga's aliens: a red back-face shell beyond the paper line.
 * Opaque near the body and fading out toward the shell's own silhouette, so it
 * reads as a red outline with a soft halo against the black sky. Hidden in Retro
 * Anime, where the alien is already painted red.
 */
const GLOW_VERT = /* glsl */ `
  uniform float uThick;
  varying float vFacing;
  void main() {
    vec4 view = modelViewMatrix * vec4(position + normal * uThick, 1.0);
    vec3 n = normalize(normalMatrix * normal);
    vFacing = abs(dot(n, normalize(-view.xyz)));
    gl_Position = projectionMatrix * view;
  }
`;
const GLOW_FRAG = /* glsl */ `
  uniform vec3 uGlow;
  uniform float uPainted;
  uniform float uStrength;
  varying float vFacing;
  void main() {
    if (uPainted > 0.5) discard;
    float a = uStrength * smoothstep(0.0, 0.55, vFacing);
    gl_FragColor = vec4(uGlow, a);
    #include <colorspace_fragment>
  }
`;

/**
 * Speed lines, as in a manga action panel: thin wedges converging on the core,
 * more of them the faster you go, redrawn on twos (12 times a second).
 * Drawn at the far plane, so the ship and rocks stay in front of them.
 */
const SPEED_VERT = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;
const SPEED_FRAG = /* glsl */ `
  uniform vec2 uRes;
  uniform vec2 uCore;
  uniform float uWarp;
  uniform float uTick;
  uniform float uPR;
  uniform vec3 uPaper;
  uniform float uPainted;
  uniform vec3 uGlow;

  float hash(float n) { return fract(sin(n * 91.345 + 3.7) * 47453.21); }

  void main() {
    float warp = clamp(uWarp, 0.0, 1.0);
    vec2 p = gl_FragCoord.xy - uCore;
    float r = length(p);
    const float N = 420.0;
    float f = (atan(p.y, p.x) / 6.28318 + 0.5) * N;
    float bin = floor(f);
    // Each line lives ~0.75s on its own staggered clock and drifts outward while
    // it lives, so a frame changes only about one line in nine. Re-rolling every
    // line each frame would strobe a large share of the screen at 12 Hz (WCAG 2.3.1).
    float life = uTick / 0.75 + hash(bin * 1.7);
    float seed = bin + floor(life) * 131.0;
    // Kept sparse: about one bin in twelve at full boost, and only out toward the
    // screen edges, so the lines suggest speed without crowding the frame.
    if (hash(seed) > 0.015 + 0.07 * warp) discard;
    float side = min(uRes.x, uRes.y);
    float start = (0.55 + 0.45 * hash(seed * 3.1) + 0.2 * fract(life)) * side * (1.25 - 0.3 * warp);
    if (r < start) discard;
    // A wedge: zero width at its inner end, a few px wide at the screen edge.
    float w = min(2.0 * uPR, (0.5 + 1.2 * hash(seed * 7.7)) * uPR * (r - start) / (0.45 * side));
    float d = abs(fract(f) - 0.5) * (6.28318 / N) * r;
    float a = 1.0 - smoothstep(0.5 * w, 0.5 * w + uPR, d);
    vec3 col = uPaper;
    if (uPainted > 0.5) {
      // Retro Anime: the lines are light, warm, with a soft halo around each.
      float halo = 1.0 - smoothstep(0.5 * w, 0.5 * w + 3.0 * uPR, d);
      a = max(a, 0.25 * halo);
      col = uGlow;
    }
    if (a < 0.01) discard;
    gl_FragColor = vec4(col, 0.6 * a * smoothstep(0.0, 0.15, uWarp));
    #include <colorspace_fragment>
  }
`;

/**
 * A planet's limb along the bottom of the sky, printed in screentone: a band of
 * atmosphere dots over the edge, then foreshortened cloud bands. Drawn in
 * screen space (it stays put while the sky moves) and dropped away for Core Run.
 */
const PLANET_COMMON = /* glsl */ `
  uniform vec2 uRes;
  uniform float uPR;
  uniform float uDrop;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(17.3, 9.1);
      a *= 0.5;
    }
    return v;
  }

  // The planet: a big circle whose edge rises gently to the right along the
  // bottom of the screen. d > 0 inside the planet, in device px.
  float planetTop() { return uRes.y * 0.2; }
  float planetAtmo() { return uRes.y * 0.05; }
  // Round enough that it reads as a globe seen from orbit, not a flat horizon.
  float planetR() { return max(uRes.x, uRes.y) * 1.3; }
  vec2 planetC() {
    float top = planetTop();
    float Rp = planetR();
    return vec2(uRes.x * 0.72, top - Rp - uDrop * (top + planetAtmo() * 1.5));
  }
  float planetD(vec2 frag) { return planetR() - length(frag - planetC()); }
`;

/**
 * Retro Anime's sky, painted as 90s cel backgrounds were: an airbrushed
 * gradient from deep blue through violet into a hot band over the horizon,
 * with soft cumulus banked along it. Drawn first, behind the stars; hidden in
 * Manga mode, where the sky is the flat clear colour.
 */
const SKY_VERT = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.99999, 1.0);
  }
`;
const SKY_FRAG = /* glsl */ `
  ${PLANET_COMMON}
  uniform float uTime;
  uniform vec2 uCore;
  uniform vec3 uTop;
  uniform vec3 uViolet;
  uniform vec3 uHorizon;
  uniform vec3 uHot;
  uniform vec3 uCloudLit;
  uniform vec3 uCloudShade;

  void main() {
    vec2 frag = gl_FragCoord.xy;
    float H = uRes.y;
    // Height above the horizon, as a share of the screen height.
    float h = max(0.0, -planetD(frag)) / H;

    // The airbrush: near-black space, a bruised violet low down, and a
    // blood-red band of air glowing just over the limb.
    vec3 col = mix(uHot, uHorizon, smoothstep(0.0, 0.06, h));
    col = mix(col, uViolet, smoothstep(0.04, 0.32, h));
    col = mix(col, uTop, smoothstep(0.2, 0.7, h));

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const LIMB_VERT = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;
const LIMB_FRAG = /* glsl */ `
  ${PLANET_COMMON}
  uniform vec3 uPaper;
  uniform vec3 uInk;
  uniform float uPainted;
  uniform vec3 uOcean;
  uniform vec3 uOceanDeep;
  uniform vec3 uLand;
  uniform vec3 uLandShade;
  uniform vec3 uCloud;
  uniform vec3 uCloudShade;
  uniform vec3 uAtmo;
  uniform vec3 uAtmoEdge;
  uniform vec3 uNight;

  // An Earth seen from orbit. Coordinates run along the limb and down into the
  // disc, squashed toward the edge (foreshortening), so oceans, continents and
  // cloud swirls all lie on the curve of the globe.
  vec2 surface(vec2 frag, float d, float top) {
    vec2 C = planetC();
    float along = atan(frag.x - C.x, frag.y - C.y) * planetR();
    return vec2(along / (uRes.x * 0.16), sqrt(d) * 3.4 / sqrt(top));
  }
  float continents(vec2 q) { return fbm(q * vec2(0.55, 0.8) + vec2(41.0, 7.0)); }
  float cloudCover(vec2 q) {
    // Swirls: the noise is pushed around by itself, so the cloud bands curl.
    vec2 w = vec2(fbm(q * 0.8 + vec2(3.1, 1.7)), fbm(q * 0.8 + vec2(8.3, 2.9)));
    return fbm(q * vec2(1.2, 1.7) + 1.6 * w);
  }

  // Retro Anime: painted as a cel background. Flat colour areas with one hard
  // shadow step each, a glowing blue atmosphere, and night rising from below.
  vec4 painted(vec2 frag, float d, float top, float atmo) {
    if (d < 0.0) {
      // The atmosphere: a blue glow over the edge, fading out into the sky.
      float t = 1.0 + d / (atmo * 2.4);
      vec3 col = mix(uAtmo, uAtmoEdge, smoothstep(0.75, 1.0, t));
      return vec4(col, t * t * 0.9);
    }
    vec2 q = surface(frag, d, top);
    float land = continents(q);
    vec3 col = mix(uOcean, uOceanDeep, step(0.5, fbm(q * 1.3 + 2.0) + d / (top * 2.2)));
    if (land > 0.56) col = mix(uLand, uLandShade, step(0.62, fbm(q * 2.2 + 9.0)));
    float cloud = cloudCover(q);
    col = mix(col, uCloudShade, step(0.54, cloud));
    col = mix(col, uCloud, step(0.6, cloud));
    // The atmosphere seen through the edge: a bright line, then a blue haze inward.
    col = mix(col, uAtmo, (1.0 - smoothstep(0.0, atmo * 0.9, d)) * 0.55);
    col = mix(col, uAtmoEdge, 1.0 - smoothstep(0.0, 2.5 * uPR, d));
    // The globe dims gently toward the bottom edge; no hard night shape, so the
    // Earth stays whole. The footer sits on its own ink knockouts.
    col = mix(col, uNight, 0.45 * smoothstep(top * 0.5, top * 1.2, d));
    return vec4(col, 1.0);
  }

  void main() {
    vec2 frag = gl_FragCoord.xy;
    float top = planetTop();       // the limb's highest point above the bottom edge
    float atmo = planetAtmo();     // depth of the atmosphere band
    float d = planetD(frag);       // > 0 inside the planet, in device px
    if (d < -atmo * (uPainted > 0.5 ? 2.4 : 1.0)) discard;
    if (uPainted > 0.5) {
      gl_FragColor = painted(frag, d, top, atmo);
      #include <colorspace_fragment>
      return;
    }

    float tone;
    if (d < 0.0) {
      // Atmosphere: screentone thinning out into the sky.
      float t = 1.0 + d / atmo;
      tone = 0.55 * t * t;
    } else {
      // Manga: Earth printed in screentone. Oceans a light screen, continents a
      // heavier one, clouds nearly solid paper, darkening toward the night side.
      vec2 q = surface(frag, d, top);
      tone = continents(q) > 0.56 ? 0.4 : 0.1;
      tone = mix(tone, 0.88, smoothstep(0.54, 0.62, cloudCover(q)));
      // A blaze of light along the edge, and a darker body toward the bottom so the footer reads.
      tone = max(tone, (1.0 - smoothstep(0.0, 18.0 * uPR, d)) * 0.85);
      tone *= 1.0 - 0.7 * smoothstep(top * 0.45, top * 1.1, d);
      // The status footer's strip stays in shadow, wherever the clouds fall.
      tone *= mix(0.3, 1.0, smoothstep(30.0 * uPR, 64.0 * uPR, frag.y));
    }

    // Print it: a fine 45° dot screen, 3 css px per cell, dot area = tone.
    float cell = 3.0 * uPR;
    vec2 r = mat2(0.7071, -0.7071, 0.7071, 0.7071) * frag;
    vec2 g = mod(r, cell) - 0.5 * cell;
    float rad = cell * sqrt(clamp(tone, 0.0, 1.0) / 3.14159);
    float ink = 1.0 - smoothstep(rad - 0.6, rad + 0.6, length(g));
    // The edge itself is one solid hairline.
    float rim = 1.0 - smoothstep(0.75 * uPR, 1.5 * uPR, abs(d));
    ink = max(ink, rim);

    // Inside, the planet hides the stars behind it; outside, only the dots print.
    gl_FragColor = d >= 0.0 ? vec4(mix(uInk, uPaper, ink), 1.0) : vec4(uPaper, ink);
    #include <colorspace_fragment>
  }
`;

/**
 * The core as an ink illustrator draws a sun seen from orbit: a white point,
 * four long hairline rays at uneven angles, and a crown of short spikes.
 * Painted once into a canvas texture; hard edges, no glow.
 */
function drawStarburst(): HTMLCanvasElement {
  const size = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const c = size / 2;
  const unit = size / BURST_SIZE; // texture px per world unit
  ctx.fillStyle = "#ffffff";

  const ray = (degrees: number, length: number, base: number) => {
    const a = (degrees * Math.PI) / 180;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    ctx.beginPath();
    ctx.moveTo(c + nx * base, c + ny * base);
    ctx.lineTo(c + Math.cos(a) * length, c + Math.sin(a) * length);
    ctx.lineTo(c - nx * base, c - ny * base);
    ctx.closePath();
    ctx.fill();
  };

  // Four long rays, deliberately not a neat plus: two near-opposite pairs, skewed.
  const long: [number, number][] = [
    [-28, 0.98],
    [151, 0.9],
    [-104, 0.62],
    [79, 0.7],
  ];
  for (const [deg, reach] of long) ray(deg, reach * c, 4.5);

  // A crown of short spikes, seeded so the drawing is the same on every visit.
  let seed = 7;
  const next = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 16; k++) {
    const deg = (360 / 16) * k + (next() - 0.5) * 12;
    const len = (k % 2 === 0 ? 84 : 46) * unit * (0.75 + next() * 0.5);
    ray(deg, len, 4);
  }

  // The point itself.
  ctx.beginPath();
  ctx.arc(c, c, 17 * unit, 0, Math.PI * 2);
  ctx.fill();
  return canvas;
}

/**
 * Retro Anime's light: the starburst again, airbrushed. A wide halo plus the
 * rays and spikes drawn with a blur, laid additively under the hard drawing.
 * Glow is for light sources only (see DESIGN.md), so nothing else gets one.
 */
function drawStarburstGlow(): HTMLCanvasElement {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const c = size / 2;
  const unit = size / BURST_SIZE;

  const halo = ctx.createRadialGradient(c, c, 0, c, c, 150 * unit);
  halo.addColorStop(0, "rgba(255,255,255,0.95)");
  halo.addColorStop(0.18, "rgba(255,255,255,0.5)");
  halo.addColorStop(0.55, "rgba(255,255,255,0.12)");
  halo.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // The rays' glow: the same angles as drawStarburst, softened with a canvas shadow.
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 16;
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  const ray = (degrees: number, length: number, base: number) => {
    const a = (degrees * Math.PI) / 180;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    ctx.beginPath();
    ctx.moveTo(c + nx * base, c + ny * base);
    ctx.lineTo(c + Math.cos(a) * length, c + Math.sin(a) * length);
    ctx.lineTo(c - nx * base, c - ny * base);
    ctx.closePath();
    ctx.fill();
  };
  for (const [deg, reach] of [[-28, 0.98], [151, 0.9], [-104, 0.62], [79, 0.7]]) ray(deg, reach * c, 5);
  return canvas;
}

type Obstacle = {
  mesh: THREE.Object3D;
  kind: "drifter" | "asteroid";
  halfW: number;
  halfL: number;
  speed: number; // km/h toward the core (0 for asteroids)
  spin: number;
  active: boolean;
  /** Alien tentacle joints, swayed each frame. */
  joints?: { pivot: THREE.Object3D; phase: number; seg: number; side: number }[];
  /** Alien tentacles, torn off in pairs as it takes hits. */
  limbs?: THREE.Object3D[];
  /** Shots left to defeat an alien. */
  hp: number;
  /** Seconds of the swollen hit pose left. */
  recoil: number;
};

type Shot = { mesh: THREE.Object3D; active: boolean };
type Burst = { mesh: THREE.Mesh; size: number; age: number; active: boolean };

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function readBest(): number | null {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    const value = raw ? Number(raw) : NaN;
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

export interface GalaxyEngineOptions {
  motionPaused: boolean;
  mode: SkyMode;
}

export class GalaxyEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private canvas: HTMLCanvasElement;
  private resizeObserver: ResizeObserver;

  private starUniforms: Record<string, THREE.IUniform>;
  private speedLines: THREE.Mesh;
  private speedUniforms: Record<string, THREE.IUniform>;
  /** Every toon and outline material, so the pixel ratio and paper stay in step. */
  private printMaterials: THREE.ShaderMaterial[] = [];
  /** Every colour value that plays a palette role; setMode() rewrites them in place. */
  private roleColors: Record<keyof Palette, THREE.Color[]> = { bg: [], paper: [], core: [], star: [] };
  /** 1 in Retro Anime: the painted layers (sky, lit planet, core glow) draw. */
  private painted = { value: 0 };
  private sky: THREE.Mesh;
  private skyUniforms: Record<string, THREE.IUniform>;
  private coreGlow: THREE.Mesh;
  /** The winged fighter's four wing hinges, and the pose they're held in (0 folded, 1 spread). */
  private wings: { pivot: THREE.Group; side: 1 | -1; tier: 0 | 1 }[] = [];
  private wingPose: number = WING_POSES.cruise;
  private wingHold = 0;
  /** Glow sprites behind the player's engines; Retro Anime only. */
  private exhaustGlows: THREE.Sprite[] = [];
  private palette: Palette;
  private burstMaterial: THREE.MeshBasicMaterial;
  private limb: THREE.Mesh;
  private limbUniforms: Record<string, THREE.IUniform>;
  /** 0: the planet sits along the bottom of the sky; 1: dropped out of view for Core Run. */
  private limbDrop = 0;
  private coreGroup = new THREE.Group();
  private ship = new THREE.Group();
  private hullMaterial: THREE.ShaderMaterial;
  /** Exhaust cones of the player's ship; their length follows the throttle. */
  private flames: THREE.Mesh[] = [];
  private laneLimit = MAX_LANE;
  private obstacles: Obstacle[] = [];
  private shots: Shot[] = [];
  private bursts: Burst[] = [];
  private disposables: { dispose: () => void }[] = [];

  private motionPaused: boolean;
  private hidden = false;
  private disposed = false;
  private raf = 0;
  private last = 0;

  // Shared motion state
  private time = 0;
  private travel = 0;
  private warp = 0;
  private shake = 0;
  private returning = 0; // seconds of "back to wallpaper" easing left
  private leaving = false; // the ship is flying off ahead while the sky settles
  private entryLift = 0; // how far below its flight line the ship still is while arriving

  // Run state
  private phase: RunPhase = "idle";
  private input: RunInput = { ...NO_INPUT };
  private fireCooldown = 0;
  /** A tap shorter than a frame still gets its shot. */
  private fireQueued = false;
  private speed = 0;
  private shipX = 0;
  private shipVX = 0;
  private remaining = RUN_DISTANCE;
  private elapsed = 0;
  private shields = MAX_SHIELDS;
  private countdown = 0;
  private invulnerable = 0;
  private spawnBudget = 0;
  private lastSpawnX = 99;
  private phaseTimer = 0;
  private best: number | null = null;
  private newBest = false;
  private hudListener: ((hud: RunHud) => void) | null = null;
  private eventListener: ((event: RunEvent) => void) | null = null;
  private hudTimer = 0;

  constructor(canvas: HTMLCanvasElement, options: GalaxyEngineOptions) {
    this.canvas = canvas;
    this.motionPaused = options.motionPaused;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 2000);
    this.camera.position.copy(IDLE_CAMERA);

    const compact = window.innerWidth < 640;
    this.palette = PALETTES[options.mode];
    this.painted.value = options.mode === "anime" ? 1 : 0;

    // ── Stars ────────────────────────────────────────────────────────────
    const tunnelCount = compact ? 2600 : 5200;
    const clusterCount = compact ? 900 : 1800;
    const total = tunnelCount + clusterCount;
    const positions = new Float32Array(total * 3);
    const flows = new Float32Array(total);
    const sizes = new Float32Array(total);
    const phases = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      const tunnel = i < tunnelCount;
      let x: number, y: number, z: number;
      if (tunnel) {
        // A loose cylinder around the bridge; perspective packs the far end
        // around the core, which gives the dense cluster for free.
        const angle = Math.random() * Math.PI * 2;
        const radius = 7 + Math.pow(Math.random(), 0.75) * 280;
        x = Math.cos(angle) * radius;
        y = CORE_Y + Math.sin(angle) * radius * 0.8;
        z = STAR_Z_MIN + Math.random() * STAR_Z_RANGE;
        flows[i] = 1;
      } else {
        // Extra dust hugging the core, kept clear of the bright point.
        const angle = Math.random() * Math.PI * 2;
        const radius = CORE_RADIUS * 1.25 + Math.pow(Math.random(), 1.8) * 170;
        x = Math.cos(angle) * radius;
        y = CORE_Y + Math.sin(angle) * radius;
        z = CORE_Z - rand(5, 90);
        flows[i] = 0;
      }
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      sizes[i] = tunnel ? rand(0.8, 2.6) : rand(1.6, 3.6);
      phases[i] = Math.random();
    }

    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeometry.setAttribute("aFlow", new THREE.BufferAttribute(flows, 1));
    starGeometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    starGeometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const sharedStarUniforms = () => ({
      uTravel: { value: 0 },
      uTime: { value: 0 },
      uWarp: { value: 0 },
      uPixelRatio: { value: this.renderer.getPixelRatio() },
      uZMin: { value: STAR_Z_MIN },
      uZRange: { value: STAR_Z_RANGE },
      uInk: { value: this.role("star") },
      uOpacity: { value: STAR_OPACITY },
    });

    this.starUniforms = sharedStarUniforms();
    const starMaterial = new THREE.ShaderMaterial({
      uniforms: this.starUniforms,
      vertexShader: POINTS_VERT,
      fragmentShader: POINTS_FRAG,
      transparent: true,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeometry, starMaterial);
    stars.frustumCulled = false;
    this.scene.add(stars);

    // ── Painted sky (Retro Anime only; drawn first, behind everything) ──
    this.skyUniforms = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uPR: { value: this.renderer.getPixelRatio() },
      uDrop: { value: 0 },
      uTime: { value: 0 },
      uCore: { value: new THREE.Vector2(0, 0) },
      uTop: { value: PAINT.skyTop },
      uViolet: { value: PAINT.violet },
      uHorizon: { value: PAINT.horizon },
      uHot: { value: PAINT.horizonHot },
      uCloudLit: { value: PAINT.cloudLit },
      uCloudShade: { value: PAINT.cloudShade },
    };
    this.sky = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.skyUniforms,
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        depthTest: false,
        depthWrite: false,
      })
    );
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);

    // ── Speed lines (screen space, replace the old warp streaks) ─────────
    this.speedUniforms = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uCore: { value: new THREE.Vector2(0, 0) },
      uWarp: { value: 0 },
      uTick: { value: 0 },
      uPR: { value: this.renderer.getPixelRatio() },
      uPaper: { value: this.role("paper") },
      uPainted: this.painted,
      uGlow: { value: PAINT.lightWarm },
    };
    this.speedLines = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.speedUniforms,
        vertexShader: SPEED_VERT,
        fragmentShader: SPEED_FRAG,
        transparent: true,
        depthWrite: false,
      })
    );
    this.speedLines.frustumCulled = false;
    this.speedLines.renderOrder = 5;
    this.speedLines.visible = false;
    this.scene.add(this.speedLines);

    // ── Core: a drawn starburst ──────────────────────────────────────────
    const burstTexture = new THREE.CanvasTexture(drawStarburst());
    burstTexture.colorSpace = THREE.SRGBColorSpace;
    burstTexture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.disposables.push(burstTexture);
    this.burstMaterial = new THREE.MeshBasicMaterial({
      map: burstTexture,
      transparent: true,
      depthWrite: false,
    });
    // Built-in materials copy a colour they're given, so track their own one.
    this.role("core", this.burstMaterial.color);
    const burst = new THREE.Mesh(new THREE.PlaneGeometry(BURST_SIZE, BURST_SIZE), this.burstMaterial);
    burst.renderOrder = 1;
    this.coreGroup.add(burst);

    // Retro Anime's glow under the drawing, in the core colour, added to the sky.
    const glowTexture = new THREE.CanvasTexture(drawStarburstGlow());
    glowTexture.colorSpace = THREE.SRGBColorSpace;
    this.disposables.push(glowTexture);
    const glowMaterial = new THREE.MeshBasicMaterial({
      map: glowTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.role("core", glowMaterial.color);
    this.coreGlow = new THREE.Mesh(new THREE.PlaneGeometry(BURST_SIZE, BURST_SIZE), glowMaterial);
    this.coreGlow.renderOrder = 0;
    this.coreGroup.add(this.coreGlow);
    this.coreGroup.position.set(0, CORE_Y, CORE_Z);

    // ── Planet limb (screen space, drawn over the sky) ───────────────────
    this.limbUniforms = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uPR: { value: this.renderer.getPixelRatio() },
      uDrop: { value: 0 },
      uPaper: { value: this.role("paper") },
      uInk: { value: this.role("bg") },
      uPainted: this.painted,
      uOcean: { value: PAINT.ocean },
      uOceanDeep: { value: PAINT.oceanDeep },
      uLand: { value: PAINT.land },
      uLandShade: { value: PAINT.landShade },
      uCloud: { value: PAINT.cloud },
      uCloudShade: { value: PAINT.cloudShadeEarth },
      uAtmo: { value: PAINT.atmo },
      uAtmoEdge: { value: PAINT.atmoEdge },
      uNight: { value: PAINT.night },
    };
    this.limb = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.limbUniforms,
        vertexShader: LIMB_VERT,
        fragmentShader: LIMB_FRAG,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      })
    );
    this.limb.frustumCulled = false;
    this.limb.renderOrder = 10;
    this.scene.add(this.limb);
    this.scene.add(this.coreGroup);

    // ── Player ship (no scene lights: every material is printed, see TOON_FRAG) ──
    // Paper hull with a screentoned shadow side.
    this.hullMaterial = this.printMaterial(1, 0.32, false);
    this.buildFleet();
    this.ship.visible = false;
    this.ship.scale.setScalar(CRAFT_SCALE);
    this.scene.add(this.ship);

    this.applyPalette();
    this.applyPainted();
    this.best = readBest();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.resize();
    this.kick();
  }

  // ── Public API ────────────────────────────────────────────────────────

  get currentPhase(): RunPhase {
    return this.phase;
  }

  setMotionPaused(paused: boolean) {
    if (paused === this.motionPaused) return;
    this.motionPaused = paused;
    this.invalidate();
  }

  /** Switches the sky between Manga and Retro Anime: every role colour is rewritten in place. */
  setMode(mode: SkyMode) {
    const next = PALETTES[mode];
    if (next === this.palette) return;
    this.palette = next;
    for (const key of Object.keys(this.roleColors) as (keyof Palette)[]) {
      for (const color of this.roleColors[key]) color.copy(next[key]);
    }
    this.renderer.setClearColor(next.bg, 1);
    this.painted.value = mode === "anime" ? 1 : 0;
    this.applyPainted();
    this.invalidate();
  }

  setInput(partial: Partial<RunInput>) {
    if (partial.fire && !this.input.fire && this.phase === "running") this.fireQueued = true;
    this.input = { ...this.input, ...partial };
  }

  /** Moments in a run the HUD reacts to at once, between the 10 Hz HUD updates. */
  onEvent(listener: ((event: RunEvent) => void) | null) {
    this.eventListener = listener;
  }

  onHud(listener: ((hud: RunHud) => void) | null) {
    this.hudListener = listener;
    if (listener) listener(this.hud());
  }

  startRun() {
    this.phase = "countdown";
    this.countdown = 3;
    this.phaseTimer = 0;
    this.speed = 0;
    this.shipX = 0;
    this.shipVX = 0;
    this.remaining = RUN_DISTANCE;
    this.elapsed = 0;
    this.shields = MAX_SHIELDS;
    this.invulnerable = 0;
    this.spawnBudget = 0;
    this.newBest = false;
    this.returning = 0;
    this.leaving = false;
    this.input = { ...NO_INPUT };
    for (const o of this.obstacles) {
      o.active = false;
      o.mesh.visible = false;
    }
    this.clearShots();
    // The ship arrives from behind and below the camera into the sky as it already is:
    // no cut, no reset of the stars or the core (the core eases back if it had grown).
    this.ship.visible = true;
    this.ship.rotation.set(0, 0, 0);
    this.wingPose = WING_POSES.cruise;
    this.poseWings(this.wingPose);
    this.ship.position.set(0, SHIP_Y - 1.6, SHIP_ENTRY_Z);
    this.emitHud();
    this.kick();
  }

  togglePause() {
    if (this.phase === "running" || this.phase === "countdown") {
      this.phaseBeforePause = this.phase;
      this.phase = "paused";
    } else if (this.phase === "paused") {
      this.phase = this.phaseBeforePause;
    } else {
      return;
    }
    this.emitHud();
    this.kick();
  }

  exitRun() {
    if (this.phase === "idle") return;
    const wasFlying = this.phase !== "crashed" && this.ship.visible;
    this.phase = "idle";
    this.input = { ...NO_INPUT };
    this.clearShots();
    this.speed = 0;
    if (this.motionPaused) {
      // No easing for people who asked for stillness: snap back.
      this.clearRunObjects();
      this.warp = 0;
      this.shake = 0;
      this.coreGroup.scale.setScalar(1);
      this.camera.position.copy(IDLE_CAMERA);
      this.returning = 0;
      this.setLimbDrop(0);
    } else {
      // Hand the sky back in one shot: the ship flies on toward the core, what
      // was in its way drifts past, and the camera settles to the wallpaper view.
      this.leaving = wasFlying;
      this.ship.visible = wasFlying;
      this.returning = LEAVE_SECONDS;
    }
    this.emitHud();
    this.kick();
  }

  private clearShots() {
    this.fireCooldown = 0;
    this.fireQueued = false;
    for (const x of [...this.shots, ...this.bursts]) {
      x.active = false;
      x.mesh.visible = false;
    }
  }

  private clearRunObjects() {
    for (const o of this.obstacles) {
      o.active = false;
      o.mesh.visible = false;
    }
    this.ship.visible = false;
    this.leaving = false;
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.resizeObserver.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(material)) material.forEach((m) => m.dispose());
      else material?.dispose();
    });
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
  }

  // ── Internals ─────────────────────────────────────────────────────────

  private phaseBeforePause: RunPhase = "running";

  private onVisibility = () => {
    this.hidden = document.hidden;
    if (this.hidden && (this.phase === "running" || this.phase === "countdown")) {
      this.togglePause();
    }
    this.kick();
  };

  private resize() {
    const parent = this.canvas.parentElement;
    const width = parent?.clientWidth || window.innerWidth;
    const height = parent?.clientHeight || window.innerHeight;
    if (width === 0 || height === 0) return;
    this.renderer.setSize(width, height, false);
    this.renderer.getDrawingBufferSize(this.limbUniforms.uRes.value as THREE.Vector2);
    this.limbUniforms.uPR.value = this.renderer.getPixelRatio();
    (this.speedUniforms.uRes.value as THREE.Vector2).copy(this.limbUniforms.uRes.value as THREE.Vector2);
    (this.skyUniforms.uRes.value as THREE.Vector2).copy(this.limbUniforms.uRes.value as THREE.Vector2);
    this.skyUniforms.uPR.value = this.renderer.getPixelRatio();
    this.speedUniforms.uPR.value = this.renderer.getPixelRatio();
    for (const m of this.printMaterials) if (m.uniforms.uPR) m.uniforms.uPR.value = this.renderer.getPixelRatio();
    this.camera.aspect = width / height;
    // Portrait screens: widen the vertical FOV so the bridge still fits.
    this.camera.fov = this.camera.aspect < 0.8 ? 72 : 55;
    this.camera.updateProjectionMatrix();
    // The corridor is as wide as the screen shows at the ship's depth.
    const halfVisible = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * (RUN_CAMERA.z - SHIP_Z) * this.camera.aspect;
    this.laneLimit = THREE.MathUtils.clamp(halfVisible - 1.0, 1.6, MAX_LANE);
    this.invalidate();
  }

  private applyPalette() {
    this.renderer.setClearColor(this.palette.bg, 1);
  }

  /** Sets every wing hinge for a pose between folded (0) and spread (1). */
  private poseWings(pose: number) {
    for (const { pivot, side, tier } of this.wings) {
      const sweep = THREE.MathUtils.lerp(0.7, 0.04, pose);
      const lift = tier === 0 ? THREE.MathUtils.lerp(0.16, 0.46, pose) : THREE.MathUtils.lerp(-0.04, -0.2, pose);
      pivot.rotation.set(0, -side * sweep, side * lift);
    }
  }

  /** Tentacles ripple: each joint bends a little more than the one before, a beat later. */
  private swayTentacles(o: Obstacle) {
    const t = this.time * 3.2;
    for (const { pivot, phase, seg, side } of o.joints!) {
      const w = Math.sin(t + phase - seg * 0.9);
      const amp = 0.12 + seg * 0.07;
      pivot.rotation.set(w * amp * 0.6, w * amp * side, 0);
    }
  }

  /** The painted layers exist only in Retro Anime; Manga keeps its flat ink sky. */
  private applyPainted() {
    const on = this.painted.value > 0.5;
    this.sky.visible = on;
    this.coreGlow.visible = on;
    for (const halo of this.exhaustGlows) halo.visible = on;
  }

  /** A colour (fresh, or a material's own) that follows one palette role through setMode(). */
  private role(key: keyof Palette, color = new THREE.Color()) {
    color.copy(this.palette[key]);
    this.roleColors[key].push(color);
    return color;
  }

  /** A two-value print material: the lit side and the shadow side each get paper, ink or a screen. */
  private printMaterial(litTone: number, shadeTone: number, hatch: boolean, tint?: { dark: THREE.Color; lit: THREE.Color }) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uPaper: { value: this.role("paper") },
        uInk: { value: this.role("bg") },
        uPR: { value: this.renderer.getPixelRatio() },
        uLitTone: { value: litTone },
        uShadeTone: { value: shadeTone },
        uPainted: this.painted,
        uCelDark: { value: PAINT.dusk },
        uRim: { value: PAINT.horizonHot },
        uHatch: { value: hatch ? 1 : 0 },
        uTinted: { value: tint ? 1 : 0 },
        uTintDark: { value: tint?.dark ?? new THREE.Color() },
        uTintLit: { value: tint?.lit ?? new THREE.Color() },
      },
      vertexShader: TOON_VERT,
      fragmentShader: TOON_FRAG,
    });
    this.printMaterials.push(material);
    this.disposables.push(material);
    return material;
  }

  /** Manga's red danger glow around a mesh (see GLOW_FRAG); `strength` is its peak opacity. */
  private glowShell(thick: number, strength: number) {
    const material = new THREE.ShaderMaterial({
      uniforms: { uThick: { value: thick }, uGlow: { value: PAINT.alienGlow }, uPainted: this.painted, uStrength: { value: strength } },
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    this.disposables.push(material);
    return material;
  }

  /** Paper line art around a mesh: a back-face shell, `thick` object units out. */
  private outlineMaterial(thick: number) {
    const material = new THREE.ShaderMaterial({
      uniforms: { uThick: { value: thick }, uPaper: { value: this.role("paper") }, uPainted: this.painted, uLine: { value: PAINT.line } },
      vertexShader: OUTLINE_VERT,
      fragmentShader: OUTLINE_FRAG,
      side: THREE.BackSide,
    });
    this.disposables.push(material);
    return material;
  }

  /**
   * Builds the player's ship and the pool of things to dodge. The ship is a
   * small low-poly fighter drawn in code (nose toward -z): tapered fuselage,
   * swept delta wings, twin tail fins, an ink canopy and two engines with
   * paper exhaust. Everything is printed in two values with paper line art;
   * drifters are red tentacled aliens, rocks are ink with hatched light.
   */
  private buildFleet() {
    const own = <T extends { dispose: () => void }>(x: T) => {
      this.disposables.push(x);
      return x;
    };
    // Length axis is y in these geometries; rotating by -90° about x points +y at -z (forward).
    const forward = -Math.PI / 2;
    const engine = own(new THREE.CylinderGeometry(0.15, 0.19, 0.55, 8));
    const nozzle = own(new THREE.CircleGeometry(0.13, 12));
    const flame = own(new THREE.ConeGeometry(0.13, 1, 8));
    flame.translate(0, 0.5, 0); // base at the nozzle, tip trailing behind


    const dark = this.printMaterial(0, 0, false); // solid ink: engine pods, canopy
    const glow = own(new THREE.MeshBasicMaterial());
    this.role("core", glow.color);
    const flameMaterial = glow; // exhaust is solid: paper in Manga, sodium in Retro Anime (plus a glow there)
    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = haloCanvas.height = 128;
    const hctx = haloCanvas.getContext("2d")!;
    const grad = hctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,0.9)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.35)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    hctx.fillStyle = grad;
    hctx.fillRect(0, 0, 128, 128);
    const haloTexture = own(new THREE.CanvasTexture(haloCanvas));
    haloTexture.colorSpace = THREE.SRGBColorSpace;
    const exhaustGlow = own(new THREE.SpriteMaterial({ map: haloTexture, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    this.role("core", exhaustGlow.color);
    const line = this.outlineMaterial(0.045);
    const lineThin = this.outlineMaterial(0.03);
    /** Adds paper line art to every ink-or-tone part of a craft (not the exhaust). */
    const ink = (root: THREE.Object3D, material: THREE.ShaderMaterial) => {
      // Collect first: shells added during the walk would be walked (and shelled) too.
      const parts: THREE.Mesh[] = [];
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh && mesh.material !== glow) parts.push(mesh);
      });
      for (const mesh of parts) mesh.add(new THREE.Mesh(mesh.geometry, material));
    };

    // The player's craft: an original winged fighter.
    // A long hexagonal hull with a flat diamond nose and a lit visor slit, a shoulder
    // block carrying two long rails, and two pairs of blade wings that fan out from the
    // shoulders: each wing is three stacked angular plates, not feathers.
    const wingTone = this.printMaterial(1, 0.5, false);
    const armour = this.printMaterial(0.45, 0.12, false);
    const hullGeo = own(new THREE.CylinderGeometry(0.22, 0.36, 1.9, 6));
    const noseGeo = own(new THREE.ConeGeometry(0.26, 0.85, 4));
    const visorGeo = own(new THREE.BoxGeometry(0.3, 0.07, 0.2));
    const shoulderGeo = own(new THREE.BoxGeometry(1.0, 0.24, 0.55));
    const railGeo = own(new THREE.BoxGeometry(0.1, 0.1, 2.7));
    const railMountGeo = own(new THREE.BoxGeometry(0.22, 0.2, 0.55));
    const muzzleGeo = own(new THREE.CylinderGeometry(0.075, 0.075, 0.16, 6));
    const blade = (length: number, side: 1 | -1) => {
      // A long tapered blade swept back, its tip cut square: span along x, chord along y (forward).
      const pts: [number, number][] = [
        [0, 0.2],
        [length, -0.3 * length + 0.04],
        [length * 1.03, -0.3 * length - 0.12],
        [0, -0.2],
      ];
      const shape = new THREE.Shape();
      const ordered = side === 1 ? pts : [...pts].reverse();
      ordered.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x * side, y) : shape.lineTo(x * side, y)));
      shape.closePath();
      return own(new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false }));
    };
    const bladeGeos = {
      1: [blade(1.8, 1), blade(1.5, 1), blade(1.15, 1)],
      [-1]: [blade(1.8, -1), blade(1.5, -1), blade(1.15, -1)],
    } as Record<1 | -1, THREE.ExtrudeGeometry[]>;

    const hull = new THREE.Mesh(hullGeo, this.hullMaterial);
    hull.rotation.x = forward;
    hull.position.z = 0.1;
    const noseCone = new THREE.Mesh(noseGeo, this.hullMaterial);
    noseCone.rotation.x = forward;
    noseCone.rotation.y = Math.PI / 4;
    noseCone.scale.set(1.15, 1, 0.65);
    noseCone.position.z = -1.25;
    const visor = new THREE.Mesh(visorGeo, glow);
    visor.position.set(0, 0.17, -0.72);
    const shoulders = new THREE.Mesh(shoulderGeo, armour);
    shoulders.position.set(0, 0.06, 0.3);
    this.ship.add(hull, noseCone, visor, shoulders);

    for (const side of [1, -1] as const) {
      const mount = new THREE.Mesh(railMountGeo, armour);
      mount.position.set(0.52 * side, -0.12, 0.42);
      const rail = new THREE.Mesh(railGeo, armour);
      rail.position.set(0.52 * side, -0.14, -0.6);
      const muzzle = new THREE.Mesh(muzzleGeo, dark);
      muzzle.rotation.x = forward;
      muzzle.position.set(0.52 * side, -0.14, -2.0);
      this.ship.add(mount, rail, muzzle);

      // Two wings a side, hinged at the shoulder: the upper one lifted, the lower one level.
      for (const tier of [0, 1] as const) {
        const pivot = new THREE.Group();
        pivot.position.set(0.45 * side, tier === 0 ? 0.16 : 0.02, 0.38);
        bladeGeos[side].forEach((geo, k) => {
          const plate = new THREE.Mesh(geo, wingTone);
          plate.rotation.x = forward;
          plate.position.y = 0.035 * k * (tier === 0 ? 1 : -1);
          const fan = new THREE.Group();
          fan.rotation.y = -side * 0.2 * k; // each plate a little further back than the one above
          fan.add(plate);
          pivot.add(fan);
        });
        this.ship.add(pivot);
        this.wings.push({ pivot, side, tier });
      }

      const pod = new THREE.Mesh(engine, dark);
      pod.rotation.x = forward;
      pod.position.set(0.22 * side, -0.02, 1.08);
      const port = new THREE.Mesh(nozzle, glow);
      port.position.set(0.22 * side, -0.02, 1.365);
      const jet = new THREE.Mesh(flame, flameMaterial);
      jet.rotation.x = Math.PI / 2;
      jet.position.set(0.22 * side, -0.02, 1.37);
      jet.scale.set(1, 0.5, 1);
      this.ship.add(pod, port, jet);
      this.flames.push(jet);
      const halo = new THREE.Sprite(exhaustGlow);
      halo.position.set(0.22 * side, -0.02, 1.58);
      halo.scale.setScalar(1.3);
      halo.renderOrder = 6;
      this.ship.add(halo);
      this.exhaustGlows.push(halo);
    }
    this.poseWings(WING_POSES.cruise);
    ink(this.ship, line);

    // Asteroids: one lumpy rock geometry, scaled per spawn.
    const rock = own(new THREE.IcosahedronGeometry(0.62, 1));
    const rockPos = rock.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < rockPos.count; i++) {
      const x = rockPos.getX(i), y = rockPos.getY(i), z = rockPos.getZ(i);
      // Same input, same bump, so shared corners stay welded.
      const bump = 1 + 0.22 * Math.sin(x * 12.9 + y * 78.2 + z * 37.7);
      rockPos.setXYZ(i, x * bump, y * bump, z * bump);
    }
    rock.computeVertexNormals();
    // Rocks: ink, with paper hatching on the lit side.
    const rockMaterial = this.printMaterial(0.42, 0, true, { dark: PAINT.rockDark, lit: PAINT.rockLit });
    // Drifters: an original red alien. A domed mantle with a ridge of bumps, two
    // big eyes on the front, and six jointed tentacles trailing behind that sway.
    // Manga prints it in screentone; Retro Anime paints it in a red cel pair.
    // Manga's danger glow: a crisp red line just past the paper line, then a soft halo.
    const redLine = this.glowShell(0.11, 1);
    const redHalo = this.glowShell(0.3, 0.55);
    const alienSkin = this.printMaterial(0.6, 0.14, false, { dark: PAINT.alienDark, lit: PAINT.alienLit });
    const eyeWhite = this.printMaterial(1, 1, false);
    const pupilMat = dark;
    const mantle = own(new THREE.SphereGeometry(0.62, 14, 10));
    const bump = own(new THREE.SphereGeometry(0.12, 8, 6));
    const eyeGeo = own(new THREE.SphereGeometry(0.17, 10, 8));
    const pupilGeo = own(new THREE.SphereGeometry(0.085, 8, 6));
    const SEGS = 5;
    const SEG_LEN = 0.34;
    const segGeos = Array.from({ length: SEGS }, (_, k) => {
      const r0 = 0.13 * (1 - k / SEGS) + 0.02;
      const r1 = 0.13 * (1 - (k + 1) / SEGS) + 0.02;
      const g = new THREE.CylinderGeometry(r1, r0, SEG_LEN, 6);
      g.rotateX(Math.PI / 2); // length along z: base toward -z, tip toward +z
      g.translate(0, 0, SEG_LEN / 2);
      return own(g);
    });
    const buildAlien = (target: THREE.Group, joints: NonNullable<Obstacle["joints"]>, limbs: THREE.Object3D[]) => {
      const head = new THREE.Mesh(mantle, alienSkin);
      head.scale.set(1, 0.78, 1.2);
      target.add(head);
      for (let b = 0; b < 3; b++) {
        const knob = new THREE.Mesh(bump, alienSkin);
        knob.position.set(0, 0.46, -0.3 + b * 0.32);
        target.add(knob);
      }
      for (const side of [1, -1]) {
        const eye = new THREE.Mesh(eyeGeo, eyeWhite);
        eye.position.set(0.24 * side, 0.12, -0.62);
        const pupil = new THREE.Mesh(pupilGeo, pupilMat);
        pupil.position.set(0.25 * side, 0.12, -0.76);
        target.add(eye, pupil);
      }
      for (let t = 0; t < 6; t++) {
        const a = (t / 6) * Math.PI * 2 + Math.PI / 6;
        let parent: THREE.Object3D = target;
        const root = new THREE.Group();
        root.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.26 - 0.08, 0.55);
        // Splay outward a little from the mantle.
        root.rotation.set(-Math.sin(a) * 0.35, Math.cos(a) * 0.35, 0);
        target.add(root);
        limbs.push(root);
        parent = root;
        for (let k = 0; k < SEGS; k++) {
          const pivot = new THREE.Group();
          if (k > 0) pivot.position.z = SEG_LEN;
          pivot.add(new THREE.Mesh(segGeos[k], alienSkin));
          parent.add(pivot);
          joints.push({ pivot, phase: t * 1.1, seg: k, side: Math.cos(a) >= 0 ? 1 : -1 });
          parent = pivot;
        }
      }
    };

    for (let i = 0; i < 36; i++) {
      if (i % 3 === 0) {
        const group = new THREE.Group();
        const joints: NonNullable<Obstacle["joints"]> = [];
        const limbs: THREE.Object3D[] = [];
        buildAlien(group, joints, limbs);
        // Body parts only: collected before any shells are added.
        const body: THREE.Mesh[] = [];
        group.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) body.push(obj as THREE.Mesh);
        });
        ink(group, line);
        for (const mesh of body) mesh.add(new THREE.Mesh(mesh.geometry, redLine), new THREE.Mesh(mesh.geometry, redHalo));
        group.scale.setScalar(ALIEN_SCALE);
        group.visible = false;
        this.scene.add(group);
        this.obstacles.push({ mesh: group, kind: "drifter", halfW: 0.75 * DRIFTER_SCALE, halfL: 1.3 * DRIFTER_SCALE, speed: 0, spin: 0, active: false, joints, limbs, hp: ALIEN_HITS, recoil: 0 });
      } else {
        const mesh = new THREE.Mesh(rock, rockMaterial);
        ink(mesh, lineThin);
        mesh.visible = false;
        this.scene.add(mesh);
        this.obstacles.push({ mesh, kind: "asteroid", halfW: 0.6, halfL: 0.6, speed: 0, spin: 0, active: false, hp: 0, recoil: 0 });
      }
    }

    // Shots: a pair of solid bolts in the exhaust's colour, one from each rail.
    const bolt = own(new THREE.BoxGeometry(0.09, 0.09, 2.6));
    for (let i = 0; i < 8; i++) {
      const pair = new THREE.Group();
      for (const side of [1, -1]) {
        const mesh = new THREE.Mesh(bolt, glow);
        mesh.position.x = 0.52 * CRAFT_SCALE * side;
        pair.add(mesh);
      }
      pair.visible = false;
      this.scene.add(pair);
      this.shots.push({ mesh: pair, active: false });
    }
    // Impacts: a flat drawn star, small on a hit and large when an alien is defeated.
    const starShape = new THREE.Shape();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const radius = i % 2 ? 0.38 : i % 4 ? 0.8 : 1.15;
      if (i === 0) starShape.moveTo(radius, 0);
      else starShape.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    starShape.closePath();
    const starGeo = own(new THREE.ShapeGeometry(starShape));
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(starGeo, glow);
      mesh.visible = false;
      this.scene.add(mesh);
      this.bursts.push({ mesh, size: 1, age: 0, active: false });
    }
  }

  private fireShot() {
    const shot = this.shots.find((s) => !s.active);
    if (!shot) return;
    shot.active = true;
    shot.mesh.visible = true;
    shot.mesh.position.set(this.shipX, SHIP_Y - 0.07, SHIP_Z - 2.4);
    this.fireCooldown = FIRE_INTERVAL;
    this.fireQueued = false;
  }

  private burstAt(position: THREE.Vector3, size: number) {
    const burst = this.bursts.find((b) => !b.active) ?? this.bursts[0];
    burst.active = true;
    burst.age = 0;
    burst.size = size;
    burst.mesh.visible = true;
    burst.mesh.position.copy(position);
    burst.mesh.position.z += 1; // in front of what was hit
    burst.mesh.rotation.z = Math.random() * Math.PI;
    burst.mesh.scale.setScalar(size * BURST_STEPS[0]);
  }

  /** One hit on an alien: it swells, jolts back and loses two tentacles; the last hit defeats it. */
  private hitAlien(o: Obstacle) {
    o.hp -= 1;
    if (o.hp <= 0) {
      o.active = false;
      o.mesh.visible = false;
      this.burstAt(o.mesh.position, 1.5);
      this.eventListener?.("kill");
      return;
    }
    this.burstAt(o.mesh.position, 0.6);
    o.recoil = 1 / 12;
    o.mesh.scale.setScalar(ALIEN_SCALE * 1.3);
    o.mesh.position.z -= 1.5;
    const lost = (ALIEN_HITS - o.hp) * 2;
    o.limbs?.forEach((limb, i) => (limb.visible = i % 3 >= lost / 2));
  }

  /** Moves the shots and settles what they meet. Runs after the obstacles have moved. */
  private updateShots(dt: number) {
    this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    if (this.phase === "running" && this.fireCooldown === 0 && (this.input.fire || this.fireQueued)) this.fireShot();

    for (const shot of this.shots) {
      if (!shot.active) continue;
      const from = shot.mesh.position.z;
      const to = from - SHOT_SPEED * dt;
      shot.mesh.position.z = to;
      // Everything the shot swept past this frame counts, nearest first, so it can't skip through.
      let hit: Obstacle | null = null;
      for (const o of this.obstacles) {
        if (!o.active) continue;
        const { x, z } = o.mesh.position;
        if (Math.abs(x - shot.mesh.position.x) > o.halfW + SHOT_HALF_W) continue;
        if (z + o.halfL < to || z - o.halfL > from + 1) continue;
        if (!hit || z > hit.mesh.position.z) hit = o;
      }
      if (hit?.kind === "drifter") this.hitAlien(hit);
      else if (hit) this.burstAt(hit.mesh.position, 0.35); // rocks just stop the shot
      if (hit || to < SHOT_RANGE_Z) {
        shot.active = false;
        shot.mesh.visible = false;
      }
    }

    for (const burst of this.bursts) {
      if (!burst.active) continue;
      burst.age += dt;
      const step = Math.floor(burst.age * 12);
      if (step >= BURST_STEPS.length) {
        burst.active = false;
        burst.mesh.visible = false;
      } else {
        burst.mesh.scale.setScalar(burst.size * BURST_STEPS[step]);
      }
    }
  }

  private spawnObstacle(z: number) {
    const free = this.obstacles.filter((o) => !o.active);
    if (!free.length) return;
    const slot = free[Math.floor(Math.random() * free.length)];
    const limit = this.laneLimit - 0.1;
    // Mostly anywhere in the corridor; sometimes right where the ship is, so sitting still is not safe.
    let x = Math.random() < 0.3 ? this.shipX + rand(-0.5, 0.5) : rand(-limit, limit);
    if (Math.abs(x - this.lastSpawnX) < 1.1) x += x < 0 ? 1.7 : -1.7;
    x = THREE.MathUtils.clamp(x, -limit, limit);
    this.lastSpawnX = x;
    slot.active = true;
    slot.mesh.visible = true;
    slot.mesh.rotation.set(0, 0, 0);
    if (slot.kind === "asteroid") {
      const size = rand(0.4, 1.05);
      slot.mesh.scale.setScalar(size);
      slot.halfW = 0.6 * size;
      slot.halfL = 0.6 * size;
      slot.speed = 0;
      slot.spin = rand(-2, 2);
      slot.mesh.position.set(x, SHIP_Y + rand(-0.12, 0.12), z);
    } else {
      slot.speed = rand(70, 170);
      slot.hp = ALIEN_HITS;
      slot.recoil = 0;
      slot.mesh.scale.setScalar(ALIEN_SCALE);
      slot.limbs?.forEach((limb) => (limb.visible = true));
      slot.spin = 0;
      // Aliens face the player, tentacles streaming back toward the core.
      slot.mesh.rotation.set(0, Math.PI, 0);
      slot.mesh.position.set(x, SHIP_Y, z);
    }
  }

  private hud(): RunHud {
    const message =
      this.phase === "crashed"
        ? "Hull breached."
        : this.phase === "finished"
          ? "You reached the core."
          : [...MESSAGES].reverse().find((m) => 1 - this.remaining / RUN_DISTANCE >= m.at)?.text ?? "";
    return {
      phase: this.phase,
      speed: Math.round(this.speed),
      remaining: Math.max(0, Math.round(this.remaining)),
      total: RUN_DISTANCE,
      elapsed: this.elapsed,
      shields: this.shields,
      countdown: this.phase === "countdown" ? Math.max(1, Math.ceil(this.countdown)) : 0,
      message,
      best: this.best,
      newBest: this.newBest,
    };
  }

  private emitHud() {
    this.hudTimer = 0;
    this.hudListener?.(this.hud());
  }

  private wantsLoop() {
    if (this.disposed || this.hidden) return false;
    if (this.phase === "paused") return false;
    if (this.phase !== "idle") return true;
    if (this.returning > 0) return true;
    return !this.motionPaused;
  }

  /** Start the loop if something moves; otherwise draw one still frame. */
  private kick() {
    if (this.raf || this.disposed) return;
    if (!this.wantsLoop()) {
      this.render();
      return;
    }
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private invalidate() {
    if (!this.raf) this.kick();
  }

  private frame = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.update(dt);
    this.render();
    if (this.wantsLoop()) this.raf = requestAnimationFrame(this.frame);
  };

  private setLimbDrop(value: number) {
    this.limbDrop = value;
    this.limbUniforms.uDrop.value = value;
    this.skyUniforms.uDrop.value = value;
    this.limb.visible = value < 0.999;
  }

  private update(dt: number) {
    // The planet sinks out of view as a run starts and rises back as the sky is handed back.
    const limbTarget = this.phase === "idle" ? 0 : 1;
    if (this.limbDrop !== limbTarget) {
      const next = this.limbDrop + (limbTarget - this.limbDrop) * Math.min(1, dt * (limbTarget ? 4 : 3));
      this.setLimbDrop(Math.abs(next - limbTarget) < 0.002 ? limbTarget : next);
    }
    const ambient = !this.motionPaused || this.phase !== "idle";
    if (ambient) this.time += dt;

    if (this.phase === "idle") {
      if (!this.motionPaused) this.travel += dt * 2.2;
      this.warp += (0 - this.warp) * Math.min(1, dt * 3);
      this.shake *= 0.9;
      if (this.returning > 0) {
        this.returning = Math.max(0, this.returning - dt);
        const k = Math.min(1, dt * 3);
        this.camera.position.lerp(IDLE_CAMERA, k);
        this.coreGroup.scale.setScalar(THREE.MathUtils.lerp(this.coreGroup.scale.x, 1, k));
        const gone = LEAVE_SECONDS - this.returning;
        if (this.leaving) {
          // The ship keeps its heading and pulls away toward the core until it is a speck.
          this.ship.position.z -= dt * (30 + gone * gone * 520);
          this.ship.position.y += (CORE_Y * 0.6 - this.ship.position.y) * Math.min(1, dt * 1.2);
          this.ship.rotation.z *= Math.pow(0.02, dt);
          this.ship.rotation.y *= Math.pow(0.02, dt);
          for (const jet of this.flames) jet.scale.y = 2.4;
        }
        // Whatever was ahead keeps drifting past the camera instead of vanishing.
        for (const o of this.obstacles) {
          if (!o.active) continue;
          o.mesh.position.z += dt * (50 + gone * 120);
          if (o.joints) this.swayTentacles(o);
          if (o.kind === "asteroid") o.mesh.rotation.x += o.spin * dt;
          if (o.mesh.position.z > this.camera.position.z + 4) {
            o.active = false;
            o.mesh.visible = false;
          }
        }
        if (this.returning === 0) {
          this.setLimbDrop(0);
          this.camera.position.copy(IDLE_CAMERA);
          this.coreGroup.scale.setScalar(1);
          this.warp = 0;
          this.clearRunObjects();
        }
      }
      this.camera.lookAt(0, CORE_Y, CORE_Z);
      return;
    }

    this.updateRun(dt);
  }

  private updateRun(dt: number) {
    const prevPhase = this.phase;
    this.phaseTimer += dt;

    if (this.phase === "countdown") {
      this.countdown -= dt;
      const t = Math.min(1, this.phaseTimer / 1.4);
      const ease = 1 - Math.pow(1 - t, 3);
      this.ship.position.z = THREE.MathUtils.lerp(SHIP_ENTRY_Z, SHIP_Z, ease);
      this.entryLift = (1 - ease) * -1.6;
      // If the last run left the core swollen, let it settle while the ship arrives.
      this.coreGroup.scale.setScalar(THREE.MathUtils.lerp(this.coreGroup.scale.x, 1, Math.min(1, dt * 3)));
      if (this.countdown <= 0) {
        this.phase = "running";
        this.phaseTimer = 0;
        this.entryLift = 0;
        // Seed a few obstacles so the way ahead is not empty at the start.
        for (let i = 0; i < 3; i++) this.spawnObstacle(SPAWN_Z * (0.45 + i * 0.25));
      }
    }

    let target = 0;
    if (this.phase === "running") {
      target = this.input.brake ? BRAKE_SPEED : this.input.boost ? MAX_SPEED : CRUISE_SPEED;
      this.elapsed += dt;
    } else if (this.phase === "finished") {
      target = MAX_SPEED * 1.4;
    }
    const rate = target > this.speed ? 0.75 : 1.6;
    this.speed += (target - this.speed) * Math.min(1, dt * rate);
    if (this.phase === "crashed") this.speed *= Math.pow(0.15, dt);

    // Steering
    const keys = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    const steer = this.phase === "running" ? THREE.MathUtils.clamp(keys + this.input.steer, -1, 1) : 0;
    const grip = 3.6 + (this.speed / MAX_SPEED) * 2.6;
    this.shipVX += (steer * grip - this.shipVX) * Math.min(1, dt * 7);
    this.shipX = THREE.MathUtils.clamp(this.shipX + this.shipVX * dt, -this.laneLimit, this.laneLimit);
    if (Math.abs(this.shipX) >= this.laneLimit) this.shipVX *= 0.5;
    this.ship.position.x = this.shipX;
    if (this.phase === "crashed") {
      // Dead in space: a slow roll while it loses way.
      this.ship.rotation.z += dt * 1.1;
    } else {
      // Bank into the turn like an aircraft.
      this.ship.rotation.z = -this.shipVX * 0.085;
      this.ship.rotation.y = -this.shipVX * 0.02;
    }
    const hover = Math.sin(this.time * 2.2) * 0.05;
    this.ship.position.y = SHIP_Y + this.entryLift + hover;
    if (this.phase === "finished") {
      // Into the light: the ship runs on ahead of the camera.
      this.ship.position.z -= dt * (20 + this.phaseTimer * 160);
    }
    // Wings fan out on boost and fold back on brake, in held steps (limited animation):
    // a quarter of the way each twelfth of a second, never a smooth glide.
    const boosting = this.input.boost;
    const wingTarget =
      this.phase === "crashed" || (this.phase === "running" && this.input.brake)
        ? WING_POSES.folded
        : this.phase === "finished" || (this.phase === "running" && boosting)
          ? WING_POSES.spread
          : WING_POSES.cruise;
    this.wingHold -= dt;
    if (this.wingPose !== wingTarget && this.wingHold <= 0) {
      const step = Math.sign(wingTarget - this.wingPose) * 0.25;
      this.wingPose = Math.abs(wingTarget - this.wingPose) <= 0.25 ? wingTarget : this.wingPose + step;
      this.poseWings(this.wingPose);
      this.wingHold = 1 / 12;
    }

    const throttle = this.phase === "crashed" ? 0 : 0.45 + (this.speed / MAX_SPEED) * 1.9;
    for (const jet of this.flames) {
      jet.scale.y = throttle * (0.9 + 0.1 * Math.sin(this.time * 40 + jet.position.x * 9));
      jet.visible = throttle > 0.05;
    }

    // World motion
    const metres = (this.speed / 3.6) * dt;
    const worldStep = metres * WORLD_PER_METER;
    this.travel += worldStep + dt * 2.2;
    if (this.phase === "running") this.remaining -= metres;
    this.warp = THREE.MathUtils.clamp((this.speed - 60) / 240, 0, 1.15);

    // Core grows as you close in.
    const progress = THREE.MathUtils.clamp(1 - this.remaining / RUN_DISTANCE, 0, 1);
    const extra = this.phase === "finished" ? Math.min(6, this.phaseTimer * this.phaseTimer * 3) : 0;
    const coreScale = 1 + progress * progress * 1.6 + extra;
    if (this.phase !== "countdown") this.coreGroup.scale.setScalar(coreScale);

    // Traffic
    if (this.phase === "running") {
      // A wider corridor needs more in it to stay as dense as a narrow one.
      const width = THREE.MathUtils.clamp(3.7 / (2 * this.laneLimit), 0.45, 1);
      const gap = THREE.MathUtils.lerp(30, 15, progress) * width;
      this.spawnBudget += worldStep;
      if (this.spawnBudget > gap) {
        this.spawnBudget = rand(-4, 2);
        this.spawnObstacle(SPAWN_Z - rand(0, 60));
      }
    }
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    for (const o of this.obstacles) {
      if (!o.active) continue;
      const rel = ((this.speed - o.speed) / 3.6) * WORLD_PER_METER;
      o.mesh.position.z += rel * dt;
      if (o.kind === "asteroid") {
        o.mesh.rotation.x += o.spin * dt;
        o.mesh.rotation.y += o.spin * 0.7 * dt;
      }
      if (o.joints) this.swayTentacles(o);
      if (o.recoil > 0) {
        o.recoil -= dt;
        if (o.recoil <= 0) o.mesh.scale.setScalar(ALIEN_SCALE);
      }
      if (o.mesh.position.z > SHIP_Z + 12 || o.mesh.position.z < SPAWN_Z - 140) {
        o.active = false;
        o.mesh.visible = false;
        continue;
      }
      if (
        this.phase === "running" &&
        this.invulnerable === 0 &&
        Math.abs(o.mesh.position.x - this.shipX) < SHIP_HALF_W + o.halfW &&
        Math.abs(o.mesh.position.z - SHIP_Z) < SHIP_HALF_L + o.halfL
      ) {
        o.active = false;
        o.mesh.visible = false;
        this.shields -= 1;
        this.speed *= 0.35;
        this.invulnerable = 1.4;
        this.shake = this.motionPaused ? 0 : 1;
        // One inverted impact frame (skipped when motion is paused; hits are ≥1.4s apart).
        flashFrame();
        this.eventListener?.("hit");
        if (this.shields <= 0) {
          this.phase = "crashed";
          this.phaseTimer = 0;
        }
        this.emitHud();
      }
    }
    this.updateShots(dt);
    // Blink while recovering
    this.ship.visible = this.invulnerable === 0 || Math.floor(this.invulnerable * 12) % 2 === 0;

    if (this.phase === "running" && this.remaining <= 0) {
      this.phase = "finished";
      this.phaseTimer = 0;
      this.remaining = 0;
      if (this.best === null || this.elapsed < this.best) {
        this.best = this.elapsed;
        this.newBest = true;
        try {
          localStorage.setItem(BEST_KEY, String(this.elapsed));
        } catch {}
      }
    }

    // Camera: trail the ship a little, with a short shake on impact.
    this.shake *= Math.pow(0.02, dt);
    const target3 = RUN_CAMERA.clone();
    target3.x = this.shipX * 0.35;
    const k = Math.min(1, dt * 3);
    this.camera.position.lerp(target3, k);
    if (this.shake > 0.01) {
      this.camera.position.x += (Math.random() - 0.5) * this.shake * 0.35;
      this.camera.position.y += (Math.random() - 0.5) * this.shake * 0.25;
    }
    this.camera.lookAt(this.shipX * 0.15, CORE_Y - 0.6, CORE_Z);

    this.hudTimer += dt;
    if (this.phase !== prevPhase || this.hudTimer > 0.1) this.emitHud();
  }

  private render() {
    const u = this.starUniforms;
    u.uTravel.value = this.travel;
    u.uTime.value = this.time;
    u.uWarp.value = this.warp;
    u.uPixelRatio.value = this.renderer.getPixelRatio();
    // Speed lines converge on wherever the core is on screen.
    this.speedLines.visible = this.warp > 0.01;
    if (this.speedLines.visible) {
      const res = this.speedUniforms.uRes.value as THREE.Vector2;
      const core = this.coreGroup.position.clone().project(this.camera);
      (this.speedUniforms.uCore.value as THREE.Vector2).set(((core.x + 1) / 2) * res.x, ((core.y + 1) / 2) * res.y);
      this.speedUniforms.uWarp.value = this.warp;
      // Seconds, held on twos (12 fps); wrapped to keep float precision in the shader.
      if (!this.motionPaused) this.speedUniforms.uTick.value = (Math.floor(this.time * 12) / 12) % 600;
    }
    if (this.phase === "idle" && this.returning === 0) this.camera.lookAt(0, CORE_Y, CORE_Z);
    if (this.sky.visible) {
      // Clouds keep clear of the core; they drift only while motion is on.
      this.camera.updateMatrixWorld();
      const res = this.skyUniforms.uRes.value as THREE.Vector2;
      const core = this.coreGroup.position.clone().project(this.camera);
      (this.skyUniforms.uCore.value as THREE.Vector2).set(((core.x + 1) / 2) * res.x, ((core.y + 1) / 2) * res.y);
      if (!this.motionPaused) this.skyUniforms.uTime.value = this.time % 5000;
    }
    this.renderer.render(this.scene, this.camera);
  }
}

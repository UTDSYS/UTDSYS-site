import * as THREE from "three";
import { HERO_START_DEG, L, descend } from "./loss";

/**
 * The home page's landscape: a matte loss surface, like a machined model,
 * with fine contour lines,
 * optimizers rolling down it, and a camera that rides one of them as the
 * page scrolls. `getProgress` returns the scroll position through the hero
 * (0 to 1); `onFrame` gets the smoothed value each frame so the page can
 * fade its captions in step with the camera.
 */
export type Landscape = { dispose: () => void };

const SPAN = 10; // domain [-1, 1]² → world [-10, 10]²
const HGT = 4.2; // loss → height
const BG = 0x050b1c; // matches the page behind the canvas

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const toWorld = (x: number, y: number, lift = 0) => V(x * SPAN, L(x, y) * HGT + lift, y * SPAN);
// height of the surface under a world point, measured at the plane's edge for points beyond it
const groundAt = (x: number, z: number) => {
  const k = Math.min(1, SPAN / Math.hypot(x, z));
  return L((x * k) / SPAN, (z * k) / SPAN) * HGT;
};
const onPlane = (x: number, z: number) => Math.abs(x) <= SPAN && Math.abs(z) <= SPAN;
// How far a camera at `c` must rise to clear the ground right around it, and
// to see `target` without the surface in between (0 when it already does).
const liftNeeded = (c: THREE.Vector3, target: THREE.Vector3 | null) => {
  let need = 0;
  for (let a = 0; a < 12; a++) {
    const t = (a / 12) * Math.PI * 2;
    for (const r of [0.6, 1.5]) {
      const x = c.x + Math.cos(t) * r;
      const z = c.z + Math.sin(t) * r;
      if (onPlane(x, z)) need = Math.max(need, groundAt(x, z) + 1.2 - c.y);
    }
  }
  if (target) {
    // raising the camera by d raises a point a fraction f of the way to the
    // target by d·(1 − f), so each sample asks for its shortfall ÷ (1 − f)
    for (let i = 1; i < 24; i++) {
      const f = i / 24;
      const x = c.x + (target.x - c.x) * f;
      const z = c.z + (target.z - c.z) * f;
      const y = c.y + (target.y - c.y) * f;
      if (onPlane(x, z)) need = Math.max(need, (groundAt(x, z) + 0.35 - y) / (1 - f));
    }
  }
  return Math.max(0, need);
};
// A camera position kept clear of the highest ground near it. Beyond the
// plane's edge that means above the edge's height, so the camera looks down on
// the surface rather than up at its underside. It is never moved sideways:
// doing so could put it in front of the ball it is following.
const overSurface = (c: THREE.Vector3, clearance = 2) => {
  let top = groundAt(c.x, c.z);
  for (let a = 0; a < 8; a++) {
    const t = (a / 8) * Math.PI * 2;
    top = Math.max(top, groundAt(c.x + Math.cos(t) * 2.5, c.z + Math.sin(t) * 2.5));
  }
  c.y = Math.max(c.y, top + clearance);
  return c;
};

export function createLandscape(
  canvas: HTMLCanvasElement,
  getProgress: () => number,
  onFrame: (p: number, stat: string) => void,
): Landscape {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const heroPath = descend(HERO_START_DEG); // the one run: from the rim into the deepest valley

  // ---- renderer, scene, camera
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.FogExp2(BG, 0.016);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 200);

  // ---- the surface: matte, with contour lines drawn in the shader
  const N = 180;
  const geo = new THREE.PlaneGeometry(2 * SPAN, 2 * SPAN, N, N);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, L(pos.getX(i) / SPAN, pos.getZ(i) / SPAN) * HGT);
  geo.computeVertexNormals();
  const surfMat = new THREE.MeshStandardMaterial({
    color: 0x34477a,
    metalness: 0,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  surfMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW;")
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        // fine contour lines, a heavier one every fourth level, like an engraved model
        float h = vW.y * 1.6;
        float c = abs(fract(h - 0.5) - 0.5) / fwidth(h);
        float line = 1.0 - min(c, 1.0);
        float major = 1.0 - min(abs(fract(h / 4.0 - 0.5) - 0.5) / fwidth(h / 4.0) * 0.6, 1.0);
        float depth = clamp((1.6 - vW.y) / 5.0, 0.0, 1.0);
        totalEmissiveRadiance += vec3(0.32, 0.45, 0.95) * (line * 0.45 + major * 0.7) * (0.6 + 0.6 * depth);
        // a faint grid so the shape reads from every angle
        vec2 g = abs(fract(vW.xz * 0.5 - 0.5) - 0.5) / fwidth(vW.xz * 0.5);
        float grid = 1.0 - min(min(g.x, g.y), 1.0);
        totalEmissiveRadiance += vec3(0.25, 0.32, 0.55) * grid * 0.12;
        // the valleys sit in shadow, which is what makes the depth read
        diffuseColor.rgb *= 1.0 - 0.35 * depth;`,
      )
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        // dissolve the square edge of the plane into the night
        float rr = length(vW.xz) / 10.0;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.0196, 0.0431, 0.1098), smoothstep(0.82, 1.0, rr));`,
      );
  };
  const surface = new THREE.Mesh(geo, surfMat);
  surface.receiveShadow = true;
  scene.add(surface);
  // a soft key from the upper left that casts the orbs' shadows, a cool fill, and a blue rim
  scene.add(new THREE.HemisphereLight(0xc8d4ff, 0x0a1430, 1.3));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-9, 16, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = key.shadow.camera.bottom = -12;
  key.shadow.camera.right = key.shadow.camera.top = 12;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 50;
  key.shadow.bias = -0.0008;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x5b7cff, 1.2);
  rim.position.set(10, 4, -12);
  scene.add(rim);

  // ---- the ball and the line it leaves
  // The run settles with ever smaller swings across the valley floor; the ride
  // ends once the ball stays within 0.3 of where it comes to rest, since the
  // swings after that are too small to see and would only stall the scroll.
  const all = heroPath.map(([x, y]) => toWorld(x, y, 0.22));
  const rest = all[all.length - 1];
  let arrive = all.length - 1;
  while (arrive > 1 && all[arrive - 1].distanceTo(rest) < 0.3) arrive--;
  const heroW = all.slice(0, arrive + 1);
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 28, 18),
    new THREE.MeshStandardMaterial({ color: 0x2d5bff, roughness: 0.45, metalness: 0, emissive: 0x1d3fb8, emissiveIntensity: 0.6 }),
  );
  ball.castShadow = true;
  const trailGeo = new THREE.BufferGeometry().setFromPoints(heroW.map((p) => p.clone().setY(p.y - 0.05)));
  trailGeo.setDrawRange(0, 0);
  const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0xa9bbff, transparent: true, opacity: 0.9 }));
  scene.add(ball, trail);
  const pathCurve = new THREE.CatmullRomCurve3(heroW.filter((_, i) => i % 6 === 0 || i === heroW.length - 1));

  // ---- camera, in three stages of the scroll:
  //   0 → IN_END        the opening shot moves over to the ball
  //   IN_END → OUT_END  the ball descends and the camera follows it
  //   OUT_END → 1       the camera rises to a top-down map
  // Each stage eases in and out, and the descent moves the ball at an even
  // speed along its path, so every bit of scroll moves the scene by about
  // the same amount.
  // Through the descent the camera holds one height, high above the whole
  // surface, so it never dips in toward the ball and back out. It sits off
  // the ball in a direction set at the start and turned only slowly through
  // the ride (FOLLOW_TURN), so the view drifts without ever flipping round
  // as the ball changes course.
  const IN_END = 0.12;
  const OUT_END = 0.62;
  const FOLLOW_Y = 12;
  const FOLLOW_TURN = 0.6; // radians over the whole descent, about 35°
  const OPEN = V(13.5, 10.5, 15);
  const MAP = V(0, 28, 0.6);
  // wide screens keep the landscape right of the wordmark; phones put it above the copy
  let openLook = V(-3.2, -0.5, 0);

  // distance along the ball's path, so it can move at an even speed
  const along = [0];
  for (let i = 1; i < heroW.length; i++) along.push(along[i - 1] + heroW[i].distanceTo(heroW[i - 1]));
  const total = along[along.length - 1];
  const ballAt = (u: number, out: THREE.Vector3) => {
    const d = u * total;
    let i = 1;
    while (i < along.length - 1 && along[i] < d) i++;
    const f = (d - along[i - 1]) / (along[i] - along[i - 1] || 1);
    out.lerpVectors(heroW[i - 1], heroW[i], Math.min(1, Math.max(0, f)));
    return i;
  };

  // the direction the ball first rolls in; the camera starts behind it
  const start = pathCurve.getPointAt(0);
  const firstAhead = pathCurve.getPointAt(0.15);
  const back0 = V(start.x - firstAhead.x, 0, start.z - firstAhead.z).normalize();
  // off the (smoothed) path at the follow height, turning slowly and easing back a little
  const follow = (u: number) => {
    const p = pathCurve.getPointAt(u);
    const e = u * u * (3 - 2 * u);
    const back = back0.clone().applyAxisAngle(V(0, 1, 0), FOLLOW_TURN * e);
    return overSurface(p.addScaledVector(back, 5 + 1.5 * e).setY(FOLLOW_Y));
  };
  const followStart = follow(0);
  const followEnd = follow(1);
  const end = heroW[heroW.length - 1];
  const riseMid = V(end.x * 0.5, 18, end.z * 0.5 + 3);
  const ease = (t: number) => t * t * (3 - 2 * t);
  // even speed through the middle of the descent, with short ramps at each end
  const RAMP = 0.12;
  const evenly = (t: number) => {
    const top = 1 / (1 - RAMP);
    if (t < RAMP) return (top * t * t) / (2 * RAMP);
    if (t > 1 - RAMP) return 1 - (top * (1 - t) * (1 - t)) / (2 * RAMP);
    return top * (t - RAMP / 2);
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 760 ? 52 : 38;
    camera.updateProjectionMatrix();
    openLook = w < 760 ? V(0, -5, 0) : V(-3.2, -0.5, 0);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // ---- loop
  const camPos = V(0, 0, 0);
  const camLook = V(0, 0, 0);
  const up = V(0, 1, 0);
  let p = getProgress();
  let lift = 0;
  // where the camera aims while it follows: the ball, smoothed, so the view
  // glides rather than twitching as the ball swings across the valley floor
  const aim = heroW[0].clone();
  let frame = 0;
  let raf = 0;
  let visible = true;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
  });
  io.observe(canvas);

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    const goal = getProgress();
    // ease toward the scroll position; after a jump (the brand link back to
    // the top, an anchor link down the page) cut straight there, rather than
    // replaying the whole ride
    p += (goal - p) * (reduce ? 1 : 0.06);
    if (Math.abs(goal - p) < 1e-4 || Math.abs(goal - p) > 0.3) {
      p = goal;
      lift = 0;
    }

    // the ball moves at an even speed through the descent stage
    const u = evenly(THREE.MathUtils.clamp((p - IN_END) / (OUT_END - IN_END), 0, 1));
    const i = ballAt(u, ball.position);
    trail.geometry.setDrawRange(0, i);
    // it waits out of sight in the opening shot, where it would sit behind the wordmark
    ball.visible = trail.visible = p > 0.04;

    // the camera, by stage; while it follows it keeps its eye on the ball
    aim.lerp(ball.position, reduce ? 1 : 0.2);
    let onBall: number;
    if (p < IN_END) {
      const t = ease(p / IN_END);
      camPos.lerpVectors(OPEN, followStart, t);
      camLook.lerpVectors(openLook, aim, t);
      onBall = t;
    } else if (p <= OUT_END) {
      camPos.copy(follow(u));
      camLook.copy(aim);
      onBall = 1;
    } else {
      const t = ease((p - OUT_END) / (1 - OUT_END));
      // a gentle arc up through a midpoint to the map
      camPos.lerpVectors(followEnd, riseMid, t).lerp(V(0, 0, 0).lerpVectors(riseMid, MAP, t), t);
      camLook.lerpVectors(aim, V(0, -1, 0), t);
      onBall = 1 - t;
    }
    // the opening shot sways slowly, fading out as the move begins
    const yaw = reduce ? 0 : Math.sin((now / 1000) * 0.12) * 0.3 * (1 - smooth(0, 0.1, p));
    if (yaw) camPos.sub(camLook).applyAxisAngle(up, yaw).add(camLook);
    // a safeguard: if the ground ever came close, or the rim stood between
    // camera and ball, rise at once by just enough, then settle back slowly
    const need = liftNeeded(camPos, onBall > 0.05 ? ball.position : null);
    lift = need > lift ? need : lift + (need - lift) * 0.08;
    camPos.y += lift;
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    if (++frame % 5 === 0) {
      const step = Math.min(i, arrive);
      onFrame(p, `step ${step} of ${arrive} · loss ${L(heroPath[step][0], heroPath[step][1]).toFixed(3)}`);
    } else {
      onFrame(p, "");
    }
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(tick);

  return {
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
    },
  };
}

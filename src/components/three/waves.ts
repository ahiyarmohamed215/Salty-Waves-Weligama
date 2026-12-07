/**
 * Shared wave model for the 3D ocean. The same parameters drive the GPU shader
 * (vertex displacement) and the CPU (so floating boards bob exactly on the surface).
 */
export interface Wave {
  dir: [number, number];
  amp: number;
  len: number;
  speed: number;
  phase: number;
}

export const WAVES: Wave[] = [
  { dir: [0.2, 1], amp: 0.22, len: 9, speed: 1.0, phase: 0 },
  { dir: [-0.5, 0.85], amp: 0.12, len: 5.2, speed: 1.25, phase: 1.3 },
  { dir: [0.9, 0.45], amp: 0.07, len: 3.1, speed: 1.6, phase: 2.1 },
  { dir: [-0.15, 1], amp: 0.04, len: 1.7, speed: 2.1, phase: 0.7 },
];

const norm = (d: [number, number]): [number, number] => {
  const l = Math.hypot(d[0], d[1]);
  return [d[0] / l, d[1] / l];
};

/** Height + analytic slope at (x, z) at time t. */
export function waveAt(x: number, z: number, t: number) {
  let h = 0;
  let dx = 0;
  let dz = 0;
  for (const w of WAVES) {
    const [ux, uz] = norm(w.dir);
    const k = (2 * Math.PI) / w.len;
    const f = k * (ux * x + uz * z) + w.speed * t + w.phase;
    h += w.amp * Math.sin(f);
    const c = w.amp * k * Math.cos(f);
    dx += c * ux;
    dz += c * uz;
  }
  return { h, dx, dz };
}

/** GLSL implementation generated from the same parameters. */
export function wavesGLSL(): string {
  const lines = WAVES.map((w) => {
    const [ux, uz] = norm(w.dir);
    const k = (2 * Math.PI) / w.len;
    return `  f = ${k.toFixed(5)} * (${ux.toFixed(5)} * p.x + ${uz.toFixed(5)} * p.y) + ${w.speed.toFixed(3)} * t + ${w.phase.toFixed(3)};
  h += ${w.amp.toFixed(4)} * sin(f);
  c = ${(w.amp * k).toFixed(5)} * cos(f);
  d += vec2(c * ${ux.toFixed(5)}, c * ${uz.toFixed(5)});`;
  });
  return `
vec3 waveAt(vec2 p, float t) {
  float h = 0.0; float f; float c; vec2 d = vec2(0.0);
${lines.join("\n")}
  return vec3(h, d);
}`;
}

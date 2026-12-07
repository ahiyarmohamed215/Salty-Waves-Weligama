import * as THREE from "three";
import type { BoardArtStyle, BoardCategory } from "@/types/board";

interface Profile {
  length: number;
  width: number;
  noseExp: number;
  tailExp: number;
  tailW: number;
  thickness: number;
  swallow?: boolean;
}

const profiles: Record<BoardCategory, Profile> = {
  softboard: { length: 2.4, width: 0.64, noseExp: 0.5, tailExp: 0.32, tailW: 0.14, thickness: 0.09 },
  longboard: { length: 2.8, width: 0.6, noseExp: 0.38, tailExp: 0.34, tailW: 0.12, thickness: 0.07 },
  midlength: { length: 2.2, width: 0.56, noseExp: 0.62, tailExp: 0.4, tailW: 0.1, thickness: 0.07 },
  shortboard: { length: 1.85, width: 0.5, noseExp: 0.95, tailExp: 0.55, tailW: 0.08, thickness: 0.06 },
  fish: { length: 1.75, width: 0.6, noseExp: 0.72, tailExp: 0.28, tailW: 0.16, thickness: 0.065, swallow: true },
};

function halfWidth(p: Profile, t: number) {
  const s = Math.sin(Math.PI * Math.min(Math.max(t, 0), 1));
  const body = (p.width / 2) * Math.pow(s, t > 0.5 ? p.noseExp : p.tailExp);
  const tail = p.tailW * Math.pow(1 - t, 3);
  return Math.max(body, tail * (t < 0.5 ? 1 : 0));
}

/** Top-view outline (x = width, y = length; tail at y=0, nose at y=length). */
function outline(p: Profile): THREE.Shape {
  const N = 48;
  const right: THREE.Vector2[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    right.push(new THREE.Vector2(halfWidth(p, t), t * p.length));
  }
  const shape = new THREE.Shape();
  if (p.swallow) {
    shape.moveTo(0, p.length * 0.07);
    shape.lineTo(right[1].x, right[1].y * 0.2);
  } else {
    shape.moveTo(0, 0);
  }
  shape.splineThru(right.slice(1, -1));
  shape.lineTo(0, p.length);
  const left = right
    .slice(1, -1)
    .reverse()
    .map((v) => new THREE.Vector2(-v.x, v.y));
  shape.splineThru(left);
  if (p.swallow) {
    shape.lineTo(-right[1].x, right[1].y * 0.2);
    shape.lineTo(0, p.length * 0.07);
  } else {
    shape.lineTo(0, 0);
  }
  return shape;
}

function deckTexture(category: BoardCategory, art: BoardArtStyle): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 1024;
  const g = c.getContext("2d")!;
  // base with subtle side shading
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, art.deck);
  grad.addColorStop(0.5, art.deck);
  grad.addColorStop(1, art.deck);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 1024);

  if (category === "softboard") {
    g.fillStyle = art.stripe;
    g.fillRect(0, 380, 256, 46);
    g.fillRect(0, 444, 256, 14);
    // soft-top texture lines
    g.strokeStyle = "rgba(255,255,255,0.12)";
    g.lineWidth = 4;
    for (let y = 520; y < 980; y += 34) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(256, y);
      g.stroke();
    }
  } else {
    // stringer
    g.fillStyle = "rgba(0,0,0,0.22)";
    g.fillRect(126, 0, 4, 1024);
    // swoosh stripe
    g.fillStyle = art.stripe;
    g.beginPath();
    g.moveTo(0, 640);
    g.bezierCurveTo(90, 590, 170, 700, 256, 620);
    g.lineTo(256, 680);
    g.bezierCurveTo(170, 760, 90, 650, 0, 700);
    g.closePath();
    g.fill();
  }
  // logo: sun + wave
  g.fillStyle = "#EE7845";
  g.beginPath();
  g.arc(128, 220, 26, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = art.rail;
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(84, 262);
  g.bezierCurveTo(108, 236, 148, 290, 172, 262);
  g.stroke();
  // tail pad
  g.fillStyle = "rgba(10,36,39,0.35)";
  g.fillRect(70, 880, 116, 110);
  g.strokeStyle = "rgba(255,255,255,0.12)";
  g.lineWidth = 3;
  for (let x = 82; x < 186; x += 14) {
    g.beginPath();
    g.moveTo(x, 884);
    g.lineTo(x, 986);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Build a surfboard as a THREE.Group lying flat, deck facing +Y, nose pointing -Z, centred.
 * Caller is responsible for disposing (use disposeBoard).
 */
export function createBoard(category: BoardCategory, art: BoardArtStyle): THREE.Group {
  const p = profiles[category];
  const shape = outline(p);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: p.thickness,
    bevelEnabled: true,
    bevelThickness: p.thickness * 0.45,
    bevelSize: 0.025,
    bevelSegments: 5,
    curveSegments: 64,
  });
  const tex = deckTexture(category, art);
  tex.repeat.set(1 / p.width, 1 / p.length);
  tex.offset.set(0.5, 0);
  const deck = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: category === "softboard" ? 0.85 : 0.28,
    metalness: 0,
  });
  const rail = new THREE.MeshStandardMaterial({ color: art.rail, roughness: 0.4 });
  const mesh = new THREE.Mesh(geo, [deck, rail]);
  mesh.rotation.x = -Math.PI / 2;
  geo.center();
  mesh.castShadow = true;

  // Fin(s)
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.quadraticCurveTo(0.02, -0.16, 0.13, -0.2);
  finShape.quadraticCurveTo(0.1, -0.08, 0.16, 0);
  finShape.lineTo(0, 0);
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.012, bevelEnabled: false });
  const finMat = new THREE.MeshStandardMaterial({ color: "#123C40", roughness: 0.3 });
  const group = new THREE.Group();
  group.add(mesh);
  const bottom = -(p.thickness / 2 + p.thickness * 0.45);
  const finPositions = category === "fish" ? [-0.12, 0.12] : category === "shortboard" ? [-0.13, 0, 0.13] : [0];
  for (const x of finPositions) {
    const fin = new THREE.Mesh(finGeo, finMat);
    fin.rotation.y = Math.PI / 2;
    fin.position.set(x, bottom, p.length / 2 - 0.08);
    group.add(fin);
  }
  group.userData.length = p.length;
  return group;
}

export function disposeBoard(group: THREE.Object3D) {
  group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    for (const mat of mats) {
      const std = mat as THREE.MeshStandardMaterial;
      std.map?.dispose();
      mat.dispose();
    }
  });
}

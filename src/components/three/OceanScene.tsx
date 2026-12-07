"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { waveAt, wavesGLSL } from "./waves";
import { createBoard, disposeBoard } from "./boardModel";
import type { BoardArtStyle, BoardCategory } from "@/types/board";

/* ---------- palette (dusk over Weligama Bay, brand colours) ---------- */
const SUN_DIR = new THREE.Vector3(0.42, 0.075, -1).normalize();
const C = {
  horizon: new THREE.Color("#FAD2AC"),
  low: new THREE.Color("#F28A5B"),
  mid: new THREE.Color("#7C5B6E"),
  top: new THREE.Color("#123C40"),
  sun: new THREE.Color("#FFD9A8"),
  deep: new THREE.Color("#082A2F"),
  shallow: new THREE.Color("#237F83"),
  foam: new THREE.Color("#F5EFDF"),
};

/* ---------- shared pointer / scroll state (outside React for perf) ---------- */
const input = { px: 0, py: 0, scroll: 0 };

/* ---------- Sky dome ---------- */
function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          uHorizon: { value: C.horizon },
          uLow: { value: C.low },
          uMid: { value: C.mid },
          uTop: { value: C.top },
          uSun: { value: C.sun },
          uSunDir: { value: SUN_DIR },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uHorizon, uLow, uMid, uTop, uSun, uSunDir;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            float y = d.y;
            vec3 col = mix(uHorizon, uLow, smoothstep(0.0, 0.07, y));
            col = mix(col, uMid, smoothstep(0.06, 0.24, y));
            col = mix(col, uTop, smoothstep(0.2, 0.62, y));
            float s = max(dot(d, uSunDir), 0.0);
            col += uSun * (pow(s, 900.0) * 2.2 + pow(s, 60.0) * 0.45 + pow(s, 6.0) * 0.18);
            if (y < 0.0) col = uHorizon;
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh material={mat} renderOrder={-1}>
      <sphereGeometry args={[90, 48, 24]} />
    </mesh>
  );
}

/* ---------- Ocean ---------- */
function Ocean({ animate }: { animate: boolean }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: C.deep },
          uShallow: { value: C.shallow },
          uFoam: { value: C.foam },
          uHorizon: { value: C.horizon },
          uSkyLow: { value: C.low },
          uSkyTop: { value: C.mid },
          uSun: { value: C.sun },
          uSunDir: { value: SUN_DIR },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          varying vec3 vWorld;
          varying vec3 vNormal;
          varying float vH;
          ${wavesGLSL()}
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vec3 w = waveAt(wp.xz, uTime);
            wp.y += w.x;
            vH = w.x;
            vNormal = normalize(vec3(-w.y, 1.0, -w.z));
            vWorld = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uDeep, uShallow, uFoam, uHorizon, uSkyLow, uSkyTop, uSun, uSunDir;
          varying vec3 vWorld;
          varying vec3 vNormal;
          varying float vH;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p); vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
          }
          void main() {
            // micro ripples perturb the normal for sparkle
            vec2 q = vWorld.xz * 2.2 + vec2(uTime * 0.35, uTime * 0.2);
            vec3 N = normalize(vNormal + vec3(noise(q) - 0.5, 0.0, noise(q + 7.3) - 0.5) * 0.22);
            vec3 V = normalize(cameraPosition - vWorld);
            float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
            vec3 water = mix(uDeep, uShallow, clamp(vH * 1.4 + 0.45, 0.0, 1.0));
            vec3 R = reflect(-V, N);
            vec3 sky = mix(uHorizon, uSkyLow, smoothstep(0.0, 0.1, R.y));
            sky = mix(sky, uSkyTop, smoothstep(0.08, 0.35, R.y));
            vec3 col = mix(water, sky, clamp(fres * 0.9 + 0.08, 0.0, 1.0));
            float s = max(dot(R, uSunDir), 0.0);
            col += uSun * (pow(s, 220.0) * 3.0 + pow(s, 24.0) * 0.35);
            float foam = smoothstep(0.26, 0.42, vH + (noise(vWorld.xz * 3.0 + uTime * 0.4) - 0.5) * 0.18);
            col = mix(col, uFoam, foam * 0.7);
            float dist = length(vWorld.xz - cameraPosition.xz);
            col = mix(col, uHorizon, smoothstep(14.0, 58.0, dist));
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((_, dt) => {
    if (animate) mat.uniforms.uTime.value += Math.min(dt, 0.05);
  });
  return (
    <mesh material={mat} rotation-x={-Math.PI / 2} position={[0, 0, -20]}>
      <planeGeometry args={[130, 110, 260, 220]} />
    </mesh>
  );
}

/* ---------- Floating surfboard riding the swell ---------- */
function FloatingBoard({
  category,
  art,
  position,
  hover = 0,
  yaw = 0,
  pitch = 0,
  scale = 1,
  hero = false,
  animate,
  timeRef,
}: {
  category: BoardCategory;
  art: BoardArtStyle;
  position: [number, number, number];
  hover?: number;
  yaw?: number;
  pitch?: number;
  scale?: number;
  hero?: boolean;
  animate: boolean;
  timeRef: React.RefObject<number>;
}) {
  const board = useMemo(() => createBoard(category, art), [category, art]);
  useEffect(() => () => disposeBoard(board), [board]);
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  useFrame(() => {
    const t = timeRef.current ?? 0;
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const [x, , z] = position;
    const w = waveAt(x, z, t);
    o.position.set(x, w.h + hover + (hero ? Math.sin(t * 1.1) * 0.07 : 0), z);
    // align to the wave slope (damped for hovering boards)
    const damp = hero ? 0.35 : 1;
    i.rotation.x = pitch + Math.atan(w.dz) * damp;
    i.rotation.z = -Math.atan(w.dx) * damp;
    if (hero) {
      o.rotation.y = yaw + Math.sin(t * 0.35) * 0.22 + input.px * 0.25 + input.scroll * 0.9;
      i.rotation.x += input.py * 0.12 - input.scroll * 0.35;
    } else {
      o.rotation.y = yaw + Math.sin(t * 0.2 + x) * 0.15;
    }
    void animate;
  });

  return (
    <group ref={outer} scale={scale}>
      <group ref={inner}>
        <primitive object={board} />
      </group>
    </group>
  );
}

/* ---------- Camera rig: pointer parallax + scroll dolly ---------- */
function Rig({ compact }: { compact: boolean }) {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const baseZ = compact ? 8.6 : 7;
    const tx = input.px * 0.55;
    const ty = 1.55 + input.py * 0.22 + input.scroll * 1.1;
    const tz = baseZ - input.scroll * 2.2;
    camera.position.x += (tx - camera.position.x) * 0.05;
    camera.position.y += (ty - camera.position.y) * 0.05;
    camera.position.z += (tz - camera.position.z) * 0.05;
    target.set(0, 0.55 - input.scroll * 0.4, 0);
    camera.lookAt(target);
  });
  return null;
}

function Clock({ animate, timeRef }: { animate: boolean; timeRef: React.RefObject<number> }) {
  useFrame((_, dt) => {
    if (animate) timeRef.current = (timeRef.current ?? 0) + Math.min(dt, 0.05);
  });
  return null;
}

export interface OceanSceneProps {
  animate: boolean;
  running: boolean;
  compact: boolean;
  onReady?: () => void;
}

export default function OceanScene({ animate, running, compact, onReady }: OceanSceneProps) {
  const timeRef = useRef(0);

  useEffect(() => {
    if (!animate) return;
    const onMove = (e: PointerEvent) => {
      input.px = (e.clientX / window.innerWidth) * 2 - 1;
      input.py = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onScroll = () => {
      input.scroll = Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1);
    };
    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [animate]);

  const heroArt = useMemo<BoardArtStyle>(() => ({ deck: "#F5EFDF", rail: "#EE7845", stripe: "#237F83" }), []);
  const art2 = useMemo<BoardArtStyle>(() => ({ deck: "#2E9CA1", rail: "#F5EFDF", stripe: "#EE7845" }), []);
  const art3 = useMemo<BoardArtStyle>(() => ({ deck: "#EE7845", rail: "#FFFFFF", stripe: "#F5EFDF" }), []);

  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      frameloop={!running ? "never" : animate ? "always" : "demand"}
      camera={{ position: [0, 1.55, compact ? 8.6 : 7], fov: compact ? 55 : 42, near: 0.1, far: 200 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      onCreated={() => onReady?.()}
      aria-hidden="true"
    >
      <Clock animate={animate} timeRef={timeRef} />
      <ambientLight intensity={0.9} color="#ffe6cf" />
      <directionalLight position={[6, 4, -10]} intensity={2.2} color="#ffc48f" />
      <directionalLight position={[-4, 6, 6]} intensity={1.1} color="#bfe9ea" />
      <hemisphereLight args={["#ffd7b0", "#0b3a3f", 0.6]} />
      <Sky />
      <Ocean animate={animate} />
      <FloatingBoard
        hero
        category="softboard"
        art={heroArt}
        position={compact ? [0.2, 0, 1.6] : [1.75, 0, 1.4]}
        hover={0.55}
        yaw={-0.75}
        pitch={0.55}
        scale={compact ? 0.85 : 1}
        animate={animate}
        timeRef={timeRef}
      />
      <FloatingBoard category="longboard" art={art2} position={[-4.2, 0, -5]} yaw={0.6} animate={animate} timeRef={timeRef} />
      <FloatingBoard category="fish" art={art3} position={[5.5, 0, -9]} yaw={-1.1} animate={animate} timeRef={timeRef} />
      {animate && (
        <Sparkles count={70} scale={[14, 2.5, 10]} position={[1, 0.9, -2]} size={2.4} speed={0.25} color="#FFE2BD" opacity={0.7} />
      )}
      <Rig compact={compact} />
    </Canvas>
  );
}

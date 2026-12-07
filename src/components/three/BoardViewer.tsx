"use client";

import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Float } from "@react-three/drei";
import { createBoard, disposeBoard } from "./boardModel";
import type { BoardArtStyle, BoardCategory } from "@/types/board";

function BoardMesh({ category, art }: { category: BoardCategory; art: BoardArtStyle }) {
  const board = useMemo(() => createBoard(category, art), [category, art]);
  useEffect(() => () => disposeBoard(board), [board]);
  // Stand the board upright facing the camera
  return <primitive object={board} rotation={[Math.PI / 2 - 0.15, 0, 0]} />;
}

/** Interactive 360° board viewer (drag to rotate). */
export default function BoardViewer({ category, art }: { category: BoardCategory; art: BoardArtStyle }) {
  const [animate, setAnimate] = useState(true);
  useEffect(() => {
    setAnimate(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      frameloop={animate ? "always" : "demand"}
      camera={{ position: [0, 0, 4.2], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff1e0" />
      <directionalLight position={[-4, -2, -3]} intensity={0.9} color="#a9dbdc" />
      <Float speed={animate ? 1.6 : 0} rotationIntensity={0.25} floatIntensity={0.5}>
        <BoardMesh category={category} art={art} />
      </Float>
      <ContactShadows position={[0, -1.55, 0]} opacity={0.35} scale={4} blur={2.6} far={3} color="#123C40" />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate={animate}
        autoRotateSpeed={1.4}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(2 * Math.PI) / 3}
      />
    </Canvas>
  );
}

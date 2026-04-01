import React, { useState, Suspense, useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Stars,
  OrbitControls,
  Float,
  Sparkles,
  PerspectiveCamera,
  useGLTF,
} from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import "./App.css";

// Interfață pentru tipizarea datelor
interface Galaxy {
  name: string;
  colorBg: string;
  starColor: string;
  accentColor: string;
}

const GALAXIES: Galaxy[] = [
  {
    name: "Viziune",
    colorBg: "#050200",
    starColor: "#ffcc00",
    accentColor: "#ff7b00",
  },
  {
    name: "Creatie",
    colorBg: "#00050a",
    starColor: "#4f8cff",
    accentColor: "#00ffff",
  },
  {
    name: "Design",
    colorBg: "#050005",
    starColor: "#ff00ff",
    accentColor: "#ff0055",
  },
];

interface SceneContentProps {
  index: number;
  setIndex: React.Dispatch<React.SetStateAction<number>>;
}

function SceneContent({ index, setIndex }: SceneContentProps) {
  const galaxy = GALAXIES[index];
  const targetZ = useRef<number>(8);
  const touchStart = useRef<number>(0);

  // Încărcăm modelul din public/various_planets.glb
  const { scene } = useGLTF("/various_planets.glb");

  // --- LOGICĂ NAVIGARE (DESKTOP + MOBILE) ---
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      targetZ.current -= e.deltaY * 0.01;
      if (targetZ.current > 12) targetZ.current = 12;
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStart.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touchEnd = e.touches[0].clientY;
      const deltaY = (touchStart.current - touchEnd) * 2;
      targetZ.current -= deltaY * 0.01;
      touchStart.current = touchEnd;
      if (targetZ.current > 12) targetZ.current = 12;
    };

    window.addEventListener("wheel", handleWheel);
    window.addEventListener("touchstart", handleTouchStart);
    window.addEventListener("touchmove", handleTouchMove);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  useFrame((state) => {
    // Mișcare fluidă a camerei către targetZ
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetZ.current,
      0.1,
    );

    // Logică Teleportare / Zoom Infinit
    if (state.camera.position.z < 1.5) {
      state.camera.position.z = 10;
      targetZ.current = 8;
      setIndex((prev: number) => (prev + 1) % GALAXIES.length);
    }
  });

  return (
    <>
      <color attach="background" args={[galaxy.colorBg]} />
      <fog attach="fog" args={[galaxy.colorBg, 2, 20]} />

      <ambientLight intensity={0.8} />
      <pointLight position={[10, 10, 10]} intensity={2} />
      <pointLight
        position={[-10, -10, -10]}
        intensity={3}
        color={galaxy.starColor}
      />

      <group key={index}>
        <Stars
          radius={100}
          depth={50}
          count={10000}
          factor={4}
          fade
          speed={2}
        />
        <Sparkles
          count={400}
          scale={15}
          size={1.5}
          speed={0.5}
          opacity={0.7}
          color={galaxy.accentColor}
        />

        <Float speed={2} rotationIntensity={1} floatIntensity={2}>
          {/* Afișăm modelul 3D descărcat */}
          <primitive
            object={scene}
            scale={1.5} // Ajustează valoarea dacă planeta e prea mică sau prea mare
            position={[0, 0, 0]}
          />
        </Float>
      </group>
    </>
  );
}

// Pre-încărcare pentru a evita lag-ul la schimbarea scenelor
useGLTF.preload("/various_planets.glb");

export default function App() {
  const [index, setIndex] = useState<number>(0);

  return (
    <div className="main-container">
      <div className="ui-overlay">
        <h1 className="galaxy-title">{GALAXIES[index].name}</h1>
        <p className="scroll-hint">SCROLL SAU SWIPE PENTRU A CĂLĂTORI</p>
      </div>

      <Canvas shadows>
        <PerspectiveCamera
          makeDefault
          position={[0, 0, 8]}
          fov={60}
          far={100}
        />

        <Suspense fallback={null}>
          <SceneContent index={index} setIndex={setIndex} />
        </Suspense>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
        />

        <EffectComposer>
          <Bloom intensity={1.5} luminanceThreshold={0.1} mipmapBlur />
          <Vignette offset={0.3} darkness={1.2} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

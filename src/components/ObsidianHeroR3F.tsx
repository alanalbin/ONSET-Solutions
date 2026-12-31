"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import * as THREE from "three";

function ObsidianSculpture({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const rootRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerCrystalRef = useRef<THREE.Mesh>(null);
  const satellitesRef = useRef<THREE.Group>(null);
  const { size } = useThree();

  // Dynamically adapt sculpture scale for portrait phones so it NEVER clips left/right edges
  const aspect = size.width / Math.max(1, size.height);
  const responsiveBaseScale =
    size.width < 480 ? 0.56 : size.width < 768 ? 0.68 : aspect < 1 ? 0.78 : 0.88;
  const responsiveBaseY = size.width < 640 ? 0.85 : 0.55;

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollProgress.current;

    if (rootRef.current) {
      const targetY = state.pointer.x * 0.25 + t * 0.06 + p * 0.72;
      const targetX = -state.pointer.y * 0.16 + p * 0.22;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetY, 0.06);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetX, 0.06);
      rootRef.current.position.z = THREE.MathUtils.lerp(rootRef.current.position.z, Math.min(p, 1) * 0.55, 0.08);
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        responsiveBaseY - Math.min(p, 1) * 0.35,
        0.08
      );
      const scale = responsiveBaseScale + Math.min(p, 1) * 0.06;
      rootRef.current.scale.setScalar(THREE.MathUtils.lerp(rootRef.current.scale.x, scale, 0.08));
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.14;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.x -= delta * 0.18;
      midRingRef.current.rotation.y += delta * 0.1;
    }
    if (innerCrystalRef.current) {
      innerCrystalRef.current.rotation.y += delta * 0.24;
      innerCrystalRef.current.rotation.z += delta * 0.11;
    }
    if (satellitesRef.current) {
      satellitesRef.current.rotation.y -= delta * 0.2;
      satellitesRef.current.rotation.x = Math.sin(t * 0.35) * 0.22;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.16} floatIntensity={0.3}>
      <group ref={rootRef}>
        {/* Outer brushed chrome ring */}
        <mesh ref={outerRingRef} rotation={[Math.PI * 0.36, Math.PI * 0.1, 0]}>
          <torusGeometry args={[2.55, 0.055, 24, 96]} />
          <meshPhysicalMaterial
            color="#d9d9e0"
            metalness={0.98}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Secondary machined obsidian gyro ring */}
        <mesh ref={midRingRef} rotation={[-Math.PI * 0.28, 0.4, Math.PI * 0.18]}>
          <torusGeometry args={[2.0, 0.09, 24, 84]} />
          <meshPhysicalMaterial
            color="#26262c"
            metalness={0.92}
            roughness={0.28}
            clearcoat={0.75}
            clearcoatRoughness={0.2}
          />
        </mesh>

        {/* Precision hairline chrome inner bezel */}
        <mesh rotation={[0.5, -0.7, 0.2]}>
          <torusGeometry args={[1.48, 0.022, 18, 72]} />
          <meshStandardMaterial color="#f5f5f7" metalness={1} roughness={0.1} />
        </mesh>

        {/* Central sculpted obsidian & chrome faceted crystal core */}
        <mesh ref={innerCrystalRef}>
          <icosahedronGeometry args={[0.92, 1]} />
          <meshPhysicalMaterial
            color="#1c1c22"
            metalness={0.94}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.08}
            iridescence={0.22}
            iridescenceIOR={1.4}
            flatShading
          />
        </mesh>

        {/* Subtle brushed wireframe crown around core */}
        <mesh rotation={[0.3, 0.6, 0]}>
          <icosahedronGeometry args={[1.18, 0]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.25} wireframe />
        </mesh>

        {/* Orbiting titanium monolith satellites */}
        <group ref={satellitesRef}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const angle = (i / 6) * Math.PI * 2;
            const r = i % 2 === 0 ? 2.55 : 2.0;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(angle) * r,
                  Math.sin(angle * 2) * 0.45,
                  Math.sin(angle) * r,
                ]}
              >
                <octahedronGeometry args={[0.11, 0]} />
                <meshPhysicalMaterial
                  color={i % 2 === 0 ? "#f2f2f7" : "#44444e"}
                  metalness={0.96}
                  roughness={0.14}
                  clearcoat={1}
                />
              </mesh>
            );
          })}
        </group>
      </group>
    </Float>
  );
}

export function ObsidianHeroR3F({ className = "" }: { className?: string }) {
  const [supported, setSupported] = useState(true);
  const scrollRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      scrollRef.current = Math.min(1.4, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!supported) return null;

  return (
    <div
      className={`pointer-events-none select-none [touch-action:pan-y] ${className}`}
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 9.6], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ touchAction: "pan-y", pointerEvents: "none" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.2;
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setSupported(false);
          });
        }}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[6, 8, 6]} intensity={2.4} color="#ffffff" />
        <directionalLight position={[-6, -4, -4]} intensity={1.4} color="#c4c4d0" />
        <pointLight position={[0, 4, 5]} intensity={12} color="#f5f5f7" />

        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.8} position={[0, 6, 4]} rotation={[Math.PI / 3, 0, 0]} scale={[12, 4, 1]} color="#ffffff" />
          <Lightformer form="ring" intensity={2.0} position={[-6, 1, -2]} rotation={[0, Math.PI / 2, 0]} scale={8} color="#d4d4dc" />
          <Lightformer form="rect" intensity={1.8} position={[6, -2, 3]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 4, 1]} color="#a1a1aa" />
          <Lightformer form="circle" intensity={3.2} position={[0, -5, 4]} rotation={[-Math.PI / 2, 0, 0]} scale={6} color="#e5e5ea" />
        </Environment>

        <ObsidianSculpture scrollProgress={scrollRef} />
      </Canvas>
    </div>
  );
}

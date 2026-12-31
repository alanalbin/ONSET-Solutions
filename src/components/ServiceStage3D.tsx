"use client";

import React, { useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

export type ServiceSculptureKind = "website" | "ai" | "automation" | "software";

/** 01. Website Development — Floating Layered Obsidian Browser Monolith */
function WebMonolith() {
  const grp = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (grp.current) {
      grp.current.rotation.y = Math.sin(t * 0.45) * 0.28 + state.pointer.x * 0.28;
      grp.current.rotation.x = Math.cos(t * 0.35) * 0.08 - state.pointer.y * 0.16;
    }
    void delta;
  });

  return (
    <group ref={grp}>
      {/* Main obsidian chassis slab */}
      <RoundedBox args={[3.4, 2.25, 0.14]} radius={0.14} smoothness={4}>
        <meshPhysicalMaterial color="#18181d" metalness={0.92} roughness={0.22} clearcoat={1} />
      </RoundedBox>
      {/* Brushed chrome top nav bar */}
      <RoundedBox args={[3.05, 0.24, 0.06]} radius={0.05} position={[0, 0.82, 0.18]}>
        <meshStandardMaterial color="#e5e5ea" metalness={0.96} roughness={0.14} />
      </RoundedBox>
      {/* Hero viewport layer floating forward in Z */}
      <RoundedBox args={[1.9, 1.15, 0.08]} radius={0.08} position={[-0.56, -0.05, 0.34]}>
        <meshPhysicalMaterial color="#2e2e36" metalness={0.9} roughness={0.18} clearcoat={1} />
      </RoundedBox>
      {/* Side floating telemetry card */}
      <RoundedBox args={[0.96, 1.15, 0.08]} radius={0.08} position={[1.04, -0.05, 0.52]}>
        <meshPhysicalMaterial color="#c9c9d2" metalness={0.95} roughness={0.16} clearcoat={1} />
      </RoundedBox>
      {/* Bottom accent bar */}
      <RoundedBox args={[3.05, 0.2, 0.05]} radius={0.04} position={[0, -0.82, 0.24]}>
        <meshStandardMaterial color="#3c3c44" metalness={0.88} roughness={0.26} />
      </RoundedBox>
    </group>
  );
}

/** 02. AI & Intelligent Solutions — Geodesic Chrome Neural Core */
function NeuralCore() {
  const outer = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  const orbit = useRef<THREE.Group>(null);

  useFrame((state, rawDelta) => {
    const d = Math.min(rawDelta, 0.05);
    if (outer.current) {
      outer.current.rotation.y += d * 0.22;
      outer.current.rotation.x += d * 0.12;
    }
    if (inner.current) {
      inner.current.rotation.y -= d * 0.38;
      inner.current.rotation.z += d * 0.18;
    }
    if (orbit.current) {
      orbit.current.rotation.y += d * 0.3;
      orbit.current.rotation.x = state.pointer.y * 0.35 + Math.sin(state.clock.elapsedTime * 0.4) * 0.2;
    }
  });

  return (
    <group>
      <mesh ref={inner}>
        <octahedronGeometry args={[0.88, 0]} />
        <meshPhysicalMaterial color="#1f1f26" metalness={0.95} roughness={0.12} clearcoat={1} iridescence={0.3} />
      </mesh>
      <mesh ref={outer}>
        <icosahedronGeometry args={[1.52, 1]} />
        <meshStandardMaterial color="#e5e5ea" metalness={0.96} roughness={0.2} wireframe />
      </mesh>
      <group ref={orbit}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.92, Math.sin(a * 2) * 0.55, Math.sin(a) * 1.92]}>
              <sphereGeometry args={[0.095, 24, 24]} />
              <meshPhysicalMaterial color={i % 2 === 0 ? "#ffffff" : "#44444d"} metalness={0.98} roughness={0.1} clearcoat={1} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/** 03. Business Automation — Synchronized Machined Torus Pipeline */
function AutomationPipeline() {
  const g1 = useRef<THREE.Mesh>(null);
  const g2 = useRef<THREE.Mesh>(null);
  const g3 = useRef<THREE.Mesh>(null);
  const beads = useRef<THREE.Group>(null);

  useFrame((state, rawDelta) => {
    const d = Math.min(rawDelta, 0.05);
    if (g1.current) g1.current.rotation.z += d * 0.4;
    if (g2.current) g2.current.rotation.z -= d * 0.55;
    if (g3.current) g3.current.rotation.x += d * 0.32;
    if (beads.current) beads.current.rotation.y += d * 0.48 + state.pointer.x * 0.002;
  });

  return (
    <group rotation={[0.25, -0.35, 0]}>
      <mesh ref={g1} position={[-0.78, 0.25, 0]}>
        <torusGeometry args={[1.05, 0.14, 28, 72]} />
        <meshPhysicalMaterial color="#d4d4dc" metalness={0.96} roughness={0.16} clearcoat={1} />
      </mesh>
      <mesh ref={g2} position={[0.78, -0.25, 0.22]}>
        <torusGeometry args={[0.88, 0.13, 28, 72]} />
        <meshPhysicalMaterial color="#25252b" metalness={0.92} roughness={0.26} clearcoat={0.8} />
      </mesh>
      <mesh ref={g3} position={[0, 0, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.75, 0.04, 24, 96]} />
        <meshStandardMaterial color="#f5f5f7" metalness={1} roughness={0.1} />
      </mesh>
      <group ref={beads}>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.75, 0, Math.sin(a) * 1.75 - 0.15]}>
              <sphereGeometry args={[0.13, 24, 24]} />
              <meshPhysicalMaterial color="#ffffff" metalness={0.98} roughness={0.08} clearcoat={1} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/** 04. Custom Software — Exploding Stacked System Chassis */
function StackedChassis() {
  const grp = useRef<THREE.Group>(null);
  const slabs = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (grp.current) {
      grp.current.rotation.y = t * 0.22 + state.pointer.x * 0.3;
      grp.current.rotation.x = 0.42 - state.pointer.y * 0.16;
    }
    slabs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const base = (i - 2) * 0.42;
      mesh.position.y = base + Math.sin(t * 1.15 + i * 0.55) * 0.08;
    });
  });

  const colors = ["#18181d", "#2c2c34", "#d8d8df", "#24242a", "#f2f2f7"];

  return (
    <group ref={grp}>
      {colors.map((c, i) => (
        <RoundedBox
          key={i}
          ref={(el) => {
            slabs.current[i] = el;
          }}
          args={[2.4 - Math.abs(i - 2) * 0.16, 0.14, 1.75 - Math.abs(i - 2) * 0.1]}
          radius={0.09}
          smoothness={4}
          position={[0, (i - 2) * 0.42, 0]}
        >
          <meshPhysicalMaterial
            color={c}
            metalness={0.94}
            roughness={i % 2 === 0 ? 0.15 : 0.28}
            clearcoat={1}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

function ActiveArtifact({ kind }: { kind: ServiceSculptureKind }) {
  const wrapper = useRef<THREE.Group>(null);
  const currentScale = useRef(0.6);
  const { size } = useThree();
  const targetScale = size.width < 360 ? 0.78 : size.width < 520 ? 0.88 : 1;

  useFrame((_, rawDelta) => {
    const d = Math.min(rawDelta, 0.05);
    currentScale.current = THREE.MathUtils.lerp(currentScale.current, targetScale, Math.min(1, d * 6));
    if (wrapper.current) {
      wrapper.current.scale.setScalar(currentScale.current);
    }
  });

  return (
    <group ref={wrapper}>
      <Float speed={1.8} rotationIntensity={0.22} floatIntensity={0.3}>
        {kind === "website" && <WebMonolith />}
        {kind === "ai" && <NeuralCore />}
        {kind === "automation" && <AutomationPipeline />}
        {kind === "software" && <StackedChassis />}
      </Float>
    </group>
  );
}

export function ServiceStage3D({ kind }: { kind: ServiceSculptureKind }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;

  return (
    <div className="h-full w-full select-none [touch-action:pan-y]" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.25, 5.8], fov: 38 }}
        style={{ touchAction: "pan-y" }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.25;
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setOk(false);
          });
        }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 7, 5]} intensity={2.4} color="#ffffff" />
        <directionalLight position={[-5, -3, -3]} intensity={1.3} color="#b4b4c0" />

        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 6, 4]} rotation={[Math.PI / 3, 0, 0]} scale={[12, 4, 1]} color="#ffffff" />
          <Lightformer form="ring" intensity={2} position={[-6, 1, 0]} rotation={[0, Math.PI / 2, 0]} scale={7} color="#e5e5ea" />
          <Lightformer form="rect" intensity={1.8} position={[6, -1, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 4, 1]} color="#a1a1aa" />
        </Environment>

        <ActiveArtifact key={kind} kind={kind} />

        <ContactShadows position={[0, -2.05, 0]} frames={1} opacity={0.45} scale={8} blur={2.4} far={5} />
      </Canvas>
    </div>
  );
}

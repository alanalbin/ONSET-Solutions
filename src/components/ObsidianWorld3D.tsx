"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/**
 * Custom GLSL atmospheric shader backdrop — produces organic moving metallic studio
 * light drift across deep obsidian with subtle filmic micro-grain (zero flat borders).
 */
const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BACKDROP_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uDark;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 uv = vUv;
    vec2 p1 = vec2(0.5 + 0.16 * sin(uTime * 0.18 + uScroll * 3.1), 0.72 - 0.1 * cos(uTime * 0.15));
    vec2 p2 = vec2(0.22 + 0.18 * cos(uTime * 0.12 + uScroll * 2.5), 0.25 + 0.15 * sin(uTime * 0.14));
    vec2 p3 = vec2(0.82 - 0.15 * sin(uTime * 0.13 + uScroll * 2.8), 0.36 + 0.12 * cos(uTime * 0.16));

    float g1 = exp(-dot(uv - p1, uv - p1) * 4.5);
    float g2 = exp(-dot(uv - p2, uv - p2) * 5.2);
    float g3 = exp(-dot(uv - p3, uv - p3) * 5.6);

    float grain = (hash(uv * 900.0 + uTime * 0.05) - 0.5) * 0.022;

    if (uDark > 0.5) {
      vec3 base = vec3(0.012, 0.012, 0.016);
      vec3 lightA = vec3(0.11, 0.11, 0.135) * g1;
      vec3 lightB = vec3(0.06, 0.06, 0.078) * g2;
      vec3 lightC = vec3(0.075, 0.075, 0.095) * g3;
      gl_FragColor = vec4(base + lightA + lightB + lightC + grain, 1.0);
    } else {
      vec3 base = vec3(0.955, 0.955, 0.968);
      vec3 shade = vec3(0.055) * (1.0 - g1) * 0.6;
      gl_FragColor = vec4(base - shade + grain * 0.4, 1.0);
    }
  }
`;

function AtmosphericBackdrop({
  scrollRef,
  isDark,
}: {
  scrollRef: React.MutableRefObject<number>;
  isDark: boolean;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uDark: { value: isDark ? 1 : 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    matRef.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uScroll.value,
      scrollRef.current,
      0.06
    );
    matRef.current.uniforms.uDark.value = isDark ? 1 : 0;
  });

  return (
    <mesh position={[0, 0, -24]}>
      <planeGeometry args={[80, 56]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={BACKDROP_VERT}
        fragmentShader={BACKDROP_FRAG}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

/** Subtle suspended metallic dust motes floating through the 3D architectural depth. */
function AtmosphericParticles({ isDark }: { isDark: boolean }) {
  const ptsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 240;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random spread for zero hydration jitter
      const r1 = Math.sin(i * 12.9898) * 43758.5453;
      const r2 = Math.sin(i * 78.233) * 43758.5453;
      const r3 = Math.sin(i * 39.425) * 43758.5453;
      arr[i * 3] = ((r1 - Math.floor(r1)) - 0.5) * 28;
      arr[i * 3 + 1] = ((r2 - Math.floor(r2)) - 0.5) * 48 - 10;
      arr[i * 3 + 2] = ((r3 - Math.floor(r3)) - 0.5) * 22 - 4;
    }
    return arr;
  }, []);

  useFrame((state, rawDelta) => {
    const d = Math.min(rawDelta, 0.05);
    if (ptsRef.current) {
      ptsRef.current.rotation.y += d * 0.015;
    }
    void state;
  });

  return (
    <points ref={ptsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        color={isDark ? "#d4d4dc" : "#52525b"}
        transparent
        opacity={isDark ? 0.42 : 0.25}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/** Entire vertical scroll journey of real 3D architectural sculptures. */
function ObsidianArchitectureWorld({
  scrollRef,
  isDark,
}: {
  scrollRef: React.MutableRefObject<number>;
  isDark: boolean;
}) {
  const heroGroup = useRef<THREE.Group>(null);
  const serviceGroup = useRef<THREE.Group>(null);
  const industryGroup = useRef<THREE.Group>(null);
  const projectGroup = useRef<THREE.Group>(null);
  const contactGroup = useRef<THREE.Group>(null);
  const smoothScroll = useRef(0);

  useFrame((state, rawDelta) => {
    const d = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    smoothScroll.current = THREE.MathUtils.lerp(smoothScroll.current, scrollRef.current, 0.075);
    const s = smoothScroll.current;

    // Cinematic camera dolly travelling downward & slightly breathing along Z as user scrolls
    const targetCamY = -s * 26.5;
    const targetCamX = state.pointer.x * 0.55;
    const targetCamZ = 10.6 - Math.sin(s * Math.PI * 2) * 1.1;
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, 0.08);
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetCamX, 0.05);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, 0.05);
    state.camera.lookAt(
      state.pointer.x * 0.18,
      targetCamY + state.pointer.y * 0.25,
      -2
    );

    if (heroGroup.current) {
      heroGroup.current.rotation.y = t * 0.08 + state.pointer.x * 0.22 + s * 1.8;
      heroGroup.current.rotation.x = state.pointer.y * 0.14 + s * 0.6;
    }
    if (serviceGroup.current) {
      serviceGroup.current.rotation.y -= d * 0.14;
      serviceGroup.current.rotation.z = Math.sin(t * 0.25) * 0.12 + s * 0.4;
    }
    if (industryGroup.current) {
      industryGroup.current.rotation.z += d * 0.12;
      industryGroup.current.rotation.x = 0.25 + Math.cos(t * 0.2) * 0.12;
    }
    if (projectGroup.current) {
      projectGroup.current.rotation.y = -0.35 + (s - 0.6) * 2.2;
      projectGroup.current.position.x = (s - 0.68) * -4.2;
    }
    if (contactGroup.current) {
      contactGroup.current.rotation.y = t * 0.12;
      contactGroup.current.rotation.x = 0.18 + Math.sin(t * 0.3) * 0.1;
    }
  });

  const chrome = isDark ? "#dcdce4" : "#3f3f46";
  const obsidian = isDark ? "#1c1c22" : "#a1a1aa";
  const rimWire = isDark ? "#a1a1aa" : "#52525b";

  return (
    <>
      <AtmosphericBackdrop scrollRef={scrollRef} isDark={isDark} />
      <AtmosphericParticles isDark={isDark} />

      {/* 1. HERO — Monumental Floating Obsidian Portal */}
      <group ref={heroGroup} position={[0, 0.35, -3.2]}>
        <Float speed={1.2} rotationIntensity={0.14} floatIntensity={0.28}>
          <mesh rotation={[Math.PI * 0.36, 0.15, 0]}>
            <torusGeometry args={[3.4, 0.058, 32, 128]} />
            <meshPhysicalMaterial color={chrome} metalness={0.98} roughness={0.14} clearcoat={1} />
          </mesh>
          <mesh rotation={[-Math.PI * 0.28, 0.45, 0.2]}>
            <torusGeometry args={[2.65, 0.11, 28, 112]} />
            <meshPhysicalMaterial color={obsidian} metalness={0.92} roughness={0.26} clearcoat={0.85} />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[1.15, 1]} />
            <meshPhysicalMaterial color={obsidian} metalness={0.95} roughness={0.16} clearcoat={1} iridescence={0.24} flatShading />
          </mesh>
          <mesh rotation={[0.4, 0.6, 0]}>
            <icosahedronGeometry args={[1.48, 0]} />
            <meshStandardMaterial color={rimWire} metalness={0.9} roughness={0.25} wireframe />
          </mesh>
        </Float>
      </group>

      {/* 2. SERVICES — Suspended Layered Architectural Frames */}
      <group ref={serviceGroup} position={[-3.2, -7.8, -4.5]}>
        <Float speed={1.1} rotationIntensity={0.1} floatIntensity={0.3}>
          {[0, 1, 2, 3].map((i) => (
            <RoundedBox
              key={i}
              args={[3.6 - i * 0.52, 0.14, 2.3 - i * 0.34]}
              radius={0.08}
              position={[0, (i - 1.5) * 0.72, i * 0.35]}
              rotation={[0.28, 0.35 * i, 0.08]}
            >
              <meshPhysicalMaterial
                color={i % 2 === 0 ? obsidian : chrome}
                metalness={0.95}
                roughness={i % 2 === 0 ? 0.25 : 0.14}
                clearcoat={1}
              />
            </RoundedBox>
          ))}
        </Float>
      </group>

      {/* 3. INDUSTRIES — Concentric Optical Chrome Aperture Rings */}
      <group ref={industryGroup} position={[3.6, -14.2, -4.8]}>
        <mesh>
          <torusGeometry args={[2.8, 0.08, 28, 96]} />
          <meshPhysicalMaterial color={chrome} metalness={0.96} roughness={0.16} clearcoat={1} />
        </mesh>
        <mesh rotation={[0.25, 0.55, 0]}>
          <torusGeometry args={[2.1, 0.12, 28, 96]} />
          <meshPhysicalMaterial color={obsidian} metalness={0.92} roughness={0.26} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0.3]}>
          <torusGeometry args={[1.45, 0.04, 24, 80]} />
          <meshStandardMaterial color={rimWire} metalness={0.95} roughness={0.18} />
        </mesh>
      </group>

      {/* 4. PROJECTS — Sweeping Metallic Ribbon Sculpture */}
      <group ref={projectGroup} position={[0, -19.8, -4.2]}>
        <mesh rotation={[0.45, 0, 0.2]}>
          <torusKnotGeometry args={[2.15, 0.16, 140, 24, 2, 3]} />
          <meshPhysicalMaterial color={chrome} metalness={0.96} roughness={0.16} clearcoat={1} />
        </mesh>
        <mesh rotation={[-0.3, 0.8, 0]}>
          <torusGeometry args={[3.35, 0.045, 24, 112]} />
          <meshStandardMaterial color={obsidian} metalness={0.9} roughness={0.28} />
        </mesh>
      </group>

      {/* 5. CONTACT — Serene Floating Obsidian Monolith Finale */}
      <group ref={contactGroup} position={[2.8, -26.2, -3.8]}>
        <Float speed={1.3} rotationIntensity={0.14} floatIntensity={0.26}>
          <mesh rotation={[Math.PI * 0.4, 0, 0]}>
            <torusGeometry args={[2.45, 0.075, 28, 112]} />
            <meshPhysicalMaterial color={chrome} metalness={0.97} roughness={0.14} clearcoat={1} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[1.1, 0]} />
            <meshPhysicalMaterial color={obsidian} metalness={0.95} roughness={0.16} clearcoat={1} iridescence={0.2} />
          </mesh>
        </Float>
      </group>
    </>
  );
}

export function ObsidianWorld3D() {
  const scrollRef = useRef(0);
  const [supported, setSupported] = useState(true);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRef.current = Math.min(1, Math.max(0, window.scrollY / max));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (!supported) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 10.6], fov: 38 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.18;
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setSupported(false);
          });
        }}
      >
        <ambientLight intensity={isDark ? 0.35 : 0.75} />
        <directionalLight position={[6, 8, 8]} intensity={isDark ? 2.4 : 1.9} color="#ffffff" />
        <directionalLight position={[-6, -4, -4]} intensity={isDark ? 1.5 : 1.1} color="#c4c4d0" />

        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={2.8} position={[0, 7, 4]} rotation={[Math.PI / 3, 0, 0]} scale={[14, 4, 1]} color="#ffffff" />
          <Lightformer form="ring" intensity={2.1} position={[-7, 1, -2]} rotation={[0, Math.PI / 2, 0]} scale={8} color="#d4d4dc" />
          <Lightformer form="rect" intensity={1.9} position={[7, -2, 3]} rotation={[0, -Math.PI / 2, 0]} scale={[9, 4, 1]} color="#a1a1aa" />
        </Environment>

        <ObsidianArchitectureWorld scrollRef={scrollRef} isDark={isDark} />
      </Canvas>
    </div>
  );
}

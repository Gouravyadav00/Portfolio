import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Two layers of dust drifting slowly upward — close motes and distant pinpricks.
 * Uses standard PointsMaterial (reliable across drivers) instead of a custom shader.
 */

function makeSoftSprite(coreAlpha = 1, mid = 0.78, edge = 0.28) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(255, 220, 210, ${coreAlpha})`);
  g.addColorStop(0.25, `rgba(255, 110, 100, ${mid})`);
  g.addColorStop(0.6, `rgba(226, 35, 26, ${edge})`);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function DustLayer({ count, size, color, speedMin, speedMax, sway, swaySpeed, alpha }) {
  const meshRef = useRef();

  // Per-particle state.
  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const amps = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      speeds[i] = speedMin + Math.random() * (speedMax - speedMin);
      phases[i] = Math.random() * Math.PI * 2;
      amps[i] = sway * (0.4 + Math.random() * 0.8);
    }
    return { positions, speeds, phases, amps };
  }, [count, speedMin, speedMax, sway]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!meshRef.current) return;
    const positions = meshRef.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      // Slow upward drift.
      positions[i * 3 + 1] += particles.speeds[i];

      // Tiny horizontal sway — sinusoidal, slow.
      positions[i * 3] += Math.sin(t * swaySpeed + particles.phases[i]) * particles.amps[i] * 0.0005;

      // Wrap from top to bottom at a fresh x for a continuous rising effect.
      if (positions[i * 3 + 1] > 12) {
        positions[i * 3 + 1] = -12;
        positions[i * 3] = (Math.random() - 0.5) * 30;
      }
    }

    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  const sprite = useMemo(() => makeSoftSprite(), []);

  return (
    <points ref={meshRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[particles.positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        sizeAttenuation
        map={sprite}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color={color}
        opacity={alpha}
      />
    </points>
  );
}

/**
 * Subtle global flicker — one mesh whose material opacity oscillates very slowly,
 * giving the whole field a "candle flame in a draft" feel without per-particle shader work.
 */
function SoftFlicker({ children }) {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    // Two stacked sines for organic feel.
    const flicker = 0.92 + 0.05 * Math.sin(t * 0.6) + 0.03 * Math.sin(t * 1.7 + 1.3);
    ref.current.children.forEach((child) => {
      if (!child.material) return;
      if (child.userData.baseOpacity === undefined) {
        // Cache each layer's authored opacity once, so flicker stays a multiplier.
        child.userData.baseOpacity = child.material.opacity;
      }
      child.material.opacity = child.userData.baseOpacity * flicker;
    });
  });
  return <group ref={ref}>{children}</group>;
}

export default function ParticleField() {
  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        background:
          'radial-gradient(ellipse at 60% 20%, rgba(166,14,4,0.20) 0%, rgba(10,2,3,0.0) 55%)',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 1.6]}
      >
        <SoftFlicker>
          {/* Foreground motes — larger, brighter, the visible "dust in the beam" */}
          <DustLayer
            count={90}
            size={0.18}
            color={'#ff6e5e'}
            speedMin={0.004}
            speedMax={0.011}
            sway={0.5}
            swaySpeed={0.25}
            alpha={0.95}
          />
          {/* Background pinpricks — smaller, dimmer, distant depth detail */}
          <DustLayer
            count={130}
            size={0.07}
            color={'#ffaa9a'}
            speedMin={0.0018}
            speedMax={0.005}
            sway={0.25}
            swaySpeed={0.18}
            alpha={0.7}
          />
        </SoftFlicker>
      </Canvas>
    </div>
  );
}

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Torus, Icosahedron } from '@react-three/drei';
import { useEffect, useRef, useState, Suspense } from 'react';
import * as THREE from 'three';

/**
 * Direct port of the reference `SpiderScene` + scroll-driven camera dolly.
 *
 *   - core orb stays put at origin
 *   - rings fly outward (scale up, fade out) as you scroll into the hero
 *   - shards drift outward and tumble faster
 *   - camera dollies from z=6 → z=12 (pulls back) over the first 100% of the hero
 *   - the whole group rotates on scroll for a parallax tumble feel
 *
 * Scroll progress is read from `window.scrollY / window.innerHeight`, clamped 0..1.
 * No Stars (red theme stays).
 */

function SpiderEmblem({ progressRef }) {
  const group = useRef(null);
  const ringRefs = useRef([]);
  const shardRefs = useRef([]);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const p = progressRef.current; // 0..1

    // Mouse-tracked rotation, plus a scroll-driven tumble for extra depth
    group.current.rotation.y +=
      (mouse.current.x * 0.6 + p * 0.9 - group.current.rotation.y) * 0.05;
    group.current.rotation.x +=
      (-mouse.current.y * 0.4 + p * 0.4 - group.current.rotation.x) * 0.05;
    group.current.position.y = Math.sin(t * 0.8) * 0.15 - p * 0.2;

    // Rings fly outward + fade out
    ringRefs.current.forEach((r, i) => {
      if (!r) return;
      const s = 1 + p * (0.8 + i * 0.3);
      r.scale.set(s, s, s);
      const mat = r.material;
      if (mat) mat.opacity = Math.max(0, (0.5 - i * 0.12) * (1 - p * 0.9));
    });

    // Shards drift outward + spin faster
    shardRefs.current.forEach((s, i) => {
      if (!s) return;
      const a = (i / 6) * Math.PI * 2;
      const r = 3.2 + p * 4.5;
      s.position.x = Math.cos(a) * r;
      s.position.z = Math.sin(a) * r;
      s.position.y = Math.sin(a * 1.3) * (0.8 + p * 1.5);
      s.rotation.x += 0.01 + p * 0.04;
      s.rotation.y += 0.012 + p * 0.05;
    });
  });

  return (
    <group ref={group}>
      {/* Core orb */}
      <Sphere args={[1.2, 64, 64]}>
        <MeshDistortMaterial
          color="#ff003c"
          emissive="#ff003c"
          emissiveIntensity={0.6}
          distort={0.45}
          speed={2.2}
          roughness={0.15}
          metalness={0.85}
        />
      </Sphere>

      {/* Web rings */}
      {[1.8, 2.3, 2.8].map((r, i) => (
        <Torus
          key={i}
          ref={(el) => (ringRefs.current[i] = el)}
          args={[r, 0.012, 16, 100]}
          rotation={[Math.PI / 2 + i * 0.2, i * 0.3, 0]}
        >
          <meshBasicMaterial color="#ff003c" transparent opacity={0.5 - i * 0.12} />
        </Torus>
      ))}

      {/* Radial web struts */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <mesh key={`strut-${i}`} rotation={[Math.PI / 2, 0, angle]}>
            <boxGeometry args={[0.005, 2.8, 0.005]} />
            <meshBasicMaterial color="#ff003c" transparent opacity={0.4} />
          </mesh>
        );
      })}

      {/* Floating shards — refs allow scroll-driven outward drift */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        const r = 3.2;
        return (
          <Float key={`shard-${i}`} speed={1.5} rotationIntensity={2} floatIntensity={1.5}>
            <Icosahedron
              ref={(el) => (shardRefs.current[i] = el)}
              args={[0.18, 0]}
              position={[Math.cos(a) * r, Math.sin(a * 1.3) * 0.8, Math.sin(a) * r]}
            >
              <meshStandardMaterial
                color="#ff003c"
                emissive="#ff003c"
                emissiveIntensity={0.8}
                roughness={0.2}
                metalness={0.9}
              />
            </Icosahedron>
          </Float>
        );
      })}
    </group>
  );
}

/** Camera dolly driven by scroll progress. Lives inside the Canvas. */
function ScrollCamera({ progressRef }) {
  const { camera } = useThree();
  useFrame(() => {
    const p = progressRef.current;
    const targetZ = 6 + p * 6;       // 6 → 12 (pull back)
    const targetY = -p * 0.5;        // slight droop
    camera.position.z += (targetZ - camera.position.z) * 0.08;
    camera.position.y += (targetY - camera.position.y) * 0.08;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroBackground3D() {
  const [ready, setReady] = useState(false);
  const progressRef = useRef(0);

  useEffect(() => setReady(true), []);

  // Compute scroll progress 0..1 across the hero (one viewport of scroll)
  useEffect(() => {
    const onScroll = () => {
      progressRef.current = Math.max(
        0,
        Math.min(1, window.scrollY / window.innerHeight)
      );
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!ready) return null;

  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.3} />
          <pointLight position={[5, 5, 5]} intensity={2} color="#ff003c" />
          <pointLight position={[-5, -3, 2]} intensity={1.2} color="#ffffff" />
          <ScrollCamera progressRef={progressRef} />
          <SpiderEmblem progressRef={progressRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}

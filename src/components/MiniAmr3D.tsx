'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface MiniAmr3DProps {
  isWalking: boolean;
  isWaving: boolean;
  isTalking: boolean;
  direction: 1 | -1;
  faceForward: boolean;
  size?: number;
}

const HAIR_CLUSTERS: Array<[number, number, number, number]> = [
  [0, 0.34, -0.02, 0.25],
  [-0.17, 0.31, 0.03, 0.17],
  [0.17, 0.31, 0.03, 0.17],
  [-0.24, 0.22, -0.03, 0.15],
  [0.24, 0.22, -0.03, 0.15],
  [0, 0.36, 0.11, 0.19],
  [-0.12, 0.35, 0.14, 0.15],
  [0.12, 0.35, 0.14, 0.15],
  [0, 0.27, -0.2, 0.21],
  [-0.16, 0.24, -0.17, 0.16],
  [0.16, 0.24, -0.17, 0.16],
  [-0.22, 0.12, -0.13, 0.13],
  [0.22, 0.12, -0.13, 0.13],
  [0, 0.16, -0.24, 0.18],
];

function AmrCharacterRig({
  isWalking,
  isWaving,
  isTalking,
  direction,
  faceForward,
}: Omit<MiniAmr3DProps, 'size'>) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const leftPupilRef = useRef<THREE.Group>(null);
  const rightPupilRef = useRef<THREE.Group>(null);
  const leftBrowRef = useRef<THREE.Mesh>(null);
  const rightBrowRef = useRef<THREE.Mesh>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);

  const pointerRef = useRef({ x: 0, y: 0 });
  const walkPhaseRef = useRef(0);
  const blinkTimerRef = useRef(2.4);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.current.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Materials memoized so zero GC pressure per frame
  const mats = useMemo(
    () => ({
      skin: new THREE.MeshStandardMaterial({
        color: '#b9835e',
        roughness: 0.56,
        metalness: 0.04,
      }),
      hair: new THREE.MeshStandardMaterial({
        color: '#11131a',
        roughness: 0.9,
        metalness: 0.05,
      }),
      hoodie: new THREE.MeshStandardMaterial({
        color: '#0b142c',
        roughness: 0.72,
        metalness: 0.12,
      }),
      hoodieTrim: new THREE.MeshStandardMaterial({
        color: '#1e3fd8',
        roughness: 0.45,
        metalness: 0.25,
      }),
      pants: new THREE.MeshStandardMaterial({
        color: '#0f172a',
        roughness: 0.8,
      }),
      shoeSole: new THREE.MeshStandardMaterial({
        color: '#f6f8ff',
        roughness: 0.35,
      }),
      shoeAccent: new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#38bdf8',
        emissiveIntensity: 0.45,
        roughness: 0.35,
      }),
      sclera: new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        roughness: 0.22,
      }),
      iris: new THREE.MeshStandardMaterial({
        color: '#16110e',
        roughness: 0.15,
      }),
      mouth: new THREE.MeshStandardMaterial({
        color: '#5a2822',
        roughness: 0.6,
      }),
      glowStar: new THREE.MeshStandardMaterial({
        color: '#7dd3fc',
        emissive: '#38bdf8',
        emissiveIntensity: 1.8,
        roughness: 0.2,
      }),
    }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;

    // 1. Body orientation: face walking direction (subtle 3/4 turn) or face front when chatting/waving
    if (rootRef.current) {
      const targetYaw = faceForward ? 0 : direction === 1 ? 0.52 : -0.52;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetYaw,
        Math.min(1, dt * 8),
      );
    }

    // 2. Walk cycle & natural idle breathing
    if (isWalking) {
      walkPhaseRef.current += dt * 7.8;
    }
    const wp = walkPhaseRef.current;
    const stride = isWalking ? Math.sin(wp) : 0;
    const bob = isWalking ? Math.abs(Math.sin(wp)) * 0.08 : Math.sin(t * 2.3) * 0.025;

    if (rootRef.current) {
      rootRef.current.position.y = -0.18 + bob;
    }
    if (shadowRef.current) {
      const s = 1 - bob * 1.4;
      shadowRef.current.scale.set(s, s, 1);
    }

    // 3. Articulated legs
    if (leftLegRef.current && rightLegRef.current) {
      const targetL = isWalking ? stride * 0.62 : 0;
      const targetR = isWalking ? -stride * 0.62 : 0;
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
        leftLegRef.current.rotation.x,
        targetL,
        Math.min(1, dt * 12),
      );
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
        rightLegRef.current.rotation.x,
        targetR,
        Math.min(1, dt * 12),
      );
    }

    // 4. Articulated arms (swing on walk, wave on greeting/hover/idle)
    if (leftArmRef.current && rightArmRef.current) {
      const targetLArmX = isWalking ? -stride * 0.55 : Math.sin(t * 2) * 0.04;
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftArmRef.current.rotation.x,
        targetLArmX,
        Math.min(1, dt * 10),
      );

      if (isWaving) {
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          2.25 + Math.sin(t * 9.5) * 0.35,
          Math.min(1, dt * 12),
        );
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          0.25,
          Math.min(1, dt * 10),
        );
      } else {
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          -0.12,
          Math.min(1, dt * 10),
        );
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          isWalking ? stride * 0.55 : -Math.sin(t * 2) * 0.04,
          Math.min(1, dt * 10),
        );
      }
    }

    // 5. Head look-around & cursor tracking
    if (headRef.current) {
      const lookYaw = faceForward
        ? pointerRef.current.x * 0.36
        : Math.sin(t * 1.4) * 0.08;
      const lookPitch = faceForward
        ? -pointerRef.current.y * 0.2
        : isWalking
          ? Math.sin(wp * 2) * 0.04
          : Math.sin(t * 1.8) * 0.04;
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        lookYaw,
        Math.min(1, dt * 7),
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        lookPitch,
        Math.min(1, dt * 7),
      );
    }

    // 6. Eye pupil tracking + natural blinking
    blinkTimerRef.current -= dt;
    let blinkScale = 1;
    if (blinkTimerRef.current <= 0) {
      if (blinkTimerRef.current > -0.14) {
        blinkScale = 0.08;
      } else {
        blinkTimerRef.current = 2.6 + Math.random() * 2.4;
      }
    }
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(
        leftEyeRef.current.scale.y,
        blinkScale,
        Math.min(1, dt * 28),
      );
      rightEyeRef.current.scale.y = leftEyeRef.current.scale.y;
    }

    const px = THREE.MathUtils.clamp(pointerRef.current.x * 0.022, -0.025, 0.025);
    const py = THREE.MathUtils.clamp(pointerRef.current.y * 0.016, -0.018, 0.018);
    if (leftPupilRef.current && rightPupilRef.current) {
      leftPupilRef.current.position.x = px;
      leftPupilRef.current.position.y = py;
      rightPupilRef.current.position.x = px;
      rightPupilRef.current.position.y = py;
    }

    // 7. Expressive eyebrows & talking/smiling mouth
    if (leftBrowRef.current && rightBrowRef.current) {
      const browLift = isWaving || isTalking ? 0.02 + Math.sin(t * 7) * 0.008 : 0;
      leftBrowRef.current.position.y = 0.145 + browLift;
      rightBrowRef.current.position.y = 0.145 + browLift;
    }

    if (mouthRef.current) {
      const talkScale = isTalking
        ? 0.9 + Math.abs(Math.sin(t * 15)) * 1.45
        : isWaving
          ? 1.15
          : 0.72;
      mouthRef.current.scale.y = THREE.MathUtils.lerp(
        mouthRef.current.scale.y,
        talkScale,
        Math.min(1, dt * 16),
      );
      mouthRef.current.scale.x = isWaving && !isTalking ? 1.25 : 1;
    }
  });

  return (
    <group>
      {/* Ground shadow disc */}
      <mesh
        ref={shadowRef}
        position={[0, -0.96, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.48, 28]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.22} />
      </mesh>

      <group ref={rootRef} position={[0, -0.18, 0]}>
        {/* HEAD GROUP */}
        <group ref={headRef} position={[0, 0.42, 0]}>
          {/* Sculpted face/cranium */}
          <mesh material={mats.skin} scale={[0.92, 1.05, 0.94]}>
            <sphereGeometry args={[0.36, 32, 32]} />
          </mesh>

          {/* Subtle ears */}
          <mesh position={[-0.33, -0.01, -0.01]} material={mats.skin} scale={[0.6, 1, 0.7]}>
            <sphereGeometry args={[0.08, 16, 16]} />
          </mesh>
          <mesh position={[0.33, -0.01, -0.01]} material={mats.skin} scale={[0.6, 1, 0.7]}>
            <sphereGeometry args={[0.08, 16, 16]} />
          </mesh>

          {/* Curly dark hair crown */}
          {HAIR_CLUSTERS.map(([hx, hy, hz, hr], idx) => (
            <mesh key={idx} position={[hx, hy, hz]} material={mats.hair}>
              <sphereGeometry args={[hr, 16, 16]} />
            </mesh>
          ))}

          {/* Left Eye */}
          <group ref={leftEyeRef} position={[-0.115, 0.035, 0.305]}>
            <mesh material={mats.sclera} scale={[1, 0.9, 0.5]}>
              <sphereGeometry args={[0.068, 20, 20]} />
            </mesh>
            <group ref={leftPupilRef}>
              <mesh position={[0, 0, 0.025]} material={mats.iris} scale={[1, 1, 0.5]}>
                <sphereGeometry args={[0.036, 16, 16]} />
              </mesh>
              <mesh position={[0.012, 0.014, 0.04]}>
                <sphereGeometry args={[0.011, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          </group>

          {/* Right Eye */}
          <group ref={rightEyeRef} position={[0.115, 0.035, 0.305]}>
            <mesh material={mats.sclera} scale={[1, 0.9, 0.5]}>
              <sphereGeometry args={[0.068, 20, 20]} />
            </mesh>
            <group ref={rightPupilRef}>
              <mesh position={[0, 0, 0.025]} material={mats.iris} scale={[1, 1, 0.5]}>
                <sphereGeometry args={[0.036, 16, 16]} />
              </mesh>
              <mesh position={[0.012, 0.014, 0.04]}>
                <sphereGeometry args={[0.011, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          </group>

          {/* Eyebrows */}
          <mesh
            ref={leftBrowRef}
            position={[-0.115, 0.145, 0.315]}
            rotation={[0, 0, 0.08]}
            material={mats.hair}
          >
            <boxGeometry args={[0.11, 0.024, 0.025]} />
          </mesh>
          <mesh
            ref={rightBrowRef}
            position={[0.115, 0.145, 0.315]}
            rotation={[0, 0, -0.08]}
            material={mats.hair}
          >
            <boxGeometry args={[0.11, 0.024, 0.025]} />
          </mesh>

          {/* Sculpted Nose */}
          <mesh position={[0, -0.035, 0.345]} material={mats.skin} scale={[0.75, 1, 0.9]}>
            <sphereGeometry args={[0.046, 16, 16]} />
          </mesh>

          {/* Animated Mouth */}
          <mesh
            ref={mouthRef}
            position={[0, -0.145, 0.308]}
            material={mats.mouth}
            scale={[1, 0.72, 0.55]}
          >
            <capsuleGeometry args={[0.026, 0.075, 8, 16]} />
          </mesh>
        </group>

        {/* Neck */}
        <mesh position={[0, 0.09, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.09, 0.11, 0.14, 16]} />
        </mesh>

        {/* TORSO (Studio Hoodie) */}
        <group position={[0, -0.16, 0]}>
          <mesh material={mats.hoodie} scale={[1.05, 1, 0.8]}>
            <capsuleGeometry args={[0.23, 0.24, 12, 24]} />
          </mesh>
          {/* Hoodie Collar Ring */}
          <mesh
            position={[0, 0.21, 0.01]}
            rotation={[Math.PI / 2, 0, 0]}
            material={mats.hoodieTrim}
          >
            <torusGeometry args={[0.15, 0.045, 12, 24]} />
          </mesh>
          {/* Glowing ✦ Chest Badge */}
          <mesh position={[0, 0.05, 0.185]} rotation={[0, 0, Math.PI / 4]} material={mats.glowStar}>
            <octahedronGeometry args={[0.055, 0]} />
          </mesh>
        </group>

        {/* LEFT ARM (Shoulder Pivot) */}
        <group ref={leftArmRef} position={[-0.29, -0.03, 0]}>
          <mesh position={[-0.04, -0.15, 0]} rotation={[0, 0, -0.18]} material={mats.hoodie}>
            <capsuleGeometry args={[0.068, 0.2, 8, 16]} />
          </mesh>
          <mesh position={[-0.07, -0.29, 0.01]} material={mats.skin}>
            <sphereGeometry args={[0.062, 16, 16]} />
          </mesh>
        </group>

        {/* RIGHT ARM (Shoulder Pivot — Waves!) */}
        <group ref={rightArmRef} position={[0.29, -0.03, 0]}>
          <mesh position={[0.04, -0.15, 0]} rotation={[0, 0, 0.18]} material={mats.hoodie}>
            <capsuleGeometry args={[0.068, 0.2, 8, 16]} />
          </mesh>
          <mesh position={[0.07, -0.29, 0.01]} material={mats.skin}>
            <sphereGeometry args={[0.062, 16, 16]} />
          </mesh>
        </group>

        {/* LEFT LEG (Hip Pivot) */}
        <group ref={leftLegRef} position={[-0.12, -0.44, 0]}>
          <mesh position={[0, -0.14, 0]} material={mats.pants}>
            <capsuleGeometry args={[0.078, 0.18, 8, 16]} />
          </mesh>
          <mesh position={[0, -0.28, 0.04]} material={mats.shoeSole}>
            <boxGeometry args={[0.13, 0.075, 0.2]} />
          </mesh>
          <mesh position={[0, -0.255, 0.045]} material={mats.shoeAccent}>
            <boxGeometry args={[0.136, 0.025, 0.205]} />
          </mesh>
        </group>

        {/* RIGHT LEG (Hip Pivot) */}
        <group ref={rightLegRef} position={[0.12, -0.44, 0]}>
          <mesh position={[0, -0.14, 0]} material={mats.pants}>
            <capsuleGeometry args={[0.078, 0.18, 8, 16]} />
          </mesh>
          <mesh position={[0, -0.28, 0.04]} material={mats.shoeSole}>
            <boxGeometry args={[0.13, 0.075, 0.2]} />
          </mesh>
          <mesh position={[0, -0.255, 0.045]} material={mats.shoeAccent}>
            <boxGeometry args={[0.136, 0.025, 0.205]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function MiniAmr3D({
  isWalking,
  isWaving,
  isTalking,
  direction,
  faceForward,
  size = 112,
}: MiniAmr3DProps) {
  return (
    <div style={{ width: size, height: size }} className="relative">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.05, 2.35], fov: 36 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[2.2, 3.2, 2.8]} intensity={1.75} color="#fff7ed" />
        <pointLight position={[-2.2, 1.4, 1.6]} intensity={2.2} color="#1e3fd8" />
        <pointLight position={[2.0, 1.6, -1.5]} intensity={3.2} color="#38bdf8" />
        <AmrCharacterRig
          isWalking={isWalking}
          isWaving={isWaving}
          isTalking={isTalking}
          direction={direction}
          faceForward={faceForward}
        />
      </Canvas>
    </div>
  );
}

export default MiniAmr3D;

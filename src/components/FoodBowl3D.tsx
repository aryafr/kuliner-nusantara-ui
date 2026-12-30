import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls, useTexture } from '@react-three/drei';

export interface FoodBowl3DProps {
  imageUrl: string;
  dishName: string;
}

/**
 * Sculpted 3D dark stoneware bowl with photorealistic studio dish top plane
 * and floating 3D herb leaf garnishes rendered over a transparent alpha canvas.
 */
function SculptedBowlScene({ imageUrl }: { imageUrl: string }) {
  const bowlGroupRef = useRef<THREE.Group>(null);
  const [dishTex, spinachTex, basilTex] = useTexture([
    imageUrl,
    './assets/leaf-spinach.png',
    './assets/leaf-basil.png',
  ]);

  // Sculpted stoneware ceramic profile via LatheGeometry
  const bowlGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.44),
      new THREE.Vector2(0.88, -0.44),
      new THREE.Vector2(1.18, -0.34),
      new THREE.Vector2(1.42, -0.05),
      new THREE.Vector2(1.5, 0.2),
      new THREE.Vector2(1.42, 0.22),
      new THREE.Vector2(1.32, 0.04),
      new THREE.Vector2(0.92, -0.26),
      new THREE.Vector2(0.0, -0.28),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  useFrame((state, delta) => {
    if (!bowlGroupRef.current) return;
    // Gentle ambient organic breathing tilt without calling setState
    const t = state.clock.elapsedTime;
    bowlGroupRef.current.rotation.z = Math.sin(t * 0.7) * 0.03;
    bowlGroupRef.current.rotation.y += delta * 0.14;
  });

  return (
    <>
      <ambientLight intensity={1.15} />
      <directionalLight
        position={[3.5, 6, 4]}
        intensity={1.9}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-4, 3, -3]} intensity={0.75} color="#F5D8C8" />

      <group ref={bowlGroupRef} rotation={[0.42, 0, 0]} position={[0, 0.08, 0]}>
        {/* Sculpted outer ceramic stoneware bowl */}
        <mesh geometry={bowlGeometry} castShadow receiveShadow>
          <meshStandardMaterial
            color="#202936"
            roughness={0.48}
            metalness={0.18}
          />
        </mesh>

        {/* Subtle warm ceramic rim highlight */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.21, 0]}>
          <ringGeometry args={[1.41, 1.5, 64]} />
          <meshStandardMaterial color="#3B4759" roughness={0.35} metalness={0.25} />
        </mesh>

        {/* High-res studio top-down food cutout floating slightly recessed inside the 3D bowl */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.23, 0]}>
          <planeGeometry args={[3.35, 3.35]} />
          <meshStandardMaterial
            map={dishTex}
            transparent
            alphaTest={0.08}
            roughness={0.55}
            metalness={0.04}
          />
        </mesh>

        {/* Floating 3D Baby Spinach Leaf */}
        <Float speed={2.2} rotationIntensity={0.35} floatIntensity={0.35}>
          <mesh position={[-1.68, 0.34, 0.88]} rotation={[-1.15, 0.2, 2.3]}>
            <planeGeometry args={[0.78, 0.78]} />
            <meshStandardMaterial
              map={spinachTex}
              transparent
              alphaTest={0.12}
              side={THREE.DoubleSide}
              roughness={0.5}
            />
          </mesh>
        </Float>

        {/* Floating 3D Sweet Basil Leaf */}
        <Float speed={2.6} rotationIntensity={0.4} floatIntensity={0.35}>
          <mesh position={[1.65, 0.44, 0.62]} rotation={[-1.05, -0.3, 0.8]}>
            <planeGeometry args={[0.68, 0.68]} />
            <meshStandardMaterial
              map={basilTex}
              transparent
              alphaTest={0.12}
              side={THREE.DoubleSide}
              roughness={0.48}
            />
          </mesh>
        </Float>
      </group>

      <ContactShadows
        position={[0, -0.82, 0]}
        opacity={0.42}
        scale={6.5}
        blur={2.4}
        far={2.5}
      />

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI / 2.02}
      />
    </>
  );
}

export function FoodBowl3D({ imageUrl, dishName }: FoodBowl3DProps) {
  return (
    <div
      aria-label={`Tampilan 3D interaktif ${dishName}`}
      className="relative h-full w-full cursor-grab active:cursor-grabbing"
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [0, 4.25, 3.3], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <SculptedBowlScene imageUrl={imageUrl} />
        </Suspense>
      </Canvas>
      <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-white/65 bg-white/55 px-2.5 py-0.5 text-[9.5px] font-semibold text-[#2C2A28] backdrop-blur-md">
        Geser untuk putar 3D
      </span>
    </div>
  );
}

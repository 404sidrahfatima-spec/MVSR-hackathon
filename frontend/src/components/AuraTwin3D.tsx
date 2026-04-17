import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Float, MeshDistortMaterial } from '@react-three/drei';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';

// A simple abstract humanoid to represent the twin
function AbstractHumanoid({ organStress }: { organStress?: any }) {
  const heartRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Group>(null);
  
  // Calculate material colors based on stress
  const getStressColor = (stress: number = 0) => {
    // 0 = healthy (green), 100 = critical (red)
    const healthy = new THREE.Color('#10b981'); // emerald
    const warning = new THREE.Color('#f59e0b'); // amber
    const critical = new THREE.Color('#ef4444'); // red
    
    if (stress < 40) return healthy.clone().lerp(warning, stress / 40);
    return warning.clone().lerp(critical, (stress - 40) / 60);
  };

  const heartColor = useMemo(() => getStressColor(organStress?.heart), [organStress?.heart]);
  const liverColor = useMemo(() => getStressColor(organStress?.liver), [organStress?.liver]);
  const brainColor = useMemo(() => getStressColor(organStress?.brain), [organStress?.brain]);

  useFrame((state) => {
    if (heartRef.current) {
        // Pulping animation speed based on stress
        const beatSpeed = 2 + (organStress?.heart || 0) / 10;
        const scale = 1 + Math.sin(state.clock.elapsedTime * beatSpeed) * 0.1;
        heartRef.current.scale.set(scale, scale, scale);
    }
    if (bodyRef.current) {
        bodyRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.5;
    }
  });

  return (
    <group ref={bodyRef}>
      {/* Head / Brain Indicator */}
      <mesh position={[0, 2.5, 0]}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color={brainColor} transparent opacity={0.8} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 1, 0]}>
        <capsuleGeometry args={[0.7, 1.5, 32]} />
        <meshStandardMaterial color="#27272a" transparent opacity={0.6} roughness={0.1} metalness={0.8} />
      </mesh>

      {/* Heart */}
      <mesh ref={heartRef} position={[-0.3, 1.2, 0.4]}>
        <sphereGeometry args={[0.2, 32, 32]} />
        <MeshDistortMaterial color={heartColor} distort={0.3} speed={2} />
      </mesh>
      
      {/* Liver */}
      <mesh position={[0.3, 0.5, 0.3]}>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial color={liverColor} roughness={0.4} />
      </mesh>
      
      {/* Base / Pedestal */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 0.1, 64]} />
        <meshStandardMaterial color="#18181b" roughness={0.8} />
      </mesh>
    </group>
  );
}

export default function AuraTwin3D({ organStress }: { organStress?: any }) {
  return (
    <div className="w-full h-full absolute inset-0">
      <Canvas camera={{ position: [0, 2, 6], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
          <AbstractHumanoid organStress={organStress} />
        </Float>
        
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2 + 0.2} minPolarAngle={Math.PI / 4} />
      </Canvas>
    </div>
  );
}

import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber/native';
import { Mesh } from 'three';

function Box() {
  const meshRef = useRef<Mesh>(null!);

  // This hook runs on every frame, animating the box
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.2;
      meshRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} scale={1.5}>
      <boxGeometry />
      <meshStandardMaterial color="royalblue" emissive="blue" emissiveIntensity={0.1} />
    </mesh>
  );
}

export default function AnimatedBox() {
  return (
    <Canvas>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} />
      <Box />
    </Canvas>
  );
}

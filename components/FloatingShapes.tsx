import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber/native';
import { Icosahedron } from '@react-three/drei/native';
import { Mesh } from 'three';
import { useTheme } from '@/hooks/useTheme';

function Shape({ position, color }) {
  const meshRef = useRef<Mesh>(null!);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.1;
      meshRef.current.rotation.y += delta * 0.1;
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime + position[1]) * 0.002;
    }
  });

  return (
    <Icosahedron ref={meshRef} args={[1, 0]} position={position}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} roughness={0.5} />
    </Icosahedron>
  );
}

export default function FloatingShapes() {
  const { colors } = useTheme();

  // Create a variety of shapes with different positions and colors
  const shapes = [
    { position: [-2, 1, -5], color: colors.tint },
    { position: [2, -1, -5], color: 'hotpink' },
    { position: [0, 2, -4], color: 'purple' },
    { position: [-3, -2, -6], color: 'orange' },
    { position: [3, 2, -6], color: 'teal' },
  ];

  return (
    <Canvas style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} />
      {shapes.map((shape, i) => (
        <Shape key={i} {...shape} />
      ))}
    </Canvas>
  );
}

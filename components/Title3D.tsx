import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber/native';
import { Text3D, Center } from '@react-three/drei/native';
import { Mesh } from 'three';

const FONT_URL = '../../assets/fonts/helvetiker_regular.typeface.json';

function TextContent() {
  const meshRef = useRef<Mesh>(null!);

  useFrame((state) => {
    if (meshRef.current) {
      // Gently bob the text up and down
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <Center>
      <Text3D
        ref={meshRef}
        font={FONT_URL}
        size={0.8}
        height={0.2}
        curveSegments={12}
      >
        FileGenie
        <meshStandardMaterial color="gold" emissive="orange" emissiveIntensity={0.5} />
      </Text3D>
    </Center>
  );
}

export default function Title3D() {
  return (
    <Canvas style={{ height: 150 }}>
      <ambientLight intensity={0.8} />
      <pointLight position={[10, 10, 10]} />
      <TextContent />
    </Canvas>
  );
}

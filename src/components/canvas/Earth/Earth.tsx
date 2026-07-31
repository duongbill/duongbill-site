"use client";
import CanvasLoader from "@/components/Loader";
import { OrbitControls, Preload, Text, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import type * as THREE from "three";

const Earth = () => {
	const earth = useGLTF("/planet/scene.gltf");

	return (
		<primitive object={earth.scene} scale={2.5} position-y={0} rotation-y={0} />
	);
};

const CurvedWord = ({ baseAngle, radius }: { baseAngle: number; radius: number }) => {
	const word = "DuongBill";
	const charAngleStep = 0.09; // Angular spacing between characters to create arc curve
	const groupRef = useRef<THREE.Group>(null);

	useFrame((state) => {
		if (groupRef.current) {
			const t = state.clock.elapsedTime;
			groupRef.current.position.y = Math.sin(t * 0.8 + baseAngle) * 0.08;
		}
	});

	return (
		<group ref={groupRef}>
			{word.split("").map((char, charIdx) => {
				// Offset angle for each character centered around 0
				const charOffset = (charIdx - (word.length - 1) / 2) * charAngleStep;
				const angle = baseAngle + charOffset;
				const x = Math.cos(angle) * radius;
				const z = Math.sin(angle) * radius;

				return (
					<group
						key={charIdx}
						position={[x, 0, z]}
						rotation={[0, -angle - Math.PI / 2, 0]}
					>
						<Text
							fontSize={0.24}
							letterSpacing={0.05}
							color="#c7d2fe"
							anchorX="center"
							anchorY="middle"
							fillOpacity={0.9}
						>
							{char}
						</Text>
					</group>
				);
			})}
		</group>
	);
};

const OrbitingText = () => {
	const ringRef = useRef<THREE.Group>(null);

	useFrame((_, delta) => {
		if (ringRef.current) {
			ringRef.current.rotation.y += delta * 0.15;
		}
	});

	const repeats = 5;
	const radius = 2.65; // Curved radius tightly hugging the sphere

	const baseAngles = useMemo(() => {
		return Array.from({ length: repeats }).map((_, i) => (i / repeats) * Math.PI * 2);
	}, []);

	return (
		<group ref={ringRef} rotation={[0.3, 0, 0.15]}>
			{baseAngles.map((angle, i) => (
				<CurvedWord key={i} baseAngle={angle} radius={radius} />
			))}
		</group>
	);
};

const EarthCanvas = () => {
	return (
		<Canvas
			shadows
			frameloop="always"
			dpr={[1, 2]}
			gl={{ preserveDrawingBuffer: true }}
			camera={{
				fov: 45,
				near: 0.1,
				far: 200,
				position: [-4, 3, 6],
			}}
			style={{ pointerEvents: 'none' }}
		>
			<Suspense fallback={<CanvasLoader />}>
				<ambientLight intensity={0.4} />
				<directionalLight position={[5, 3, 5]} intensity={1} />
				<OrbitControls
					autoRotate
					enableZoom={false}
					maxPolarAngle={Math.PI / 2}
					minPolarAngle={Math.PI / 2}
				/>
				<OrbitingText />
				<Earth />
				<Preload all />
			</Suspense>
		</Canvas>
	);
};

export default EarthCanvas;

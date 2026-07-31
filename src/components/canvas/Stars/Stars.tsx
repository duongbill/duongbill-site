"use client";
import { PointMaterial, Points, Preload } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import * as random from "maath/random";
import { Suspense, useRef, useState, useEffect } from "react";
import type { Points as PointProps } from "three";

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
const Stars = (props: any) => {
	const ref = useRef<PointProps>(null);
	const [sphere] = useState(() =>
		random.inSphere(new Float32Array(1500), { radius: 1.2 }) as Float32Array
	);

	useFrame((state, delta) => {
		if (ref.current) {
			ref.current.rotation.x -= delta / 10;
			ref.current.rotation.y -= delta / 15;
		}
	});

	return (
		<group rotation={[0, 0, Math.PI / 4]}>
			<Points ref={ref} positions={sphere} stride={3} frustumCulled {...props}>
				<PointMaterial
					transparent
					color="#f272c8"
					size={0.003}
					sizeAttenuation={true}
					depthWrite={false}
				/>
			</Points>
		</group>
	);
};

const StarsCanvas = () => {
	return (
		<div
			style={{
				width: '100%',
				height: '100vh',
				position: 'fixed',
				inset: 0,
				zIndex: -1,
				pointerEvents: 'none',
			}}
		>
			<Canvas
				camera={{ position: [0, 0, 1] }}
				// Disable R3F's own event system entirely — it is not needed
				// for a purely decorative background canvas and its internal
				// raycaster listeners can interfere with mobile scroll
				events={() => ({ connect: () => {}, disconnect: () => {} })}
			>
				<Suspense fallback={null}>
					<Stars />
				</Suspense>
				<Preload all />
			</Canvas>
		</div>
	);
};

export default StarsCanvas;


"use client";

import { PointMaterial, Points } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import * as random from "maath/random";
import { Suspense, useRef, useState } from "react";
import type { Points as PointProps } from "three";

const Stars = () => {
	const ref = useRef<PointProps>(null);
	// 800 points (2400 floats) — crisp depth with minimal GPU overhead
	const [sphere] = useState(
		() => random.inSphere(new Float32Array(2400), { radius: 1.35 }) as Float32Array
	);

	useFrame((_, delta) => {
		if (ref.current) {
			const clamped = Math.min(delta, 0.05);
			ref.current.rotation.x -= clamped / 18;
			ref.current.rotation.y -= clamped / 24;
		}
	});

	return (
		<group rotation={[0, 0, Math.PI / 4]}>
			<Points ref={ref} positions={sphere} stride={3} frustumCulled>
				<PointMaterial
					transparent
					color="#cbd5e1"
					size={0.0026}
					sizeAttenuation
					depthWrite={false}
					opacity={0.7}
				/>
			</Points>
		</group>
	);
};

const StarsCanvas = () => {
	return (
		<div
			aria-hidden="true"
			style={{
				width: "100%",
				height: "100vh",
				position: "fixed",
				inset: 0,
				zIndex: 0,
				pointerEvents: "none",
			}}
		>
			<Canvas
				dpr={[1, 1.5]}
				camera={{ position: [0, 0, 1] }}
				gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
				events={() => ({ connect: () => {}, disconnect: () => {} })}
			>
				<Suspense fallback={null}>
					<Stars />
				</Suspense>
			</Canvas>
		</div>
	);
};

export default StarsCanvas;

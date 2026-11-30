"use client";

import CanvasLoader from "@/components/Loader";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";

const Earth = () => {
	const earth = useGLTF("/planet/scene.gltf");
	return <primitive object={earth.scene} scale={2.35} position-y={0} rotation-y={0} />;
};

const EarthCanvas = () => {
	const containerRef = useRef<HTMLDivElement>(null);
	const [isVisible, setIsVisible] = useState(false);

	// Only render WebGL when Contact section is near/in viewport (0% GPU cost while scrolling top sections)
	useEffect(() => {
		const el = containerRef.current;
		if (!el) return;
		const observer = new IntersectionObserver(
			([entry]) => setIsVisible(entry.isIntersecting),
			{ rootMargin: "200px 0px" }
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	return (
		<div ref={containerRef} className="w-full h-full min-h-[340px]">
			{isVisible && (
				<Canvas
					frameloop="always"
					dpr={[1, 1.5]}
					gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
					camera={{
						fov: 45,
						near: 0.1,
						far: 200,
						position: [-4, 2.5, 6],
					}}
				>
					<Suspense fallback={<CanvasLoader />}>
						<ambientLight intensity={0.55} />
						<directionalLight position={[5, 3, 5]} intensity={1.1} />
						<OrbitControls
							autoRotate
							autoRotateSpeed={0.9}
							enableZoom={false}
							enablePan={false}
							maxPolarAngle={Math.PI / 2}
							minPolarAngle={Math.PI / 2}
						/>
						<Earth />
					</Suspense>
				</Canvas>
			)}
		</div>
	);
};

export default EarthCanvas;

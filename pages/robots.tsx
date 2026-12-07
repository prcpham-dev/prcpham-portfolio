'use client';

import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Center } from '@react-three/drei';
import * as THREE from 'three';

const AETHER_PATH = '/3D/aether.glb';
const AMONG_US_PATH = '/3D/among_us.glb';

const MOVE_SPEED = 24;
const LOOK_SENSITIVITY = 0.0022;

const AetherModel = () => {
    const { scene } = useGLTF(AETHER_PATH, true, true);
    return (
        <Center>
            <primitive object={scene} scale={1} />
        </Center>
    );
};

const AmongUsModel = () => {
    const { scene } = useGLTF(AMONG_US_PATH);
    return <primitive object={scene.clone()} scale={0.8} position={[-12, -16.7, 12]} />;
};

const Controls = () => {
    const { camera, gl } = useThree();
    const keys = useRef<Record<string, boolean>>({});
    const look = useRef({ yaw: 0, pitch: 0 });
    const forward = useRef(new THREE.Vector3());
    const right = useRef(new THREE.Vector3());
    const move = useRef(new THREE.Vector3());

    useEffect(() => {
        camera.rotation.set(0, 0, 0, 'YXZ');
        look.current.yaw = 0;
        look.current.pitch = 0;

        const dom = gl.domElement;

        const onClick = () => {
            if (document.pointerLockElement !== dom) {
                dom.requestPointerLock?.();
            }
        };

        const onMouseMove = (e: MouseEvent) => {
            if (document.pointerLockElement !== dom) return;

            look.current.yaw -= e.movementX * LOOK_SENSITIVITY;
            look.current.pitch = Math.max(
                -Math.PI / 2 + 0.05,
                Math.min(Math.PI / 2 - 0.05, look.current.pitch - e.movementY * LOOK_SENSITIVITY)
            );

            camera.rotation.set(look.current.pitch, look.current.yaw, 0, 'YXZ');
        };

        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            camera.getWorldDirection(forward.current);
            camera.position.addScaledVector(forward.current, -e.deltaY * 0.03);
        };

        const onKeyDown = (e: KeyboardEvent) => {
            keys.current[e.code] = true;
        };

        const onKeyUp = (e: KeyboardEvent) => {
            keys.current[e.code] = false;
        };

        dom.addEventListener('click', onClick);
        window.addEventListener('mousemove', onMouseMove);
        dom.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);

        return () => {
            dom.removeEventListener('click', onClick);
            window.removeEventListener('mousemove', onMouseMove);
            dom.removeEventListener('wheel', onWheel);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            if (document.pointerLockElement === dom) {
                document.exitPointerLock?.();
            }
        };
    }, [camera, gl]);

    useFrame((_state, delta) => {
        const dt = Math.min(delta, 0.05);
        const speed = MOVE_SPEED * dt;
        move.current.set(0, 0, 0);

        camera.getWorldDirection(forward.current);
        right.current.crossVectors(forward.current, camera.up).normalize();

        if (keys.current['KeyW'] || keys.current['ArrowUp']) move.current.add(forward.current);
        if (keys.current['KeyS'] || keys.current['ArrowDown']) move.current.sub(forward.current);
        if (keys.current['KeyD'] || keys.current['ArrowRight']) move.current.add(right.current);
        if (keys.current['KeyA'] || keys.current['ArrowLeft']) move.current.sub(right.current);
        if (keys.current['Space']) move.current.y += 1;
        if (keys.current['ShiftLeft'] || keys.current['ShiftRight']) move.current.y -= 1;

        if (move.current.lengthSq() > 0) {
            move.current.normalize().multiplyScalar(speed);
            camera.position.add(move.current);
        }
    });

    return null;
};

useGLTF.preload(AETHER_PATH, true, true);
useGLTF.preload(AMONG_US_PATH);

export default function ExplorePage() {
    return (
        <main style={{ width: '100vw', height: '100vh', background: '#111' }}>
            <Canvas
                dpr={[1, 1.25]}
                camera={{ position: [0, 2, 10], fov: 50, near: 0.2, far: 350 }}
                gl={{
                    antialias: false,
                    powerPreference: 'high-performance',
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.2,
                    outputColorSpace: THREE.SRGBColorSpace,
                }}
            >
                <Suspense fallback={null}>
                    <ambientLight intensity={1.8} />
                    <hemisphereLight args={['#b8d8ff', '#222233', 0.8]} />
                    <directionalLight position={[10, 20, 10]} intensity={1.1} />

                    <AetherModel />
                    <AmongUsModel />
                </Suspense>

                <Controls />
            </Canvas>
        </main>
    );
}

"use client";

import { useI18n } from "@/lib/i18n/use-i18n";
import { Canvas, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { threeHotspots, unitPlan304, type RoomId } from "./property";

type Point = [number, number, number];

const view = {
  overview: { camera: [13, 12, 16], target: [4.5, 0, 3.65] },
  living: { camera: [12, 8.6, 11], target: [6.1, 0, 3.1] },
  bedroom: { camera: [7.6, 7.3, 8], target: [1.85, 0, 2] },
  balcony: { camera: [10.6, 6.1, 12.8], target: [6.3, 0, 6.75] },
  entry: { camera: [7.8, 7.4, 10.1], target: [3.05, 0, 4.85] },
  bath: { camera: [7, 7.1, 9.8], target: [1.45, 0, 4.85] },
  "bedroom-2": { camera: [13, 12, 16], target: [4.5, 0, 3.65] },
} satisfies Record<RoomId | "overview", { camera: Point; target: Point }>;

const floorColors: Record<RoomId, string> = {
  living: "#cdb291",
  bedroom: "#bca381",
  balcony: "#88929f",
  entry: "#b0a091",
  bath: "#97a8ac",
  "bedroom-2": "#bca381",
};

function Navigation({ room, onLost }: { room?: RoomId; onLost: () => void }) {
  const { camera, gl, invalidate } = useThree();
  const controls = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const orbit = new OrbitControls(camera, gl.domElement);
    controls.current = orbit;
    orbit.enablePan = false;
    orbit.minDistance = 5;
    orbit.maxDistance = 24;
    orbit.maxPolarAngle = Math.PI / 2.45;
    const renderFrame = () => invalidate();
    orbit.addEventListener("change", renderFrame);
    const lost = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", lost);
      orbit.removeEventListener("change", renderFrame);
      orbit.dispose();
      controls.current = null;
    };
  }, [camera, gl, invalidate, onLost]);

  useEffect(() => {
    const preset = view[room ?? "overview"];
    camera.position.set(...preset.camera);
    controls.current?.target.set(...preset.target);
    controls.current?.update();
    invalidate();
  }, [camera, invalidate, onLost, room]);

  return null;
}

function Block({ at, size, color }: { at: Point; size: Point; color: string }) {
  return (
    <mesh position={at}><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={.89} /></mesh>
  );
}

function Plant({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, .18, 0]}><cylinderGeometry args={[.21, .16, .36, 12]} /><meshStandardMaterial color="#b77964" /></mesh>
      <mesh position={[0, .51, 0]} scale={[1, 1.36, 1]}><sphereGeometry args={[.27, 10, 8]} /><meshStandardMaterial color="#526d57" flatShading /></mesh>
      <mesh position={[.14, .44, .1]}><sphereGeometry args={[.18, 9, 7]} /><meshStandardMaterial color="#6d8d64" flatShading /></mesh>
    </group>
  );
}

function Apartment({ room }: { room?: RoomId }) {
  return (
    <>
      <ambientLight intensity={1.6} />
      <directionalLight position={[4, 9, 3]} color="#fff4e7" intensity={2} />
      <directionalLight position={[-6, 5, 1]} color="#9b94e8" intensity={.6} />
      <Block at={[4.5, -.43, 3.25]} size={[9.45, .44, 6.95]} color="#3b3151" />
      <Block at={[6.33, -.43, 7.2]} size={[5.8, .44, 1.95]} color="#3b3151" />
      {unitPlan304.map((space) => (
        <Block key={space.id} at={[space.x + space.width / 2, -.113, space.z + space.depth / 2]}
          size={[space.width - .028, .22, space.depth - .028]} color={space.id === room ? "#c9a7f5" : floorColors[space.id]} />
      ))}
      <Block at={[4.5, .76, .07]} size={[9, 1.55, .14]} color="#e1d7d4" />
      <Block at={[.07, .68, 3.25]} size={[.14, 1.36, 6.5]} color="#d5cdcf" />
      <Block at={[8.93, .26, 3.25]} size={[.14, .53, 6.5]} color="#ddd4d3" />
      <Block at={[1.18, .43, 3.8]} size={[2.36, .86, .12]} color="#dfd5d3" />
      <Block at={[3.65, .49, 1.43]} size={[.12, .98, 2.86]} color="#dfd5d3" />
      <Block at={[2.45, .42, 4.42]} size={[.12, .84, 1.22]} color="#ccc1c6" />
      <Block at={[1.25, .18, 6.43]} size={[2.5, .37, .14]} color="#ded6d6" />
      <Block at={[6.35, .43, 7.91]} size={[5.3, .075, .12]} color="#5e576e" />
      <Block at={[8.93, .43, 7.2]} size={[.12, .075, 1.54]} color="#5e576e" />
      {[3.74, 5.02, 6.33, 7.63, 8.93].map((x) => <Block key={x} at={[x, .21, 7.91]} size={[.056, .44, .056]} color="#5e576e" />)}
      {/* Bedroom */}
      <Block at={[1.75, .24, 1.44]} size={[1.88, .47, 2.22]} color="#836b66" />
      <Block at={[1.75, .52, 1.44]} size={[1.8, .22, 2.15]} color="#f0e2d9" />
      <Block at={[1.75, .65, 1.85]} size={[1.8, .06, 1.25]} color="#a488c9" />
      {[1.28, 2.22].map((x) => <Block key={x} at={[x, .68, .69]} size={[.66, .16, .38]} color="#fcf2e7" />)}
      <Block at={[3.23, .62, 1.19]} size={[.54, 1.24, 1.8]} color="#806f83" />
      <Block at={[.39, .23, .71]} size={[.45, .45, .6]} color="#9f7d70" />
      {/* Bathroom and entry */}
      <Block at={[.51, .21, 5.15]} size={[.68, .42, 1.95]} color="#d5e0e0" />
      <Block at={[1.9, .34, 4.37]} size={[.53, .68, .74]} color="#bce0dd" />
      <Block at={[2.78, .23, 6.15]} size={[.55, .46, .52]} color="#9f7d70" />
      {/* Kitchen, dining, and lounge */}
      <Block at={[6.56, .42, .53]} size={[3.96, .84, .74]} color="#776381" />
      <Block at={[6.56, .87, .53]} size={[4, .11, .77]} color="#e0d4c6" />
      <Block at={[5.17, .932, .53]} size={[.65, .025, .48]} color="#473f51" />
      <Block at={[7.92, .932, .53]} size={[.68, .025, .45]} color="#98909b" />
      <Block at={[6.82, .31, 2.19]} size={[.15, .62, .15]} color="#75584c" />
      <Block at={[6.82, .66, 2.19]} size={[1.53, .14, .83]} color="#ad8066" />
      <Block at={[6.82, .26, 1.44]} size={[.62, .51, .46]} color="#9b777f" />
      <Block at={[6.82, .26, 2.91]} size={[.62, .51, .46]} color="#9b777f" />
      <Block at={[6.53, .014, 4.96]} size={[3.08, .02, 2.24]} color="#a795b4" />
      <Block at={[6.72, .29, 5.8]} size={[2.64, .58, .92]} color="#736293" />
      <Block at={[6.72, .57, 6.17]} size={[2.66, .62, .18]} color="#665981" />
      {[5.47, 7.97].map((x) => <Block key={x} at={[x, .45, 5.8]} size={[.18, .45, .86]} color="#665981" />)}
      <Block at={[6.57, .21, 4.57]} size={[1.13, .42, .54]} color="#ba9782" />
      <Plant x={8.45} z={3.86} />
      {/* Balcony */}
      <Plant x={8.43} z={7.38} />
      <Block at={[5.03, .22, 7.39]} size={[1.15, .44, .57]} color="#d2baa0" />
      <Block at={[5.03, .47, 7.62]} size={[1.15, .36, .1]} color="#bca285" />
      {unitPlan304.filter((space) => threeHotspots.includes(space.id)).map((space) => (
        <mesh key={space.id} position={[space.x + space.width * .53, .048, space.z + space.depth * .52]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[.15, .21, 24]} />
          <meshBasicMaterial color={room === space.id ? "#482675" : "#fcf2ff"} />
        </mesh>
      ))}
    </>
  );
}

export default function PropertyScene({ room }: { room?: RoomId }) {
  const { t } = useI18n();
  const [unavailable, setUnavailable] = useState(false);
  const lost = useCallback(() => setUnavailable(true), []);
  const fallback = <div className="scene-message" role="status">{t.unavailable}</div>;
  if (unavailable) return fallback;

  return (
    <div className="scene-frame">
      <Canvas role="img" aria-label={t.sceneLabel} frameloop="demand"
        fallback={fallback} dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: "low-power" }}
        camera={{ fov: 40, near: .1, far: 70, position: view.overview.camera }}>
        <color attach="background" args={["#181324"]} />
        <Navigation room={room} onLost={lost} />
        <Apartment room={room} />
      </Canvas>
      <p className="scene-instructions">{t.sceneHelp}</p>
    </div>
  );
}

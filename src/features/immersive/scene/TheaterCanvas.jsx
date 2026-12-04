import React, { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { getScenePalette } from "@/features/immersive/lib/sceneColors.js";
import {
  computeSeatPositions,
  computeAisleCenters,
  computeViewpoint,
} from "@/features/immersive/lib/seatMath.js";
import { TheaterArchitecture } from "./TheaterArchitecture.jsx";
import { CinemaScreen } from "./CinemaScreen.jsx";
import { InstancedSeats } from "./InstancedSeats.jsx";
import { CameraRig } from "./CameraRig.jsx";

/**
 * Lazy-loaded Three.js Canvas mounting the 3D Regular cinema hall.
 */
export default function TheaterCanvas({
  hallConfig,
  seatStatuses,
  selectedSeatIds,
  hoveredSeatId,
  resetSignal,
  onHoverSeat,
  onToggleSeat,
  onFovChange,
  onContextLost,
}) {
  const palette = useMemo(() => getScenePalette(), []);

  const seatPositions = useMemo(
    () => computeSeatPositions(hallConfig),
    [hallConfig]
  );
  const aisleCenters = useMemo(
    () => computeAisleCenters(hallConfig),
    [hallConfig]
  );

  const viewpoint = useMemo(
    () => computeViewpoint(seatPositions, selectedSeatIds, hallConfig),
    [seatPositions, selectedSeatIds, hallConfig]
  );

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{
        fov: 55,
        near: 0.1,
        far: 55,
        position: viewpoint.position,
      }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onContextLost?.();
          },
          { once: true }
        );
      }}
      className="w-full h-full touch-none select-none cursor-grab active:cursor-grabbing"
    >
      <color attach="background" args={[palette.canvas]} />
      <fog attach="fog" args={[palette.canvas, 13, 30]} />

      {/* Subtle house ambient + soft overhead fill */}
      <ambientLight intensity={0.42} color={palette.fgMuted} />
      <directionalLight
        position={[0, 6.8, 3.5]}
        intensity={0.45}
        color={palette.fgMuted}
      />

      <TheaterArchitecture
        hallConfig={hallConfig}
        aisleCenters={aisleCenters}
        palette={palette}
      />

      <CinemaScreen
        screen={hallConfig.threeParams.screen}
        walls={hallConfig.threeParams.walls}
        palette={palette}
      />

      <InstancedSeats
        seatPositions={seatPositions}
        seatStatuses={seatStatuses}
        selectedSeatIds={selectedSeatIds}
        hoveredSeatId={hoveredSeatId}
        palette={palette}
        onHoverSeat={onHoverSeat}
        onToggleSeat={onToggleSeat}
      />

      <CameraRig
        viewpoint={viewpoint}
        resetSignal={resetSignal}
        onFovChange={onFovChange}
      />
    </Canvas>
  );
}

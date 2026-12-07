import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

/**
 * Lightweight auditorium shell:
 * stepped stadium risers, aisle LED step strips, front stage apron,
 * acoustic side walls with warm sconces, and ceiling baffles.
 */
export function TheaterArchitecture({ hallConfig, aisleCenters, palette }) {
  const { layout, threeParams } = hallConfig;
  const {
    rowPitchZ,
    firstRowZ,
    baseFloorY,
    rakePerRow,
    walls,
    aisleWidth,
    screen,
  } = threeParams;

  const hallWidth = walls.halfWidth * 2;
  const hallLength = walls.backZ - walls.frontZ;
  const hallCenterZ = (walls.backZ + walls.frontZ) / 2;

  const geometries = useMemo(() => {
    const stageWidth = hallWidth;
    const stageDepth = firstRowZ - walls.frontZ - rowPitchZ * 0.45;
    const tierDepth = rowPitchZ;

    return {
      frontFloor: new THREE.BoxGeometry(stageWidth, 0.2, stageDepth),
      tier: new THREE.BoxGeometry(hallWidth, 1, tierDepth),
      aisleStrip: new THREE.BoxGeometry(aisleWidth * 0.72, 0.025, 0.04),
      sideWall: new THREE.BoxGeometry(0.25, walls.ceilingY, hallLength),
      endWall: new THREE.BoxGeometry(hallWidth, walls.ceilingY, 0.25),
      ceiling: new THREE.BoxGeometry(hallWidth, 0.2, hallLength),
      sconce: new THREE.BoxGeometry(0.06, 1.4, 0.14),
      baffle: new THREE.BoxGeometry(hallWidth - 0.6, 0.22, 0.3),
    };
  }, [hallWidth, hallLength, firstRowZ, walls, rowPitchZ, aisleWidth]);

  const materials = useMemo(
    () => ({
      floor: new THREE.MeshStandardMaterial({
        color: palette.canvas,
        roughness: 0.92,
      }),
      wall: new THREE.MeshStandardMaterial({
        color: palette.surface,
        roughness: 0.9,
      }),
      ceiling: new THREE.MeshStandardMaterial({
        color: palette.canvas,
        roughness: 0.95,
      }),
      aisleLed: new THREE.MeshStandardMaterial({
        color: palette.accent,
        emissive: palette.accent,
        emissiveIntensity: 1.4,
        roughness: 0.3,
      }),
      sconceLed: new THREE.MeshStandardMaterial({
        color: palette.warning,
        emissive: palette.warning,
        emissiveIntensity: 0.9,
        roughness: 0.4,
      }),
    }),
    [palette]
  );

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  const sconceZPositions = useMemo(() => {
    const start = screen?.panoramic
      ? screen.z + (screen.sideLength || 9.0) + 1.2
      : walls.frontZ + 3.2;
    const end = walls.backZ - 1.4;
    if (start >= end) return [Number(((start + end) / 2).toFixed(2))];
    const count = screen?.panoramic ? 2 : 4;
    const step = (end - start) / Math.max(1, count - 1);
    return Array.from({ length: count }, (_, i) =>
      Number((start + i * step).toFixed(2))
    );
  }, [walls.frontZ, walls.backZ, screen]);

  const baffleZPositions = useMemo(() => {
    const start = walls.frontZ + 2.5;
    const end = walls.backZ - 2.8;
    const count = 4;
    const step = (end - start) / Math.max(1, count - 1);
    return Array.from({ length: count }, (_, i) => Number((start + i * step).toFixed(2)));
  }, [walls.frontZ, walls.backZ]);

  const sconceY = walls.ceilingY * 0.44;

  return (
    <group>
      {/* Front flat floor leading to stage */}
      <mesh
        geometry={geometries.frontFloor}
        material={materials.floor}
        position={[
          0,
          -0.1,
          walls.frontZ + (firstRowZ - walls.frontZ - rowPitchZ * 0.45) / 2,
        ]}
      />

      {/* Stepped stadium tiers + glowing aisle step strips */}
      {layout.rows.map((rowLetter, rowIndex) => {
        const floorY = baseFloorY + rowIndex * rakePerRow;
        const z = firstRowZ + rowIndex * rowPitchZ;
        const isLastRow = rowIndex === layout.rows.length - 1;
        const depthScale = isLastRow ? 1.85 : 1.02;
        const zAdjusted = isLastRow ? z + rowPitchZ * 0.42 : z;

        return (
          <group key={rowLetter}>
            <mesh
              geometry={geometries.tier}
              material={materials.floor}
              position={[0, floorY / 2, zAdjusted]}
              scale={[1, floorY, depthScale]}
            />

            {/* Aisle step guide lights on front lip of each tier */}
            {aisleCenters.map((aisleX, idx) => (
              <mesh
                key={`${rowLetter}-aisle-${idx}`}
                geometry={geometries.aisleStrip}
                material={materials.aisleLed}
                position={[aisleX, floorY + 0.012, z - rowPitchZ * 0.48]}
              />
            ))}
          </group>
        );
      })}

      {/* Left, Right, Front, Back Walls */}
      <mesh
        geometry={geometries.sideWall}
        material={materials.wall}
        position={[-walls.halfWidth, walls.ceilingY / 2, hallCenterZ]}
      />
      <mesh
        geometry={geometries.sideWall}
        material={materials.wall}
        position={[walls.halfWidth, walls.ceilingY / 2, hallCenterZ]}
      />
      <mesh
        geometry={geometries.endWall}
        material={materials.wall}
        position={[0, walls.ceilingY / 2, walls.frontZ]}
      />
      <mesh
        geometry={geometries.endWall}
        material={materials.wall}
        position={[0, walls.ceilingY / 2, walls.backZ]}
      />

      {/* Ceiling & Acoustic Baffles */}
      <mesh
        geometry={geometries.ceiling}
        material={materials.ceiling}
        position={[0, walls.ceilingY, hallCenterZ]}
      />
      {baffleZPositions.map((bz) => (
        <mesh
          key={`baffle-${bz}`}
          geometry={geometries.baffle}
          material={materials.wall}
          position={[0, walls.ceilingY - 0.18, bz]}
        />
      ))}

      {/* Warm vertical wall sconces */}
      {sconceZPositions.map((sz) => (
        <React.Fragment key={`sconce-${sz}`}>
          <mesh
            geometry={geometries.sconce}
            material={materials.sconceLed}
            position={[-walls.halfWidth + 0.16, sconceY, sz]}
          />
          <mesh
            geometry={geometries.sconce}
            material={materials.sconceLed}
            position={[walls.halfWidth - 0.16, sconceY, sz]}
          />
        </React.Fragment>
      ))}
    </group>
  );
}

export default TheaterArchitecture;

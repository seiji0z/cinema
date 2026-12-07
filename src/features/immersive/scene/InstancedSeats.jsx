import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createCinemaSeatGeometry } from "@/features/immersive/lib/seatGeometry.js";

/**
 * Renders all cinema seats in one single InstancedMesh draw call.
 * Supports hover highlight and click-to-toggle selection (ignoring drags > 5px).
 */
export function InstancedSeats({
  seatPositions,
  seatStatuses,
  selectedSeatIds,
  hoveredSeatId,
  seatStyle = "standard",
  palette,
  onHoverSeat,
  onToggleSeat,
}) {
  const meshRef = useRef(null);

  const geometry = useMemo(
    () => createCinemaSeatGeometry(seatStyle),
    [seatStyle]
  );
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.72,
        metalness: 0.08,
      }),
    []
  );

  // Dispose geometry and material on unmount
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  // Set static instance transforms once
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    seatPositions.forEach((seat, idx) => {
      dummy.position.set(seat.x, seat.floorY, seat.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [seatPositions]);

  // Update per-instance colors when selection/hover/status changes
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const selectedSet = new Set(selectedSeatIds);
    const colorAvailable = new THREE.Color(palette.surface2);
    const colorSelected = new THREE.Color(palette.primary);
    const colorHovered = new THREE.Color(palette.accent);
    const colorUnavailable = new THREE.Color(palette.canvas).lerp(
      new THREE.Color(palette.line),
      0.18
    );

    seatPositions.forEach((seat, idx) => {
      const isUnavailable = seatStatuses[seat.id] === "unavailable";
      const isSelected = selectedSet.has(seat.id);
      const isHovered = hoveredSeatId === seat.id;

      let c = colorAvailable;
      if (isUnavailable) {
        c = colorUnavailable;
      } else if (isSelected) {
        c = isHovered ? colorHovered : colorSelected;
      } else if (isHovered) {
        c = colorHovered;
      }

      mesh.setColorAt(idx, c);
    });

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [seatPositions, seatStatuses, selectedSeatIds, hoveredSeatId, palette]);

  function handlePointerMove(e) {
    e.stopPropagation();
    const idx = e.instanceId;
    if (idx === undefined) return;
    const seat = seatPositions[idx];
    if (!seat) return;

    const isUnavailable = seatStatuses[seat.id] === "unavailable";
    document.body.style.cursor = isUnavailable ? "not-allowed" : "pointer";
    onHoverSeat?.(seat);
  }

  function handlePointerOut() {
    document.body.style.cursor = "auto";
    onHoverSeat?.(null);
  }

  function handleClick(e) {
    e.stopPropagation();
    // Ignore pointer drags used to look around
    if (e.delta > 5) return;
    const idx = e.instanceId;
    if (idx === undefined) return;
    const seat = seatPositions[idx];
    if (!seat) return;
    if (seatStatuses[seat.id] === "unavailable") return;
    onToggleSeat?.(seat.id);
  }

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, seatPositions.length]}
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    />
  );
}

export default InstancedSeats;

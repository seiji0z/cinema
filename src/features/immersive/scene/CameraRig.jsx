import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const MIN_FOV = 35;
const MAX_FOV = 75;
const DEFAULT_FOV = 55;
const MAX_YAW_OFFSET = THREE.MathUtils.degToRad(105);
const MIN_PITCH = THREE.MathUtils.degToRad(-32);
const MAX_PITCH = THREE.MathUtils.degToRad(58);

/**
 * First-person seated camera controller.
 * - Sits at the eye height midpoint of selected seats.
 * - Mouse/touch drag rotates yaw/pitch (clamped).
 * - Wheel zooms by clamping FOV (35-75), never moving camera position.
 */
export function CameraRig({
  viewpoint,
  resetSignal,
  onFovChange,
}) {
  const { camera, gl } = useThree();
  const targetPos = useRef(new THREE.Vector3(...viewpoint.position));
  const yawRef = useRef(viewpoint.initialYaw);
  const pitchRef = useRef(viewpoint.initialPitch);
  const fovRef = useRef(DEFAULT_FOV);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const initializedRef = useRef(false);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // Update target position and smoothly re-aim toward screen when seat selection changes
  useEffect(() => {
    targetPos.current.set(...viewpoint.position);

    if (!initializedRef.current) {
      camera.position.copy(targetPos.current);
      yawRef.current = viewpoint.initialYaw;
      pitchRef.current = viewpoint.initialPitch;
      camera.rotation.order = "YXZ";
      camera.rotation.set(pitchRef.current, yawRef.current, 0, "YXZ");
      camera.fov = fovRef.current;
      camera.updateProjectionMatrix();
      initializedRef.current = true;
    } else {
      // Gently align yaw/pitch toward the screen from the new seat position
      yawRef.current = viewpoint.initialYaw;
      pitchRef.current = viewpoint.initialPitch;
    }
  }, [camera, viewpoint]);

  // Explicit reset trigger from HUD
  useEffect(() => {
    if (resetSignal === 0) return;
    yawRef.current = viewpoint.initialYaw;
    pitchRef.current = viewpoint.initialPitch;
    fovRef.current = DEFAULT_FOV;
    camera.fov = DEFAULT_FOV;
    camera.updateProjectionMatrix();
    onFovChange?.(DEFAULT_FOV);
  }, [resetSignal, viewpoint.initialYaw, viewpoint.initialPitch, camera, onFovChange]);

  // Pointer drag look + wheel FOV zoom
  useEffect(() => {
    const dom = gl.domElement;

    function onPointerDown(e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    }

    function onPointerMove(e) {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      const sensitivity = 0.0038;
      const baseYaw = viewpoint.initialYaw;

      yawRef.current = THREE.MathUtils.clamp(
        yawRef.current + dx * sensitivity,
        baseYaw - MAX_YAW_OFFSET,
        baseYaw + MAX_YAW_OFFSET
      );
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current + dy * sensitivity,
        MIN_PITCH,
        MAX_PITCH
      );
    }

    function onPointerUp() {
      isDraggingRef.current = false;
    }

    function onWheel(e) {
      e.preventDefault();
      const nextFov = THREE.MathUtils.clamp(
        fovRef.current + e.deltaY * 0.035,
        MIN_FOV,
        MAX_FOV
      );
      fovRef.current = nextFov;
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
      onFovChange?.(Math.round(nextFov));
    }

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
    };
  }, [gl.domElement, camera, viewpoint.initialYaw, onFovChange]);

  useFrame((_, delta) => {
    const lerpFactor = prefersReducedMotion ? 1 : 1 - Math.exp(-8 * delta);

    camera.position.lerp(targetPos.current, lerpFactor);
    camera.rotation.order = "YXZ";

    // Smoothly approach target yaw/pitch
    camera.rotation.y = THREE.MathUtils.lerp(
      camera.rotation.y,
      yawRef.current,
      lerpFactor
    );
    camera.rotation.x = THREE.MathUtils.lerp(
      camera.rotation.x,
      pitchRef.current,
      lerpFactor
    );
  });

  return null;
}

export default CameraRig;

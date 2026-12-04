import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Generates a single merged low-poly cinema armchair BufferGeometry.
 * Local origin (0, 0, 0) sits on the row floor; seat faces -Z (toward the screen).
 * Caller is responsible for calling geometry.dispose() on unmount.
 *
 * @returns {THREE.BufferGeometry}
 */
export function createCinemaSeatGeometry() {
  const parts = [];

  // 1. Pedestal / central leg support
  const pedestal = new THREE.BoxGeometry(0.28, 0.34, 0.24);
  pedestal.translate(0, 0.17, 0.06);
  parts.push(pedestal);

  // 2. Seat pan / cushion
  const cushion = new THREE.BoxGeometry(0.46, 0.11, 0.44);
  cushion.translate(0, 0.39, 0.02);
  parts.push(cushion);

  // 3. Reclined backrest (faces -Z)
  const backrest = new THREE.BoxGeometry(0.46, 0.62, 0.11);
  backrest.rotateX(THREE.MathUtils.degToRad(10));
  backrest.translate(0, 0.72, 0.22);
  parts.push(backrest);

  // 4. Headrest pad
  const headrest = new THREE.BoxGeometry(0.36, 0.16, 0.09);
  headrest.rotateX(THREE.MathUtils.degToRad(10));
  headrest.translate(0, 1.04, 0.27);
  parts.push(headrest);

  // 5. Left & right armrests
  const leftArm = new THREE.BoxGeometry(0.065, 0.075, 0.44);
  leftArm.translate(-0.26, 0.56, 0.02);
  parts.push(leftArm);

  const rightArm = new THREE.BoxGeometry(0.065, 0.075, 0.44);
  rightArm.translate(0.26, 0.56, 0.02);
  parts.push(rightArm);

  const merged = mergeGeometries(parts, false);

  // Dispose temporary part geometries
  parts.forEach((p) => p.dispose());

  if (!merged) {
    return new THREE.BoxGeometry(0.5, 0.9, 0.5);
  }

  merged.computeVertexNormals();
  return merged;
}

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Generates a single merged low-poly cinema seat BufferGeometry.
 * Supports "standard" cinema chairs and wider "recliner" VIP seats.
 * Local origin (0, 0, 0) sits on the row floor; seat faces -Z (toward the screen).
 * Caller is responsible for calling geometry.dispose() on unmount.
 *
 * @param {"standard" | "recliner"} [style="standard"]
 * @returns {THREE.BufferGeometry}
 */
export function createCinemaSeatGeometry(style = "standard") {
  const parts = [];

  if (style === "recliner") {
    // 1. Wide VIP base frame
    const base = new THREE.BoxGeometry(0.62, 0.28, 0.56);
    base.translate(0, 0.14, 0.05);
    parts.push(base);

    // 2. Plush seat cushion
    const cushion = new THREE.BoxGeometry(0.6, 0.14, 0.56);
    cushion.translate(0, 0.35, 0.02);
    parts.push(cushion);

    // 3. Extended angled footrest
    const footrest = new THREE.BoxGeometry(0.56, 0.1, 0.34);
    footrest.rotateX(THREE.MathUtils.degToRad(-24));
    footrest.translate(0, 0.27, -0.34);
    parts.push(footrest);

    // 4. Deep reclined backrest (18 deg)
    const backrest = new THREE.BoxGeometry(0.6, 0.68, 0.14);
    backrest.rotateX(THREE.MathUtils.degToRad(18));
    backrest.translate(0, 0.69, 0.3);
    parts.push(backrest);

    // 5. Plush headrest bolster
    const headrest = new THREE.BoxGeometry(0.48, 0.19, 0.12);
    headrest.rotateX(THREE.MathUtils.degToRad(16));
    headrest.translate(0, 1.03, 0.4);
    parts.push(headrest);

    // 6. Wide padded armrests
    const leftArm = new THREE.BoxGeometry(0.11, 0.11, 0.58);
    leftArm.translate(-0.34, 0.52, 0.02);
    parts.push(leftArm);

    const rightArm = new THREE.BoxGeometry(0.11, 0.11, 0.58);
    rightArm.translate(0.34, 0.52, 0.02);
    parts.push(rightArm);
  } else {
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
  }

  const merged = mergeGeometries(parts, false);

  // Dispose temporary part geometries
  parts.forEach((p) => p.dispose());

  if (!merged) {
    return new THREE.BoxGeometry(0.5, 0.9, 0.5);
  }

  merged.computeVertexNormals();
  return merged;
}

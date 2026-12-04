/**
 * Pure 3D coordinate & viewpoint math for the immersive theater.
 * Zero Three.js or React dependencies so it can be unit-tested in Node.
 */

/**
 * Computes 3D floor coordinates (in meters) for every seat in a hall config.
 * Coordinate convention: +X right, +Y up, screen at -Z, rows A..G extending toward +Z.
 *
 * @param {import("../halls/regular.js").default} hallConfig
 * @returns {{
 *   id: string,
 *   row: string,
 *   rowIndex: number,
 *   number: number,
 *   colIndex: number,
 *   x: number,
 *   floorY: number,
 *   z: number
 * }[]}
 */
export function computeSeatPositions(hallConfig) {
  const { layout, threeParams } = hallConfig;
  const {
    seatPitchX,
    rowPitchZ,
    aisleWidth,
    firstRowZ,
    baseFloorY,
    rakePerRow,
  } = threeParams;

  const totalSeatsPerRow = layout.sections.reduce((sum, count) => sum + count, 0);
  const totalAisles = Math.max(0, layout.sections.length - 1);
  const totalSpanX = totalSeatsPerRow * seatPitchX + totalAisles * aisleWidth;
  const halfSpanX = totalSpanX / 2;

  // Build X positions per seat column (centered around x = 0)
  const colPositionsX = [];
  let cursorX = 0;

  layout.sections.forEach((sectionCount, sectionIdx) => {
    for (let i = 0; i < sectionCount; i++) {
      colPositionsX.push(cursorX + seatPitchX / 2 - halfSpanX);
      cursorX += seatPitchX;
    }
    if (sectionIdx < layout.sections.length - 1) {
      cursorX += aisleWidth;
    }
  });

  const positions = [];

  layout.rows.forEach((rowLetter, rowIndex) => {
    const z = firstRowZ + rowIndex * rowPitchZ;
    const floorY = baseFloorY + rowIndex * rakePerRow;

    colPositionsX.forEach((x, colIndex) => {
      const seatNumber = colIndex + 1;
      positions.push({
        id: `${rowLetter}${seatNumber}`,
        row: rowLetter,
        rowIndex,
        number: seatNumber,
        colIndex,
        x: Number(x.toFixed(4)),
        floorY: Number(floorY.toFixed(4)),
        z: Number(z.toFixed(4)),
      });
    });
  });

  return positions;
}

/**
 * Computes the X centers of each aisle gap in meters.
 * @param {import("../halls/regular.js").default} hallConfig
 * @returns {number[]}
 */
export function computeAisleCenters(hallConfig) {
  const { layout, threeParams } = hallConfig;
  const { seatPitchX, aisleWidth } = threeParams;
  const totalSeatsPerRow = layout.sections.reduce((sum, count) => sum + count, 0);
  const totalAisles = Math.max(0, layout.sections.length - 1);
  const halfSpanX = (totalSeatsPerRow * seatPitchX + totalAisles * aisleWidth) / 2;

  const centers = [];
  let cursorX = 0;

  layout.sections.forEach((sectionCount, idx) => {
    cursorX += sectionCount * seatPitchX;
    if (idx < layout.sections.length - 1) {
      centers.push(Number((cursorX + aisleWidth / 2 - halfSpanX).toFixed(4)));
      cursorX += aisleWidth;
    }
  });

  return centers;
}

/**
 * Computes the camera eye position (midpoint of selected seats) and initial yaw/pitch
 * oriented toward the center of the cinema screen.
 *
 * @param {ReturnType<typeof computeSeatPositions>} seatPositions
 * @param {string[]} selectedSeatIds
 * @param {import("../halls/regular.js").default} hallConfig
 * @returns {{
 *   position: [number, number, number],
 *   lookTarget: [number, number, number],
 *   initialYaw: number,
 *   initialPitch: number,
 *   activeSeatIds: string[],
 *   isDefaultPreview: boolean,
 * }}
 */
export function computeViewpoint(seatPositions, selectedSeatIds, hallConfig) {
  const { eyeHeight, screen, defaultSeatId } = hallConfig.threeParams;
  const byId = new Map(seatPositions.map((s) => [s.id, s]));

  const matched = (selectedSeatIds || [])
    .map((id) => byId.get(id))
    .filter(Boolean);

  const isDefaultPreview = matched.length === 0;
  const targets =
    matched.length > 0
      ? matched
      : [byId.get(defaultSeatId) || seatPositions[Math.floor(seatPositions.length / 2)]].filter(
          Boolean
        );

  const count = targets.length || 1;
  const avgX = targets.reduce((sum, s) => sum + s.x, 0) / count;
  const avgFloorY = targets.reduce((sum, s) => sum + s.floorY, 0) / count;
  const avgZ = targets.reduce((sum, s) => sum + s.z, 0) / count;

  const eyeY = avgFloorY + eyeHeight;
  const lookTarget = [0, screen.centerY, screen.z];

  // Vector from eye toward screen center
  const dx = lookTarget[0] - avgX;
  const dy = lookTarget[1] - eyeY;
  const dz = lookTarget[2] - avgZ;
  const horizDist = Math.hypot(dx, dz) || 1;

  // In Three.js YXZ Euler: yaw = 0 looks down -Z
  const initialYaw = Math.atan2(-dx, -dz);
  const initialPitch = Math.atan2(dy, horizDist);

  return {
    position: [Number(avgX.toFixed(4)), Number(eyeY.toFixed(4)), Number(avgZ.toFixed(4))],
    lookTarget,
    initialYaw: Number(initialYaw.toFixed(4)),
    initialPitch: Number(initialPitch.toFixed(4)),
    activeSeatIds: targets.map((s) => s.id),
    isDefaultPreview,
  };
}

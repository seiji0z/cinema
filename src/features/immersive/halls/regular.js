/**
 * Regular hall configuration (dimensions in meters).
 * Shared by both the 2D seat map (via api/seats) and the 3D immersive scene.
 * NO three.js or React imports allowed here.
 */
export default {
  id: "regular",
  label: "Regular Cinema",
  layout: {
    rows: ["A", "B", "C", "D", "E", "F", "G"],
    sections: [3, 6, 3], // 3 seats, aisle, 6 seats, aisle, 3 seats = 12 seats/row
  },
  threeParams: {
    // Seating grid metrics (meters)
    seatWidth: 0.56,
    seatDepth: 0.54,
    seatPitchX: 0.64,
    rowPitchZ: 1.08,
    aisleWidth: 1.18,
    firstRowZ: 0.0, // Row A sits at z = 0; later rows extend toward +Z
    baseFloorY: 0.16,
    rakePerRow: 0.27, // Rise per row in meters
    eyeHeight: 1.18, // Seated viewer eye height above row floor

    // Cinema screen metrics (meters, facing +Z audience at -Z)
    screen: {
      width: 11.4,
      height: 5.1,
      z: -5.2,
      centerY: 3.55,
      curveDepth: 0.36,
    },

    // Auditorium enclosure boundaries (meters)
    walls: {
      halfWidth: 6.8,
      frontZ: -5.8,
      backZ: 8.5,
      ceilingY: 7.4,
    },

    // Default sweet-spot preview seat when no seats are selected yet
    defaultSeatId: "E6",
  },
};

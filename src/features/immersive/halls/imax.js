/**
 * IMAX Theatre hall configuration (dimensions in meters).
 * Features a 10x16 grand stadium layout (160 seats), steeper rake,
 * and a towering wall-to-wall curved screen.
 * NO three.js or React imports allowed here.
 */
export default {
  id: "imax",
  label: "IMAX Theatre",
  layout: {
    rows: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
    sections: [4, 8, 4], // 4 seats, aisle, 8 seats, aisle, 4 seats = 16 seats/row
  },
  threeParams: {
    // Seating grid metrics (meters)
    seatWidth: 0.56,
    seatDepth: 0.54,
    seatPitchX: 0.64,
    rowPitchZ: 1.12,
    aisleWidth: 1.25,
    firstRowZ: 0.5,
    baseFloorY: 0.22,
    rakePerRow: 0.42, // Steep IMAX stadium rake
    eyeHeight: 1.18,

    // Towering curved IMAX screen (meters)
    screen: {
      width: 17.6,
      height: 10.2,
      z: -5.4,
      centerY: 5.35,
      curveDepth: 0.85,
    },

    // Auditorium enclosure boundaries (meters)
    walls: {
      halfWidth: 9.2,
      frontZ: -6.2,
      backZ: 12.6,
      ceilingY: 11.2,
    },

    // Center sweet-spot preview seat
    defaultSeatId: "F8",
  },
};

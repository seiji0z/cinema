/**
 * ScreenX Auditorium hall configuration (dimensions in meters).
 * 270-degree panoramic 3-screen theater with 8x14 layout (112 seats).
 * NO three.js or React imports allowed here.
 */
export default {
  id: "screenx",
  label: "ScreenX Auditorium",
  layout: {
    rows: ["A", "B", "C", "D", "E", "F", "G", "H"],
    sections: [3, 8, 3], // 3 seats, aisle, 8 seats, aisle, 3 seats = 14 seats/row
  },
  threeParams: {
    seatStyle: "standard",
    // Seating grid metrics (meters)
    seatWidth: 0.56,
    seatDepth: 0.54,
    seatPitchX: 0.64,
    rowPitchZ: 1.1,
    aisleWidth: 1.2,
    firstRowZ: 0.6,
    baseFloorY: 0.18,
    rakePerRow: 0.28,
    eyeHeight: 1.18,

    // 270-degree 3-screen panoramic setup (meters)
    screen: {
      width: 12.6,
      height: 5.2,
      z: -5.2,
      centerY: 3.55,
      curveDepth: 0.22,
      panoramic: true,
      sideLength: 9.4, // Left & right projection walls extending alongside rows A-E
    },

    // Auditorium enclosure boundaries (meters)
    walls: {
      halfWidth: 6.45,
      frontZ: -5.8,
      backZ: 9.8,
      ceilingY: 7.8,
    },

    // Center panoramic sweet-spot preview seat
    defaultSeatId: "E7",
  },
};

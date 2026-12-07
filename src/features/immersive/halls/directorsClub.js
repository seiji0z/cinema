/**
 * Director's Club hall configuration (dimensions in meters).
 * Boutique intimate auditorium with 4x8 luxury recliner seats (32 seats),
 * generous legroom, and cozy room proportions.
 * NO three.js or React imports allowed here.
 */
export default {
  id: "directors-club",
  label: "Director's Club",
  layout: {
    rows: ["A", "B", "C", "D"],
    sections: [2, 4, 2], // 2 seats, aisle, 4 seats, aisle, 2 seats = 8 seats/row
  },
  threeParams: {
    seatStyle: "recliner",
    // Generous VIP recliner spacing (meters)
    seatWidth: 0.74,
    seatDepth: 0.78,
    seatPitchX: 0.92,
    rowPitchZ: 1.55,
    aisleWidth: 1.25,
    firstRowZ: 0.2,
    baseFloorY: 0.2,
    rakePerRow: 0.28,
    eyeHeight: 1.12, // Relaxed reclined eye height

    // Intimate crisp cinema screen (meters)
    screen: {
      width: 9.2,
      height: 4.1,
      z: -4.6,
      centerY: 2.95,
      curveDepth: 0.24,
    },

    // Boutique enclosure boundaries (meters)
    walls: {
      halfWidth: 6.2,
      frontZ: -5.3,
      backZ: 7.2,
      ceilingY: 6.2,
    },

    // Center VIP sweet-spot preview seat
    defaultSeatId: "C4",
  },
};

/**
 * Regular hall configuration.
 * Contains 2D layout and dimensions.
 * NO three.js or React imports allowed here.
 */
export default {
  id: "regular",
  label: "Regular Cinema",
  layout: {
    rows: ["A", "B", "C", "D", "E", "F", "G"],
    sections: [3, 6, 3], // 3 seats, aisle, 6 seats, aisle, 3 seats = 12 seats/row
  },
  // 3D parameters: filled in Phase 6
  threeParams: {},
};

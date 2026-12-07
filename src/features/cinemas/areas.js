export const EXPLORE_AREAS = [
  {
    id: "metro-manila",
    label: "Metro Manila",
    region: "Luzon",
    center: [14.5547, 121.0244],
    zoom: 11,
    filter: (c) => Boolean(c.isMetroManila),
  },
  {
    id: "cebu",
    label: "Cebu",
    region: "Visayas",
    center: [10.3117, 123.9184],
    zoom: 12,
    filter: (c) => c.area === "Cebu City",
  },
  {
    id: "davao",
    label: "Davao",
    region: "Mindanao",
    center: [7.0988, 125.6325],
    zoom: 12,
    filter: (c) => c.area === "Davao City",
  },
];


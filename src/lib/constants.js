export const MAX_SEATS_PER_BOOKING = 8;

export const GENRES = [
  "Action",
  "Animation",
  "Comedy",
  "Drama",
  "Horror",
  "Concert",
];

export const RATINGS = ["G", "PG", "R-13", "R-16", "R-18"];

export const REGIONS = ["Luzon", "Visayas", "Mindanao"];

export const HALL_TYPES = {
  "standard-2d": {
    id: "standard-2d",
    label: "Standard 2D",
    price: 350, // from Figma
  },
  "standard-3d": {
    id: "standard-3d",
    label: "Standard 3D",
    price: 400, // placeholder (see docs/mock-data-notes.md)
  },
  "directors-club": {
    id: "directors-club",
    label: "Director's Club",
    price: 550, // from Figma
  },
  imax: {
    id: "imax",
    label: "IMAX",
    price: 480, // placeholder (see docs/mock-data-notes.md)
  },
  screenx: {
    id: "screenx",
    label: "ScreenX",
    price: 420, // placeholder (see docs/mock-data-notes.md)
  },
};

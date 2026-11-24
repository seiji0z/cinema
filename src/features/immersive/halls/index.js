import regular from "./regular.js";
import imax from "./imax.js";
import screenx from "./screenx.js";
import directorsClub from "./directorsClub.js";

const HALL_CONFIGS = {
  regular,
  "standard-2d": regular,
  "standard-3d": regular,
  imax,
  screenx,
  "directors-club": directorsClub,
};

/**
 * Returns hall configuration object for the given hall type.
 * @param {string} hallType
 * @returns {typeof regular}
 */
export function getHallConfig(hallType) {
  return HALL_CONFIGS[hallType] || regular;
}

export default getHallConfig;

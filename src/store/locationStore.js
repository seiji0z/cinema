import { create } from "zustand";

/**
 * Location Store - NOT persisted, kept in-memory for user privacy.
 */
export const useLocationStore = create((set) => ({
  status: "idle", // "idle" | "loading" | "granted" | "denied" | "unavailable" | "timeout"
  coords: null,
  error: null,

  requestLocation: () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      set({
        status: "unavailable",
        coords: null,
        error: "Geolocation is not supported by your browser.",
      });
      return;
    }

    set({ status: "loading", error: null });

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        set({
          status: "granted",
          coords: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          },
          error: null,
        });
      },
      (err) => {
        let status = "denied";
        let message = "Location request was denied. Search manually.";

        if (err.code === err.PERMISSION_DENIED) {
          status = "denied";
          message = "Location permission was denied. Please search for your cinema manually.";
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          status = "unavailable";
          message = "Location information is unavailable on your device.";
        } else if (err.code === err.TIMEOUT) {
          status = "timeout";
          message = "Location request timed out. Please try again or search manually.";
        }

        set({
          status,
          coords: null,
          error: message,
        });
      },
      {
        timeout: 10000,
        enableHighAccuracy: true,
      }
    );
  },
}));

export default useLocationStore;

# Mock Data & Asset Notes

## Expected Asset Filenames

### Movie Posters (`public/assets/mock/posters/`)
- `2-valid-ids.jpg`
- `bts-world-tour-arirang.jpg`
- `club-kid.jpg`
- `crayon-shinchan-yokai-vacation.jpg`
- `detective-conan-ultra-30.jpg`
- `enhypen-vr-concert-destiny.jpg`
- `godzilla-minus-zero.jpg`
- `how-to-rob-a-bank.jpg`
- `pee-mak.jpg`
- `possession-of-daphne.jpg`
- `qcinema-angh.jpg`
- `qcinema-big-little-things.jpg`
- `velocity-rush.jpg`
- `beyond-the-horizon.jpg`
- `shadows-of-intramuros.jpg`
- `neon-symphony-live.jpg`
- `the-clockwork-kingdom.jpg`

### Movie Stills (`public/assets/mock/stills/`)
- Same base filenames as above with `.jpg` extension (e.g. `godzilla-minus-zero.jpg`, `2-valid-ids.jpg`).

### Experiences (`public/assets/mock/experiences/`)
- `imax.jpg`
- `screenx.jpg`
- `directors-club.jpg`
- `regular.jpg`

### Shop (`public/assets/mock/shop/`)
- `gift-500.png`
- `gift-1000.png`
- `gift-2000.png`

---

## Placeholder & Invented Values

1. **Pricing**:
   - Standard 2D: ₱350 (from Figma)
   - Director's Club: ₱550 (from Figma)
   - Standard 3D: ₱400 (placeholder)
   - IMAX: ₱480 (placeholder)
   - ScreenX: ₱420 (placeholder)
2. **Coordinates**:
   - Best-effort approximate real-world coordinates for the 18 SM Cinema branches. Marked as approximate in documentation.
3. **Coming Soon Titles**:
   - 5 fictional titles created to populate the Coming Soon filter: *Velocity Rush*, *Beyond the Horizon*, *Shadows of Intramuros*, *Neon Symphony Live*, and *The Clockwork Kingdom*.
4. **Cinemas Lineups**:
   - SM City Baguio displays exactly *Godzilla Minus Zero* and *2 Valid IDs*.
   - *2 Valid IDs* plays at all 6 Figma cinema selection branches (`sm-aura-premier`, `light-residences`, `sm-city-muntinlupa`, `sm-city-sangandaan`, `sm-city-angono`, `sm-city-pulilan`).
   - Every now-showing title plays at 4+ cinemas nationwide including at least one in Metro Manila.

---

## URL Query Flags

- `?latency=<ms>`: Overrides API latency simulator (e.g. `?latency=2000` to demo skeleton loading).
- `?fail=<rate>`: Overrides simulated failure rate between `0` and `1` (e.g. `?fail=1` to demo error recovery and retry states).

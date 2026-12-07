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

### Movie Stills (`public/assets/mock/stills/`)
- Same base filenames as above with `.jpg` extension (e.g. `godzilla-minus-zero.jpg`, `2-valid-ids.jpg`).
- Coming-soon posters and stills are loaded from their studio image URLs rather than local mock files.

### Experiences (`public/assets/mock/experiences/`)
- `imax.jpg`
- `screenx.jpg`
- `directorclub.jpg`
- `regular cinema seats.jpg`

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
3. **Coming Soon Movies**:
   - Coming-soon titles and release dates are sourced from studio announcements: [Avengers: Doomsday](https://www.marvel.com/movies/avengers-doomsday), [Dune: Part Three](https://www.dunemovie.com/), [The Angry Birds Movie 3](https://www.paramount.com/movies/the-angry-birds-movie-3), [Children of Blood and Bone](https://www.paramount.com/movies/children-blood-and-bone), and [Sonic the Hedgehog 4](https://www.paramount.com/movies/sonic-the-hedgehog-4).
   - Promotional images are hotlinked from the studios' official sites/CDN, except the *Avengers: Doomsday* teaser poster, which is hosted on Wikimedia. Release dates reflect announced studio dates and may not match the Philippine release schedule. Unannounced ratings display as `NR`; runtimes remain `null` until confirmed.
   - Upcoming titles are available in the demo booking flow at cinemas with compatible hall formats. These are not confirmed SM Cinema listings; mock showtimes are hidden before the movie's release date.
4. **Cinemas Lineups**:
   - SM City Baguio displays exactly *Godzilla Minus Zero* and *2 Valid IDs*.
   - *2 Valid IDs* plays at all 6 Figma cinema selection branches (`sm-aura-premier`, `light-residences`, `sm-city-muntinlupa`, `sm-city-sangandaan`, `sm-city-angono`, `sm-city-pulilan`).
   - Every now-showing title plays at 4+ cinemas nationwide including at least one in Metro Manila.

---

## URL Query Flags

- `?latency=<ms>`: Overrides API latency simulator (e.g. `?latency=2000` to demo skeleton loading).
- `?fail=<rate>`: Overrides simulated failure rate between `0` and `1` (e.g. `?fail=1` to demo error recovery and retry states).

# Third-Party Licenses & Scientific Attributions

Astronomy DZ incorporates third-party open-source libraries, public-domain scientific datasets, and open-licensed media. Their respective licenses and attributions are listed below.

---

## 1. Three.js (r161)

- **Location:** `assets/vendor/three/`
- **License:** MIT License (`Copyright 2010-2023 Three.js Authors`)

```text
The MIT License

Copyright © 2010-2023 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

---

## 2. NASA, JPL, ESA & USGS Scientific Data and Audio

- **Mars Audio Recordings (`assets/audio/nasa/*.mp3`):** Courtesy of NASA / JPL-Caltech / LANL / CNES / CNRS (see `assets/audio/nasa/SOURCES.txt` for direct source URLs).
- **Planetary & Ephemeris Reference Parameters (`orbit-modules/science-sources.js`, `orbit-modules/scientific-data.js`, `data/*.json`):** Reference physical parameters and mission citations from NASA Solar System Exploration, NASA NSSDC, JPL Solar System Dynamics, ESA Science & Exploration, and USGS Astrogeology Science Center.
- **NASA Media Usage Note:** NASA public domain material is used for educational visualization only and does not imply endorsement by NASA or any government agency.

---

## 3. Planetary Surface Textures

- **Location:** `assets/textures/`
- Planetary texture maps and presets (`SolarSystemScope` preset in `orbit.html` / planetary maps) include public NASA/JPL imagery and/or Solar System Scope textures (licensed under **Creative Commons Attribution 4.0 International — CC BY 4.0**, https://www.solarsystemscope.com/textures/).

---

## 4. Fonts & External Public APIs

- **Google Fonts (`Cinzel`, `Oxanium`, `Tajawal`):** Licensed under the SIL Open Font License 1.1.
- **Public APIs Referenced at Runtime:**
  - NASA Astronomy Picture of the Day (APOD) API (`https://api.nasa.gov/`)
  - Spaceflight News API (`https://api.spaceflightnewsapi.net/`)
  - Quran.com & Wikipedia references (linked for educational reading)
- **Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`):** MIT License (used in optional Android build setup; `node_modules/` is excluded from Git).

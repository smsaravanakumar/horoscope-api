# Panjapakshi – Indu Lagna & Pushkara Navamsa only

Baseline: horoscope_api(20261215-154034).zip

## Changes
- NEW services/induLagnaService.js
- NEW services/pushkaraNavamsaService.js
- UPDATED routes/horoscope.js (two imports, two builder calls and two additive response fields)
- NEW tests/induPushkaraClient.test.js

Only `POST /api/horoscope/generate` changes; existing fields remain unchanged. No database, astronomy, Dasha, or PDF changes. Birth date, time, place, optional coordinates, and language input contract remain unchanged.

## Installation
1. Back up existing D:\horoscope_api.
2. Extract the contents of this ZIP into D:\horoscope_api, retaining folder structure; overwrite routes/horoscope.js only if your local version is still the uploaded baseline. Do not overwrite a newer, diverged copy without comparing first.
3. In PowerShell:
   cd D:\horoscope_api
   node --test tests\induPushkaraClient.test.js
   npm run dev
4. In Postman use the existing POST http://localhost:3000/api/horoscope/generate request with birthDate, birthTime, place and preferably latitude/longitude.

## New response keys
- `induLagna`: Indu (Dhana) Lagna sign and ninth-lord Kala calculation details.
- `pushkaraNavamsa`: nine natal planetary positions assessed for Pushkara Navamsa, with `qualifyingPlanets` and `qualifyingCount`.

## Calculation conventions
Indu: Sun 30, Moon 16, Mars 6, Mercury 8, Jupiter 10, Venus 12, Saturn 1 Kala. Ninth signs from Lagna and Moon; sum mod 12; zero interpreted as twelfth sign; count from natal Moon inclusively.
Pushkara Navamsa: Fire signs Navamsa 7,9; Earth 3,5; Air 6,8; Water 1,3. Each Navamsa occupies 3°20′; include exact lower boundary, exclude upper boundary. Reuses established getNavamsaRasiNumber from d1D60AnalysisService. Rahu and Ketu included as chart positions; Mandi and Gulika excluded. This does NOT compute Pushkara Bhaga.

## Verification completed
Six isolated tests passed; JavaScript syntax checks passed. Full /generate integration and independent astrology reference validation should be performed with the local installed npm dependencies. No app UI or PDF code is included; integration into the result page and PDF is a separate task.

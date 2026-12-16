# Panjapakshi — K03–K06 targeted corrections (14 December 2026)

## Source baseline
`horoscope_api(20261214-054835).zip` (the latest user-provided project).

**This is a small additive patch**, not a replacement of the complete API. Extract the ZIP into `D:\horoscope_api` preserving `services`, `routes`, and `tests` after taking a backup. The existing astronomy, chart, Gocharam, Dasha, Nadi and remedy engines were not changed.

## Files
- `services/karmaRemedyCalendarService.js` — NEW. Queries existing `astronomyService`, `astrologyService`, `horoscopeDetailsService` for 30 **daily local-noon observations** of Tithi, Nitya Yoga, and Tamil solar day. Lists days where Amavasai (tithi 30), Tamil-month day 1, Vyatipata (yoga 17), Vaidhriti (yoga 27) are observed.
- `routes/karmaAnalysis.js` — UPDATED. Returns `analysis.remedyCalendar` as above and maintains `analysis.dailyTaraAndTransit.calendar`. Calendar errors fail gracefully without losing Karma API results.
- `services/karmaTimelineService.js` — UPDATED. Adds `datedDashaBhuktiAntharam.dashaComparison` of period names to existing high-level Dasha service output. **No dasha calculations changed.**
- `services/karmaCombinedService.js` — UPDATED. Clarifies sunrise-to-sunrise limitation.
- `services/marriageAnalysisService.js` — UPDATED. Adds `analysis.marriageObservations` with factual seventh-house, family-house and planetary placements. Adds `compatibility.moonRasi` for a request with a partner. No unapproved marriage verdict.
- `tests/karmaCompletion.test.js` — NEW. Six deterministic tests for the additions.

## Validation

```powershell
cd D:\horoscope_api
npm ci
node --test tests\karmaAnalysis.test.js tests\karmaInterpretation.test.js tests\karmaK03K06.test.js tests\karmaCompletion.test.js
npm run dev
```

Use the same JSON as in the prior Postman Karma test:

POST `http://localhost:3000/api/horoscope/karma-analysis`

```json
{
  "birthDate": "25-07-1982",
  "birthTime": "03:00 AM",
  "place": "Karaikkudi, Tamil Nadu, India",
  "latitude": 10.0445121,
  "longitude": 78.7433633,
  "language": "ta",
  "asOf": "2026-12-14T00:00:00+05:30"
}
```

Check `analysis.remedyCalendar`, `analysis.datedDashaBhuktiAntharam.dashaComparison` and the previously existing K01/K02/K03/K04/K05 fields. The calendar samples **12:00 IST** each date; it does **not** certify the entire day or exact event start/end. No event present at noon does not prove the event did not occur that day.

POST `http://localhost:3000/api/horoscope/marriage-analysis` with the same data; inspect `analysis.marriageObservations`. For a partner test, include a `partner` object with birthDate, birthTime, place, latitude and longitude. `analysis.compatibility.moonRasi` then contains direction-specific Rasi distances. **This is not ten-Porutham or marriage suitability scoring.**

## Known limits requiring client decisions or independent Panchangam validation
1. **Rasi-Karma star mapping** needs source/client confirmation (Scorpio conflict in the supplied reference). Existing mapping preserved.
2. **Full sunrise-based Panchangam calendar** requires validated local sunrise/day-transition semantics and boundary-time comparison to an accepted Panchangam. The new 30-day daily observation is practical but not authoritative.
3. **Detailed marriage Nadi combinations** from the original visual reference have not been approved as executable conditions. The API reports planetary observations, not fear-based divorce, infertility, or separation predictions.
4. **Full ten-Porutham scoring** and weighting requires an approved rule table. No fake scores are computed.
5. **Dasha dates** still follow the existing `365.25-day` convention; the patch adds comparison flags without rewriting calculations. Compare against the client's established chart output.

## Test evidence in the patch-building environment
- `node --test tests/karmaCompletion.test.js tests/karmaK03K06.test.js`: **12/12 PASS**.
- `node --check` for all changed JavaScript files: PASS.
- Existing K01/K02 integration tests could not run in this build environment because the `astronomy-engine` package is absent. `npm ci --offline` was also blocked by a missing npm-cache archive. Run the above full test command locally after `npm ci`.

**Deployment note:** New service is a calculation layer and has no database schema changes. Install only on a backed-up copy first, inspect response shape, then deploy after regression tests and client approvals.

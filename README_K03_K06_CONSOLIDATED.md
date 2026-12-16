# Panjapakshi Karma K03–K06 — Isolated additive patch (14 Dec 2026)

## Scope
Source baseline: horoscope_api(20261214-051826).zip. Apply over a **backup** of the same project. Existing astronomy, astrology, Dasha, Nadi, birth, Gocharam and remedy calculation sources are **unchanged**.

## Files
Modified:
- routes/karmaAnalysis.js — appends additive fields and reuses existing engine functions; keeps K01/K02 fields.
- server.js — registers separate Marriage Analysis API.
New:
- services/karmaTimelineService.js — K03 date intervals from existing `buildDashaTimeline`, including current Dasha/Bhukti/Antharam and previous Dasha's final Bhukti when it falls after birth.
- services/karmaTransitService.js — K04 current Gocharam Moon Nakshatra and Tara distance, selected transit planets, optional non-prescriptive remedies. **Does not fabricate unverified Panchangam calendar dates.**
- services/karmaCombinedService.js — K05 interprets K02 findings plus active period matches; avoids unapproved severity scoring.
- services/marriageAnalysisService.js — K06 natal relationship factors, house 7 and house lord, and optional partner birth-star distance. **Full Nadi marriage/separation interpretations and ten-porutham are not yet approved/implemented.**
- routes/marriageAnalysis.js — separate POST API; reuses K01 birth date/time parsing and existing chart calculations.
- tests/karmaK03K06.test.js — 6 isolated new tests using a mocked astronomy module *only for unit testing*.

## Postman requests
### Karma (existing endpoint)
POST http://localhost:3000/api/horoscope/karma-analysis
Content-Type: application/json
{
  "birthDate":"25-07-1982", "birthTime":"03:00 AM", "place":"Karaikkudi, Tamil Nadu, India",
  "latitude":10.0445121, "longitude":78.7433633, "language":"ta", "asOf":"2026-12-14T00:00:00.000Z"
}
New `analysis` fields: `datedDashaBhuktiAntharam`, `dailyTaraAndTransit`, `remedyCalendar`, `combinedAssessment`.
The `pending` field is retained; completed items become null, incomplete items remain explanatory text.

### Marriage single-chart
POST http://localhost:3000/api/horoscope/marriage-analysis
Content-Type: application/json
{
  "birthDate":"25-07-1982", "birthTime":"03:00 AM", "place":"Karaikkudi, Tamil Nadu, India",
  "latitude":10.0445121, "longitude":78.7433633, "language":"ta"
}

### Optional partner star-distance comparison
In the above Marriage request, add a `partner` object containing its own `birthDate`, `birthTime`, `place`, `latitude`, `longitude`.
This is NOT a complete horoscope matching verdict.

## Tests
First, use the project's already-installed dependencies (or run npm ci in the existing local project):
node --test tests/karmaAnalysis.test.js tests/karmaInterpretation.test.js tests/karmaK03K06.test.js
npm run dev

The 6 new isolated unit tests passed on the preparation machine. Full integration tests and K01/K02 regression could not be run here: `astronomy-engine` and other npm packages were not available and npm ci timed out. Test the genuine POST endpoints and run existing regression tests on your Windows machine.

## Outstanding approval and accuracy limits
1. Rasi Karma Nakshatra Scorpio mapping conflicting in supplied references; K01 rule still provisional.
2. Panchangam dates for Amavasai, Tamil month first, Vyatipata and Vaidhriti have NOT been implemented or validated.
3. Full client Nadi marriage-life rules, gender-specific interpretations, separation rule criteria and ten-porutham require validated rules and tests; no adverse verdicts are made.
4. Full lifetime Dasha schedule is not emitted; only current dated periods and the previous Dasha final Bhukti.
5. Independent Panchangam comparison and cross-module live integration UAT still required.

Only apply this patch after making a backup; test in local development before production.

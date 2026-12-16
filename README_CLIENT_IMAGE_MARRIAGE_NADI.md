# Client image Nadi Marriage Rules — narrow patch

Source: the Tamil image supplied by the client, with sections:
- திருமணம் மற்றும் திருமண வாழ்க்கை — ஆண்
- திருமணம் மற்றும் திருமண வாழ்க்கை — பெண்
- திருமணம் மற்றும் திருமண வாழ்க்கை — விவாகரத்து / பிரிவு

Only the above rules are implemented. No 10-Porutham, partner matching, scoring, remedies or database changes.

## Files
- `services/marriageImageNadiRulesService.js` — new, independent source-image rule table and evaluator
- `routes/marriageImageNadiRules.js` — new POST route
- `routes/marriageAnalysis.js` — one added export of the pre-existing chart function
- `server.js` — one new import and one route registration; all existing routes untouched
- `tests/marriageImageNadiRules.test.js` — new tests

Back up `D:\horoscope_api` and extract files into that folder, preserving directory names.

## Run

```powershell
cd D:\horoscope_api
node --test tests\marriageImageNadiRules.test.js
npm run dev
```

POST `http://localhost:3000/api/horoscope/marriage-nadi-image`

```json
{
  "birthDate": "25-07-1982",
  "birthTime": "03:00 AM",
  "place": "Karaikkudi, Tamil Nadu, India",
  "latitude": 10.0445121,
  "longitude": 78.7433633,
  "gender": "male",
  "relations": [["venus", "jupiter"]],
  "between": []
}
```

The example explicitly supplies the **relationship to be tested**; it is NOT a claim that those planets have that relationship in this sample horoscope. The existing Thirukanitha engine calculates and validates the birth chart, but it does not by itself establish the client's undefined Nadi-contact semantics.

`gender`: `male` or `female`.

`relations`: a list of confirmed planetary pair connections, e.g. `[["venus","jupiter"],["venus","saturn"]]`. Pair order does not matter. Valid keys: `venus`, `mars`, `jupiter`, `saturn`, `ketu`, `rahu`, `mercury`.

`between`: explicit conclusions about Ketu sitting between Venus and one of Mars/Jupiter/Saturn, e.g. `[["ketu","venus","mars"]]`.

**Critical:** The source image does not define contact/aspect orb, conjunction scope or how “between” is measured. We have therefore NOT invented angular thresholds or auto-interpreted those relationships from longitudes. Without supplied relation evidence `analysis.evaluated` is `false`. Once the client specifies these geometric criteria, the input relations can be generated automatically using a separate, *approved* chart adapter. No change to this rule table would be necessary.

Responses report exact client-image wording as `effectFromImageTa`, explicitly identified as traditional source claims, not factual guarantees. The image's Jupiter/reconciliation note is preserved but not computed without an unambiguous contact target. The female Ketu row's original wording mentioning `மனைவியுடன்` is preserved as written, not silently corrected.

## Rule coverage
- Male: M01–M05
- Female: F01–F05
- Divorce/separation: S01–S06 (three rows of combinations; three alternative Ketu-between cases)

For each separation row with two planets under `தொடர்பு` the patch requires BOTH contacts; the image does not say `அல்லது` in these rows. If the client clarifies those cells should represent alternatives, change the rule table accordingly, not the core calculation engine.

## Test status
7/7 isolated tests PASS. API integration still needs local run with installed npm modules. No existing calculation files were modified.

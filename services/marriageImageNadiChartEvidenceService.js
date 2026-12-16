'use strict';
/** Chart-only adapter for the client's image rules.
 * Reuses the already-established Rasi conjunction and graha-drishti conventions
 * in astrologyService; it does not change chart calculations or the rule table.
 * The source image never defines how to determine Ketu 'between' two planets,
 * so those three rules are not automatically evaluated.
 */
const {buildAspectEngine} = require('./astrologyService');
const {RULES} = require('./marriageImageNadiRulesService');

const involved = new Set(RULES.flatMap(r => (r.any || r.all || []).flat()));
const pairId = (a,b) => [a,b].sort().join(':');
function deriveImageNadiEvidence(planets) {
  if (!Array.isArray(planets)) throw new TypeError('Calculated planets must be an array');
  const chart = new Map(planets.filter(p => involved.has(p.key)).map(p => [p.key,p]));
  const pairsToCheck = new Map();
  for (const rule of RULES) for (const [a,b] of (rule.any || rule.all || [])) pairsToCheck.set(pairId(a,b),[a,b]);
  const aspects = buildAspectEngine({planets,lagna:null});
  const relations = [], details=[];
  for (const [a,b] of pairsToCheck.values()) {
    const first=chart.get(a), second=chart.get(b);
    if (!first || !second || !Number.isInteger(first.rasiNo) || !Number.isInteger(second.rasiNo)) continue;
    const conjunction=first.rasiNo===second.rasiNo;
    const firstAspectsSecond=aspects.some(x=>x.fromKey===a && x.toRasi===second.rasiNo);
    const secondAspectsFirst=aspects.some(x=>x.fromKey===b && x.toRasi===first.rasiNo);
    if (!conjunction && !firstAspectsSecond && !secondAspectsFirst) continue;
    relations.push([a,b]);
    details.push({planets:[a,b],conjunctionSameRasi:conjunction,aspectFromFirst:firstAspectsSecond,aspectFromSecond:secondAspectsFirst,
      firstRasi:first.rasiNo,secondRasi:second.rasiNo});
  }
  return {relations,between:[],details,method:'existing-rasi-conjunction-and-aspect-engine',
    unresolvedBetween:'S04–S06 require a client-defined Ketu-between ordering; no automatic assumption made'};
}
module.exports={deriveImageNadiEvidence};

'use strict';
const { buildDashaTimeline } = require('./birthCalculationDetailsService');
const { nakIndex } = require('./karmaAnalysisService');
function buildKarmaTimeline({birthDate, moon, dasha, language='ta', asOf=new Date(), matchedPlanetKeys=[]}) {
  if (!(birthDate instanceof Date) || !Number.isFinite(birthDate.getTime()) || !Number.isFinite(moon?.longitude) || !(asOf instanceof Date) || !Number.isFinite(asOf.getTime()) || asOf<birthDate) {
    return {evaluated:false,reason:'invalid_or_prebirth_reference_date'};
  }
  const timeline=buildDashaTimeline({birthDate,moon,dasha,language,currentDate:asOf});
  // Previous Dasha end: query the frozen timeline immediately before current Dasha start.
  const priorInstant=new Date(Date.parse(timeline.currentDasha.startIsoUtc)-1000);
  const previous=priorInstant>=birthDate?buildDashaTimeline({birthDate,moon,dasha,language,currentDate:priorInstant}):null;
  const active=[timeline.currentDasha,timeline.currentBhukti,timeline.currentAntaram].filter(Boolean);
  // Compare the timeline against the original high-level Dasha API, without changing either engine.
  const dashaComparison={evaluated:!!dasha,method:'existing-dasha-key-consistency',
    currentDashaMatches:dasha?.currentDasha == null ? null : dasha.currentDasha===timeline.currentDasha.name,
    currentBhuktiMatches:dasha?.currentBhukti == null ? null : dasha.currentBhukti===timeline.currentBhukti.name};
  return {evaluated:true,method:timeline.calculationMethod,asOfUtc:asOf.toISOString(),dashaComparison,
    currentDasha:timeline.currentDasha,currentBhukti:timeline.currentBhukti,currentAntaram:timeline.currentAntaram,
    previousDashaFinalBhukti:previous?{dasha:previous.currentDasha,bhukti:previous.currentBhukti}:null,
    preDashaWindow:previous?{evaluated:true,description:'Previous Dasha final Bhukti, immediately before current Dasha',startIsoUtc:previous.currentBhukti.startIsoUtc,endIsoUtc:previous.currentBhukti.endIsoUtc}: {evaluated:false,reason:'prior_dasha_period_precedes_birth'},
    matchingPeriods:active.filter(p=>matchedPlanetKeys.includes(p.key)).map(p=>({key:p.key,period:p===timeline.currentDasha?'dasha':p===timeline.currentBhukti?'bhukti':'antaram'})),
    limitation:'Current periods only, not a complete lifetime period schedule. Period boundaries follow the existing 365.25-day convention.'};
}
module.exports={buildKarmaTimeline};

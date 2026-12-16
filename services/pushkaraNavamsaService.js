'use strict';

// Two Pushkara Navamsas per natal Rasi. Navamsa divisions are 3°20' each.
// Fire: 7,9; Earth: 3,5; Air: 6,8; Water: 1,3.
// This is Pushkara Navamsa, not the separate Pushkara Bhaga degree rule.
const {getNavamsaRasiNumber} = require('./d1D60AnalysisService');
const SIGNS = {
  ta: ['மேஷம்','ரிஷபம்','மிதுனம்','கடகம்','சிம்மம்','கன்னி','துலாம்','விருச்சிகம்','தனுசு','மகரம்','கும்பம்','மீனம்'],
  en: ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],
};
const PUSHKARA = Object.freeze({fire:[7,9],earth:[3,5],air:[6,8],water:[1,3]});
const ELEMENTS = ['fire','earth','air','water','fire','earth','air','water','fire','earth','air','water'];
const PLANET_KEYS = new Set(['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu']);
function classify(body, language) {
  if (!Number.isFinite(body?.longitude)) throw new TypeError('Finite sidereal planet longitude required');
  const longitude = ((body.longitude % 360) + 360) % 360;
  const rasiNo = Math.floor(longitude / 30) + 1;
  const degreeInSign = longitude % 30;
  // Using the 108 equal 3°20' divisions, with the lower bound inclusive.
  const navamsaNumber = Math.min(9, Math.floor((degreeInSign / 30) * 9) + 1);
  const element = ELEMENTS[rasiNo-1];
  const qualifyingNavamsas = PUSHKARA[element];
  const isPushkara = qualifyingNavamsas.includes(navamsaNumber);
  const navamsaRasiNo = getNavamsaRasiNumber(longitude);
  return {
    key:body.key,name:body.name,rasiNo,rasi:SIGNS[language][rasiNo-1],
    longitude,degreeInSign,navamsaNumber,navamsaRasiNo,
    navamsaRasi:SIGNS[language][navamsaRasiNo-1],
    isPushkara,qualifyingNavamsas,
  };
}
function buildPushkaraNavamsa({planets,language='ta'}) {
  const lang = language === 'en' ? 'en' : 'ta';
  if (!Array.isArray(planets)) throw new TypeError('Planet list required');
  const evaluatedPlanets = planets.filter(p=>PLANET_KEYS.has(p.key)).map(p=>classify(p,lang));
  return {
    evaluated:true,
    name:lang === 'ta' ? 'புஷ்கர நவாம்சம்' : 'Pushkara Navamsa',
    method:'natal_rasi_two_pushkara_navamsa_segments',
    divisionDegrees:30/9,
    includedPlanetKeys:['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'],
    // Nodes are included as chart positions; Mandi/Gulika are intentionally not counted as planets.
    qualifyingPlanets:evaluatedPlanets.filter(p=>p.isPushkara),
    qualifyingCount:evaluatedPlanets.filter(p=>p.isPushkara).length,
    evaluatedPlanets,
  };
}
module.exports = {buildPushkaraNavamsa};

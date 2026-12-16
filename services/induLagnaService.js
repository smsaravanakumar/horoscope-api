'use strict';

// Indu (Dhana) Lagna: add Kala of the ninth sign lords from natal Lagna
// and natal Moon; count the sum modulo 12 inclusively from the Moon.
const SIGNS = {
  ta: ['மேஷம்','ரிஷபம்','மிதுனம்','கடகம்','சிம்மம்','கன்னி','துலாம்','விருச்சிகம்','தனுசு','மகரம்','கும்பம்','மீனம்'],
  en: ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],
};
const LORDS = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
const KALA = Object.freeze({sun:30,moon:16,mars:6,mercury:8,jupiter:10,venus:12,saturn:1});
const PLANETS = {
  ta: {sun:'சூரியன்',moon:'சந்திரன்',mars:'செவ்வாய்',mercury:'புதன்',jupiter:'குரு',venus:'சுக்கிரன்',saturn:'சனி'},
  en: {sun:'Sun',moon:'Moon',mars:'Mars',mercury:'Mercury',jupiter:'Jupiter',venus:'Venus',saturn:'Saturn'},
};
function signOf(body) {
  if (Number.isFinite(body?.longitude)) return Math.floor((((body.longitude % 360) + 360) % 360) / 30) + 1;
  if (Number.isInteger(body?.rasiNo) && body.rasiNo >= 1 && body.rasiNo <= 12) return body.rasiNo;
  throw new TypeError('Indu Lagna requires valid natal Lagna and Moon positions');
}
function ninthFrom(sign) { return ((sign + 7) % 12) + 1; }
function buildInduLagna({lagna, planets, language = 'ta'}) {
  const lang = language === 'en' ? 'en' : 'ta';
  const moon = planets?.find(p => p.key === 'moon');
  const lagnaRasiNo = signOf(lagna);
  const moonRasiNo = signOf(moon);
  const ninthFromLagna = ninthFrom(lagnaRasiNo);
  const ninthFromMoon = ninthFrom(moonRasiNo);
  const lordFromLagna = LORDS[ninthFromLagna - 1];
  const lordFromMoon = LORDS[ninthFromMoon - 1];
  const kalaSum = KALA[lordFromLagna] + KALA[lordFromMoon];
  const remainder = kalaSum % 12;
  const inclusiveCount = remainder === 0 ? 12 : remainder;
  const rasiNo = ((moonRasiNo + inclusiveCount - 2) % 12) + 1;
  return {
    evaluated:true,
    name:lang === 'ta' ? 'இந்து லக்னம்' : 'Indu Lagna',
    method:'ninth_lords_kala_count_from_moon_inclusive',
    lagnaRasiNo, moonRasiNo,
    ninthFromLagna:{rasiNo:ninthFromLagna,lordKey:lordFromLagna,lord:PLANETS[lang][lordFromLagna],kala:KALA[lordFromLagna]},
    ninthFromMoon:{rasiNo:ninthFromMoon,lordKey:lordFromMoon,lord:PLANETS[lang][lordFromMoon],kala:KALA[lordFromMoon]},
    kalaSum, remainder, inclusiveCount,
    rasiNo, rasi:SIGNS[lang][rasiNo-1],
  };
}
module.exports = {buildInduLagna};

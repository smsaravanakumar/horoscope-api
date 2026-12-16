'use strict';
// Additive analysis only. Sidereal positions, Lagna and current Dasha are supplied
// by the existing calculation services, never recalculated here.
const { buildHouseLords } = require('./astrologyService');
const { buildKarmaInterpretation } = require('./karmaInterpretationService');
const NAK_EN = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const NAK_TA = ['அஸ்வினி','பரணி','கிருத்திகை','ரோகிணி','மிருகசீரிஷம்','திருவாதிரை','புனர்பூசம்','பூசம்','ஆயில்யம்','மகம்','பூரம்','உத்திரம்','ஹஸ்தம்','சித்திரை','சுவாதி','விசாகம்','அனுஷம்','கேட்டை','மூலம்','பூராடம்','உத்திராடம்','திருவோணம்','அவிட்டம்','சதயம்','பூரட்டாதி','உத்திரட்டாதி','ரேவதி'];
// Reference rule set V1: exactly matches the first user-supplied 12-rasi table.
// A later reference conflicts on Scorpio (Anuradha versus Anuradha + Jyeshtha).
// Keep it explicit and flag it for client approval; do not silently alter it.
const RASI_KARMA_V1 = [[0],[4],[5],[8],[10],[12],[13],[16],[18,19,20],[22],[24],[25]];
const HOUSE_THEMES_EN = {1:'Self and wellbeing',2:'Family and finances',3:'Communication and siblings',4:'Home and mother',5:'Children and learning',6:'Work and obligations',7:'Partnerships',8:'Changes and shared resources',9:'Father, learning and values',10:'Profession',11:'Community and gains',12:'Expenses and travel'};
const HOUSE_THEMES_TA = {1:'தன் நலம்',2:'குடும்பம் மற்றும் பொருளாதாரம்',3:'தொடர்பு மற்றும் உடன்பிறந்தோர்',4:'தாய், வீடு, நிலம்',5:'குழந்தைகள் மற்றும் கல்வி',6:'வேலை மற்றும் கடமைகள்',7:'உறவுகள் மற்றும் தொழில் கூட்டாண்மை',8:'மாற்றங்கள்',9:'தந்தை, கல்வி, நெறிகள்',10:'தொழில்',11:'நட்புகள் மற்றும் வரவு',12:'செலவுகள் மற்றும் பயணம்'};
const VISIBLE_KEYS = new Set(['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu']);
const canonical = longitude => ((longitude % 360)+360)%360;
const nakIndex = longitude => Math.min(26, Math.floor(canonical(longitude)*27/360 + 1e-12));
const nakName = (i, language) => (language === 'en' ? NAK_EN : NAK_TA)[i];
function buildKarmaAnalysis({lagna,planets,dasha,language='ta'}) {
  if (!lagna || !Number.isFinite(lagna.longitude) || !Number.isInteger(lagna.rasiNo) || lagna.rasiNo<1 || lagna.rasiNo>12) throw new Error('Valid calculated Lagna is required');
  const moon = planets?.find(p=>p.key==='moon');
  if (!moon || !Number.isFinite(moon.longitude)) throw new Error('Calculated Moon longitude is required');
  const birthIndex=nakIndex(moon.longitude);
  const tenthIndex=(birthIndex+9)%27; // inclusive count: birth star is number 1
  const rasiIndices=RASI_KARMA_V1[moon.rasiNo-1];
  if(!rasiIndices) throw new Error('Calculated Moon sign is required');
  const lords=buildHouseLords(lagna,language);
  const occupancy=planets.filter(p=>VISIBLE_KEYS.has(p.key)&&Number.isFinite(p.longitude)).map(p=>{
    const idx=nakIndex(p.longitude);
    const house=((p.rasiNo-lagna.rasiNo+12)%12)+1;
    const ruledHouses=Object.values(lords).filter(h=>h.lord===p.name).map(h=>({house:h.house,theme:(language==='en'?HOUSE_THEMES_EN:HOUSE_THEMES_TA)[h.house]}));
    const inTenth=idx===tenthIndex;
    // Rasi-specific mapping applies only if planet is in the native's Moon sign.
    const inRasi=p.rasiNo===moon.rasiNo && rasiIndices.includes(idx);
    return {key:p.key,name:p.name,nakshatra:nakName(idx,language),nakshatraIndex:idx+1,pada:p.pada,rasi:p.rasi,longitude:p.longitude,house,houseTheme:(language==='en'?HOUSE_THEMES_EN:HOUSE_THEMES_TA)[house],ruledHouses,strength:p.strength,retrograde:p.retrograde,combust:p.combust,inTenthKarma:inTenth,inRasiKarma:inRasi};
  });
  const tenthPlanets=occupancy.filter(p=>p.inTenthKarma);
  const rasiPlanets=occupancy.filter(p=>p.inRasiKarma);
  return {
    method:'thirukanitha-existing-engine',ruleVersion:'rasi-karma-v1-pending-client-approval',
    summary:{birthNakshatra:nakName(birthIndex,language),birthNakshatraNumber:birthIndex+1,tenthKarmaNakshatra:nakName(tenthIndex,language),tenthKarmaNakshatraNumber:tenthIndex+1,moonRasi:moon.rasi,rasiKarmaNakshatras:rasiIndices.map(i=>nakName(i,language)),tenthPlanetCount:tenthPlanets.length,rasiPlanetCount:rasiPlanets.length},
    planetOccupancy:{tenthKarma:tenthPlanets,rasiKarma:rasiPlanets,allPlanets:occupancy},
    karmaInsights:buildKarmaInterpretation({lagna,planets,occupancy:{allPlanets:occupancy},language}),
    currentDasha:dasha?{dasha:dasha.currentDasha,bhukti:dasha.currentBhukti,birthDasha:dasha.birthDasha,birthBalance:dasha.birthBalance}:null,
    interpretation:tenthPlanets.length===0?(language==='en'?'No planet occupies the 10th Karma nakshatra; direct Dasha activation through natal occupancy is not indicated by this rule.':'10-வது கர்ம நட்சத்திரத்தில் கிரகச் சேர்க்கை இல்லை; எனவே இந்த விதியின்படி நேரடித் தசைக் கர்மப் பாதிப்பு முதன்மை அல்ல.'):(language==='en'?'One or more natal planets occupy the 10th Karma nakshatra. Review their associated life themes and Dasha periods; this is not a prediction of harm.':'10-வது கர்ம நட்சத்திரத்தில் கிரகச் சேர்க்கை உள்ளது. தொடர்புடைய வாழ்க்கைத் துறைகளையும் தசைக் காலங்களையும் ஆய்வு செய்யலாம்; இது தீமை நிகழும் என்ற உறுதியான கணிப்பு அல்ல.'),
    pending:{datedDashaBhuktiAntharam:'Not returned until validated dated schedule is available',preDashaWindow:'Pending dated schedule',dailyTaraAndTransit:'Pending validated daily calculation',remedyCalendar:'Pending validated Panchangam dates',riskScore:'Not computed from incomplete inputs'},
    advisory:language==='en'?'Traditional astrological interpretation only, not a prediction of death, illness, divorce or accidents.':'இவை பாரம்பரிய ஜோதிட விளக்கங்கள் மட்டுமே; இறப்பு, நோய், விவாகரத்து அல்லது விபத்து பற்றிய உறுதியான கணிப்புகள் அல்ல.'
  };
}
module.exports={buildKarmaAnalysis,nakIndex,NAK_EN,NAK_TA,RASI_KARMA_V1};

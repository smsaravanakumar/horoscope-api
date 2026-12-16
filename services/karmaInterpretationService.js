'use strict';
// K02: interpretation layer only. All astronomical positions, sign dignity,
// combustion, and lordships come from the existing enriched horoscope output.
const { buildPlanetaryTable } = require('./birthCalculationDetailsService');
const TA = {
  empty: 'இந்த ஜாதகத்தில் தேர்ந்தெடுக்கப்பட்ட கர்ம நட்சத்திரங்களில் பிறப்புக்கிரகச் சேர்க்கை இல்லை. இது மற்ற ஜாதக அம்சங்கள் பற்றிய முடிவு அல்ல.',
  intro: 'இவை பாரம்பரிய ஜோதிடக் குறியீடுகளின் அடிப்படையில் கவனிக்கக்கூடிய வாழ்க்கைத் துறைகள்; நிகழ்வுகளுக்கான உறுதியான கணிப்புகள் அல்ல.',
  supported: 'ஏற்கெனவே உள்ள திருக்கணித கணக்கீட்டிலிருந்து பெறப்பட்ட தரவுகள்.',
  missing: 'கணக்கிடப்பட்ட தரவு கிடைக்கவில்லை',
};
const EN = {
  empty: 'No natal planets occupy the selected Karma stars. This does not settle other chart factors.',
  intro: 'These are areas for reflection according to traditional astrological symbolism, not guaranteed predictions of events.',
  supported: 'Derived from existing Thirukanitha calculation outputs.',
  missing: 'Calculated data unavailable',
};
function strengthClass(strength) {
  const s=String(strength||'').toLowerCase();
  if(s.includes('உச்ச')||s.includes('exalt'))return 'exalted';
  if(s.includes('ஆட்சி')||s.includes('own sign'))return 'own';
  if(s.includes('நீச')||s.includes('debil'))return 'debilitated';
  if(s.includes('நிழல்')||s.includes('shadow'))return 'node';
  return 'normal';
}
function buildKarmaInterpretation({lagna,planets,occupancy,language='ta'}) {
  if (!lagna || !Array.isArray(planets) || !occupancy || !Array.isArray(occupancy.allPlanets)) {
    throw new Error('K02 requires calculated chart and K01 occupancy');
  }
  const labels=language==='en'?EN:TA;
  // Existing helper owns the Nakshatra-lord and natural sign relationship rules.
  const table=buildPlanetaryTable({lagna,planets,language});
  const byKey=new Map(table.map(p=>[p.key,p]));
  const rawByKey=new Map(planets.map(p=>[p.key,p]));
  const qualifying=occupancy.allPlanets.filter(p=>p.inTenthKarma||p.inRasiKarma);
  const findings=qualifying.map(p=>{
    const tableRow=byKey.get(p.key);
    const starLord=tableRow?.nakshatraLord||null;
    const lordPlanet=starLord?rawByKey.get(starLord.key):null;
    const lordHouse=lordPlanet&&Number.isInteger(lordPlanet.rasiNo)?((lordPlanet.rasiNo-lagna.rasiNo+12)%12)+1:null;
    const dignity=strengthClass(p.strength);
    const factors=[{code:'dignity',value:dignity,source:'existing-enriched-planets'}];
    if(p.combust===true)factors.push({code:'combust',value:true,source:'existing-enriched-planets'});
    if(p.retrograde===true)factors.push({code:'retrograde',value:true,source:'existing-enriched-planets'});
    if(starLord)factors.push({code:'nakshatra_lord',value:starLord.key,source:'existing-planetary-table'});
    const areas=[...new Map([...(p.ruledHouses||[]),{house:p.house,theme:p.houseTheme}].filter(v=>Number.isInteger(v.house)).map(v=>[v.house,v])).values()];
    const name=p.name;
    const phrase=language==='en'
      ? `${name} occupies ${p.nakshatra}. Consider the themes of houses ${areas.map(v=>v.house).join(', ')} with attention to the planet's full chart context; this placement does not establish harm.`
      : `${name} ${p.nakshatra} நட்சத்திரத்தில் உள்ளது. ${areas.map(v=>v.house).join(', ')}-ஆம் பாவத் துறைகளை முழு ஜாதக அமைப்புடன் இணைத்து கவனிக்கலாம்; இதனால் தீமை உறுதியாகும் என்று பொருள் இல்லை.`;
    return {
      planetKey:p.key,planetName:name,
      karmaMatches:[...(p.inTenthKarma?['tenth']:[]),...(p.inRasiKarma?['rasi']:[])],
      natal:{nakshatra:p.nakshatra,pada:p.pada,longitude:p.longitude,rasi:p.rasi,house:p.house,ruledHouses:p.ruledHouses||[]},
      strength:{label:p.strength||null,classification:dignity,combust:p.combust===true,retrograde:p.retrograde===true,relationship:tableRow?.relationship||null,qualifiers:factors},
      nakshatraLord:starLord?{...starLord,foundInChart:Boolean(lordPlanet),rasi:lordPlanet?.rasi||null,house:lordHouse,strength:lordPlanet?.strength||null,combust:lordPlanet?.combust===true}:null,
      lifeAreas:areas,interpretation:phrase,
      caveat:language==='en'?'No event or risk severity is inferred from these factors alone.':'இந்தக் காரணிகளை மட்டுமே கொண்டு நிகழ்வு அல்லது பாதிப்பின் தீவிரம் கணிக்கப்படவில்லை.'
    };
  });
  return {
    version:'karma-k02-v1',method:'reuse-existing-thirukanitha-planetary-table',
    interpretationPolicy:'non-deterministic-traditional',
    planetFindings:findings,
    summary:{matchedPlanetCount:findings.length,matchedPlanets:findings.map(p=>p.planetKey),lifeAreas:[...new Map(findings.flatMap(p=>p.lifeAreas).map(v=>[v.house,v])).values()].sort((a,b)=>a.house-b.house)},
    explanation:findings.length?labels.intro:labels.empty,
    dataProvenance:labels.supported,
    limitations:{dashaTrigger:'K03 requires validated dated Dasha/Bhukti/Antharam intervals',transit:'K04 requires dated transit analysis',severity:'No Low/Moderate/High assessment until client-approved weighting and validated data'}
  };
}
module.exports={buildKarmaInterpretation,strengthClass};

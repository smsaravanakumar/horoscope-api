'use strict';
const { buildCurrentGocharam }=require('./gocharamService');
const { nakIndex,NAK_TA,NAK_EN }=require('./karmaAnalysisService');
// Tara groups are traditional descriptive labels, not outcome forecasts.
const TARA_TA=['ஜென்ம','சம்பத்து','விபத்து','க்ஷேமம்','பிரத்தியக்','சாதகம்','நைதனம்','மைத்திரம்','பரம மைத்திரம்'];
const TARA_EN=['Janma','Sampat','Vipat','Kshema','Pratyak','Sadhaka','Naidhana','Maitra','Parama Maitra'];
function buildKarmaTransit({birthNakshatraNumber,tenthKarmaNakshatraNumber,latitude,longitude,place='',language='ta',asOf=new Date()}) {
  if(!Number.isInteger(birthNakshatraNumber)||birthNakshatraNumber<1||birthNakshatraNumber>27)return {evaluated:false,reason:'invalid_birth_star'};
  if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||!(asOf instanceof Date)||!Number.isFinite(asOf.getTime()))return {evaluated:false,reason:'invalid_transit_inputs'};
  const transit=buildCurrentGocharam({date:asOf,latitude,longitude,place,language});
  const moon=transit.planets.find(p=>p.key==='moon');
  if(!moon||!Number.isFinite(moon.longitude))return {evaluated:false,reason:'missing_transit_moon'};
  const index=nakIndex(moon.longitude), distance=(index-(birthNakshatraNumber-1)+27)%27+1;
  const taraIndex=(distance-1)%9;
  const selected=(language==='en'?NAK_EN:NAK_TA);
  const major=['saturn','rahu','ketu'].map(key=>transit.planets.find(p=>p.key===key)).filter(Boolean).map(p=>({planetKey:p.key,planetName:p.name,rasi:p.rasi,nakshatra:p.nakshatra,longitude:p.longitude}));
  return {evaluated:true,asOfUtc:asOf.toISOString(),method:'existing-current-gocharam-service',
    moon:{nakshatra:selected[index],nakshatraNumber:index+1,pada:moon.pada,rasi:moon.rasi},
    tara:{inclusiveDistance:distance,groupIndex:taraIndex+1,name:(language==='en'?TARA_EN:TARA_TA)[taraIndex]},
    inTenthKarmaNakshatra:index+1===tenthKarmaNakshatraNumber,
    selectedTransits:major,
    remedySuggestions:language==='en'?['Optional charitable food support','Optional education support','Optional temple worship according to personal tradition']:['விருப்பப்பட்டால் அன்னதானம்','விருப்பப்பட்டால் கல்வி உதவி','தனிப்பட்ட மரபின்படி விருப்பப்பட்டால் ஆலய வழிபாடு'],
    calendar:{evaluated:false,reason:'Amavasai, Tamil month start, Vyatipata and Vaidhriti dates require validated Panchangam calendar; none are inferred here'},
    limitation:'Tara and transit descriptions are traditional symbolism, not predictions of events.'};
}
module.exports={buildKarmaTransit};

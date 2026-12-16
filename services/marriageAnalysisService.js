'use strict';
const {buildHouseLords}=require('./astrologyService');
const {nakIndex,NAK_TA,NAK_EN}=require('./karmaAnalysisService');
const RELATED=['venus','jupiter','saturn','mars','rahu','ketu','moon','mercury'];
const HOUSE_THEME={ta:{2:'குடும்பம்',5:'உறவு மற்றும் பிள்ளைகள்',7:'திருமணம் / கூட்டாண்மை',8:'கூட்டு வளங்கள்',12:'தனிப்பட்ட வாழ்க்கை'},en:{2:'Family',5:'Romance and children',7:'Marriage / partnership',8:'Shared resources',12:'Private life'}};
function describeChart({lagna,planets,language='ta'}) {
 if(!lagna||!Number.isInteger(lagna.rasiNo)||!Array.isArray(planets))throw Error('Valid calculated chart required');
 const lordMap=buildHouseLords(lagna,language);
 const seventh=Object.values(lordMap).find(v=>v.house===7);
 const seventhLord=planets.find(p=>p.name===seventh?.lord);
 const candidates=planets.filter(p=>RELATED.includes(p.key)).map(p=>({key:p.key,name:p.name,house:Number.isInteger(p.rasiNo)?((p.rasiNo-lagna.rasiNo+12)%12)+1:null,rasi:p.rasi,nakshatra:p.nakshatra,retrograde:p.retrograde===true,combust:p.combust===true,strength:p.strength||null}));
 return {lagna:lagna.rasi,seventhHouse:{rasiNo:((lagna.rasiNo+5)%12)+1,lord:seventh?.lord||null,lordPlacement:seventhLord?{key:seventhLord.key,house:((seventhLord.rasiNo-lagna.rasiNo+12)%12)+1,rasi:seventhLord.rasi}:null},
   seventhHousePlanets:candidates.filter(p=>p.house===7),consideredPlanets:candidates,
   focusHouses:[2,5,7,8,12].map(h=>({house:h,theme:HOUSE_THEME[language][h],occupants:candidates.filter(p=>p.house===h).map(p=>p.name)})),
   interpretation:language==='en'?'These are traditional planetary associations for relationship reflection, not a prediction that marriage or separation will occur.':'இவை திருமண வாழ்க்கையைப் பற்றிய பாரம்பரிய கிரகக் குறிப்புகள் மட்டுமே; திருமணம் அல்லது பிரிவு நிகழ்வதற்கான உறுதியான கணிப்புகள் அல்ல.'};
}
function buildMarriageObservations(chart, language='ta') {
  const inHouse=house=>chart.consideredPlanets.filter(p=>p.house===house);
  const seventhLord=chart.seventhHouse.lordPlacement;
  const seventhHouseOccupied=inHouse(7);
  const partnerRelated=['venus','jupiter','saturn','mars','rahu','ketu'];
  const significant=chart.consideredPlanets.filter(p=>partnerRelated.includes(p.key));
  return {
    version:'observable-chart-factors-v1',
    seventhLordHouse:seventhLord?.house??null,
    seventhHouseOccupants:seventhHouseOccupied.map(p=>({key:p.key,name:p.name})),
    significantPlanetPositions:significant.map(p=>({key:p.key,name:p.name,house:p.house,rasi:p.rasi,nakshatra:p.nakshatra})),
    // Explicit input facts: not prescriptive Nadi combinations or outcome forecasts.
    evidence:[
      {code:'seventh_lord_placement',house:seventhLord?.house??null,verified:seventhLord?.house!=null},
      {code:'seventh_house_occupancy',count:seventhHouseOccupied.length,verified:true},
      {code:'family_house_occupancy',count:inHouse(2).length,verified:true},
      {code:'relationship_house_occupancy',count:inHouse(5).length,verified:true},
      {code:'shared_resources_house_occupancy',count:inHouse(8).length,verified:true}
    ],
    interpretation:language==='en'?'These are observed positions for later review under approved Nadi rules, not a marriage or separation verdict.':'இவை அங்கீகரிக்கப்பட்ட நாடி விதிகளுடன் பின்னர் ஒப்பிட வேண்டிய கிரக நிலைகள் மட்டுமே; திருமணம் அல்லது பிரிவு குறித்த முடிவு அல்ல.'
  };
}
function compareNakshatras(a,b,language='ta') {
 const moonA=a.find(p=>p.key==='moon'),moonB=b.find(p=>p.key==='moon');
 if(!Number.isFinite(moonA?.longitude)||!Number.isFinite(moonB?.longitude))return {evaluated:false,reason:'missing_moon_positions'};
 const ia=nakIndex(moonA.longitude),ib=nakIndex(moonB.longitude);
 const signA=Math.floor((((moonA.longitude%360)+360)%360)/30)+1, signB=Math.floor((((moonB.longitude%360)+360)%360)/30)+1;
 return {evaluated:true,method:'basic-birth-star-distance-only',first:{number:ia+1,name:(language==='en'?NAK_EN:NAK_TA)[ia]},second:{number:ib+1,name:(language==='en'?NAK_EN:NAK_TA)[ib]},firstToSecondInclusive:(ib-ia+27)%27+1,secondToFirstInclusive:(ia-ib+27)%27+1,moonRasi:{first:signA,second:signB,firstToSecondInclusive:(signB-signA+12)%12+1,secondToFirstInclusive:(signA-signB+12)%12+1},
   fullPorutham:{evaluated:false,reason:'Ten-porutham scoring, dosha weighting and client rule approval not available'},
   conclusion:'No marriage suitability or incompatibility verdict is issued from this star distance alone.'};
}
function buildMarriageAnalysis({lagna,planets,language='ta',partner=null}) {
 const person=describeChart({lagna,planets,language});
 return {version:'marriage-nadi-k06-v1',method:'existing-thirukanitha-chart',ruleStatus:'provisional-interpretation-only',person,marriageObservations:buildMarriageObservations(person,language),
   compatibility:partner?compareNakshatras(planets,partner.planets,language):{evaluated:false,reason:'partner_chart_not_provided'},
   nadiRuleAssessment:{evaluated:false,reason:'The client Nadi marriage-life combinations have not been approved as executable rules; no separation or gender-based verdict is produced'},
   advisory:language==='en'?'A cultural interpretation, not evidence of marital outcomes.':'பண்பாட்டுச் சார்ந்த ஜோதிட விளக்கம் மட்டுமே; திருமண வாழ்க்கை குறித்த உறுதியான முடிவல்ல.'};
}
module.exports={buildMarriageAnalysis,describeChart,compareNakshatras,buildMarriageObservations};

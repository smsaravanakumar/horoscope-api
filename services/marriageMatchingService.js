'use strict';
// Additive, named Tamil 10-porutham profile. Rules vary by family/panchangam;
// return raw evidence, a rule version and no marriage suitability verdict.
// Data sources documented in MARRIAGE_MATCHING_API_README.md.
const {nakIndex,NAK_EN,NAK_TA}=require('./karmaAnalysisService');
const {buildSouthIndianChart,buildNavamsaChart}=require('./astrologyService');
const {calculateDasha}=require('./dashaService');
const {buildDashaTimeline}=require('./birthCalculationDetailsService');
const GANA=['deva','manushya','rakshasa','manushya','deva','manushya','deva','deva','rakshasa','rakshasa','manushya','manushya','deva','rakshasa','deva','rakshasa','deva','rakshasa','rakshasa','manushya','manushya','deva','rakshasa','rakshasa','manushya','manushya','deva'];
const YONI=['horse','elephant','sheep','serpent','serpent','dog','cat','sheep','cat','rat','rat','cow','buffalo','tiger','buffalo','tiger','deer','deer','dog','monkey','mongoose','monkey','lion','horse','lion','cow','elephant'];
const NADI=['aadi','madhya','antya','antya','madhya','aadi','aadi','madhya','antya','antya','madhya','aadi','aadi','madhya','antya','antya','madhya','aadi','aadi','madhya','antya','antya','madhya','aadi','aadi','madhya','antya'];
const RAJJU=[['siro',[5,14,23]],['kantha',[4,6,13,15,22,24]],['nabhi',[3,7,12,16,21,25]],['kati',[2,8,11,17,20,26]],['pada',[1,9,10,18,19,27]]];
const VEDHA=[[1,18],[2,17],[3,16],[4,15],[6,22],[7,21],[8,20],[9,19],[10,27],[11,26],[12,25],[13,24],[5,14],[5,23],[14,23]];
const ENEMY_YONI=[['horse','buffalo'],['elephant','lion'],['sheep','monkey'],['serpent','mongoose'],['dog','deer'],['cat','rat'],['cow','tiger']];
const LORD=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
const FRIENDS={sun:['moon','mars','jupiter'],moon:['sun','mercury'],mars:['sun','moon','jupiter'],mercury:['sun','venus'],jupiter:['sun','moon','mars'],venus:['mercury','saturn'],saturn:['mercury','venus']};
const ENEMIES={sun:['venus','saturn'],moon:[],mars:['mercury'],mercury:['moon'],jupiter:['mercury','venus'],venus:['sun','moon'],saturn:['sun','moon','mars']};
const VASYA={1:[5,8],2:[4,7],3:[6],4:[8,9],5:[7],6:[12,3],7:[10,6],8:[4],9:[12],10:[1,11],11:[1],12:[10]};
const LABELS={dina:['தினப் பொருத்தம்','Dina'],gana:['கணப் பொருத்தம்','Gana'],mahendra:['மகேந்திரப் பொருத்தம்','Mahendra'],streeDeergha:['ஸ்திரீ தீர்க்கம்','Stree Deergha'],yoni:['யோனிப் பொருத்தம்','Yoni'],rasi:['ராசிப் பொருத்தம்','Rasi'],rasiAdhipathi:['ராசி அதிபதி பொருத்தம்','Rasi Adhipathi'],vasya:['வசியப் பொருத்தம்','Vasya'],rajju:['ரஜ்ஜுப் பொருத்தம்','Rajju'],vedha:['வேதைப் பொருத்தம்','Vedha'],nadi:['நாடிப் பொருத்தம்','Nadi'],vriksha:['விருட்சப் பொருத்தம்','Vriksha']};
const PAIR=(pairs,a,b)=>pairs.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
const inclusive=(a,b,mod)=>(b-a+mod)%mod+1;
const rajju=i=>RAJJU.find(([_,stars])=>stars.includes(i+1))?.[0];
function moonFacts(chart,language){
 const moon=chart.planets?.find(p=>p.key==='moon');
 if(!Number.isFinite(moon?.longitude)||!Number.isInteger(moon.rasiNo)||moon.rasiNo<1||moon.rasiNo>12)throw Error('Valid calculated Moon is required');
 const index=nakIndex(moon.longitude);
 return {index,number:index+1,nakshatra:(language==='en'?NAK_EN:NAK_TA)[index],rasiNo:moon.rasiNo,rasi:moon.rasi,pada:Math.floor((moon.longitude%(360/27))/((360/27)/4))+1,gana:GANA[index],yoni:YONI[index],nadi:NADI[index],rajju:rajju(index),lord:LORD[moon.rasiNo-1]};
}
function buildPorutham(bride,groom,language='ta'){
 const b=moonFacts(bride,language),g=moonFacts(groom,language);
 const starCount=inclusive(b.index,g.index,27),rasiCount=inclusive(b.rasiNo,g.rasiNo,12), remainder=starCount%9;
 const results=[];
 function add(id,status,reason,detail){const [ta,en]=LABELS[id];results.push({id,name:language==='en'?en:ta,nameTa:ta,nameEn:en,status,matched:status==='match'?true:status==='no_match'?false:null,reason,detail});}
 add('dina',[2,4,6,8,0].includes(remainder)?'match':'no_match','tara_remainder',{starCount,remainder});
 add('gana',b.gana===g.gana?'match':b.gana==='rakshasa'||g.gana==='rakshasa'?'no_match':'partial','gana_pair',{bride:b.gana,groom:g.gana});
 add('mahendra',[4,7,10,13,16,19,22,25].includes(starCount)?'match':'no_match','star_count',{starCount});
 add('streeDeergha',starCount>=13?'match':starCount>=7?'partial':'no_match','inclusive_star_count',{starCount});
 add('yoni',b.yoni===g.yoni?'match':PAIR(ENEMY_YONI,b.yoni,g.yoni)?'no_match':'partial','yoni_animal_pair',{bride:b.yoni,groom:g.yoni});
 add('rasi',[1,3,4,7,10,11].includes(rasiCount)?'match':rasiCount===9?'partial':'no_match','inclusive_moon_rasi_count',{rasiCount});
 const lordStatus=b.lord===g.lord?'match':ENEMIES[b.lord]?.includes(g.lord)||ENEMIES[g.lord]?.includes(b.lord)?'no_match':FRIENDS[b.lord]?.includes(g.lord)&&FRIENDS[g.lord]?.includes(b.lord)?'match':'partial';
 add('rasiAdhipathi',lordStatus,'natural_lord_relation',{bride:b.lord,groom:g.lord});
 add('vasya',VASYA[b.rasiNo].includes(g.rasiNo)||VASYA[g.rasiNo].includes(b.rasiNo)?'match':'no_match','moon_sign_vasya',{bride:b.rasiNo,groom:g.rasiNo});
 add('rajju',b.rajju===g.rajju?'no_match':'match','rajju_group',{bride:b.rajju,groom:g.rajju});
 add('vedha',PAIR(VEDHA,b.number,g.number)?'no_match':'match','vedha_star_pair',{bride:b.number,groom:g.number});
 add('nadi',b.nadi===g.nadi?'no_match':'match','nadi_group_strict_no_exceptions',{bride:b.nadi,groom:g.nadi});
 // Reference 12th row Vriksha has no client-approved mapping. Do not manufacture a result.
 add('vriksha','not_evaluated','client_rule_mapping_required',{brideStar:b.number,groomStar:g.number});
 const evaluated=results.filter(x=>x.status!=='not_evaluated');
 return {ruleProfile:'tamil-twelve-porutham-provisional-v1',ruleApproval:'pending-client-review',bride:b,groom:g,starCount,rasiCount,results,summary:{total:12,evaluated:evaluated.length,matched:evaluated.filter(x=>x.status==='match').length,partial:evaluated.filter(x=>x.status==='partial').length,notMatched:evaluated.filter(x=>x.status==='no_match').length,notEvaluated:12-evaluated.length,finalVerdict:null},note:language==='en'?'Traditions differ. This is a transparent preliminary comparison, not a marriage recommendation; Vriksha remains pending approved rules.':'பாரம்பரிய விதிகளில் வேறுபாடுகள் உள்ளன. இது ஆரம்ப நிலைப் பொருத்த ஒப்பீடு மட்டுமே; திருமண முடிவு அல்ல. விருட்ச விதிக்கு ஒப்புதல் தேவை.'};
}
// Reuse the *existing* current Vimshottari Dasha start and planet-year convention.
const ORDER=['ketu','venus','sun','moon','mars','rahu','jupiter','saturn','mercury'];
const YEARS={ketu:7,venus:20,sun:6,moon:10,mars:7,rahu:18,jupiter:16,saturn:19,mercury:17};
const NAMES={en:{ketu:'Ketu',venus:'Venus',sun:'Sun',moon:'Moon',mars:'Mars',rahu:'Rahu',jupiter:'Jupiter',saturn:'Saturn',mercury:'Mercury'},ta:{ketu:'கேது',venus:'சுக்கிரன்',sun:'சூரியன்',moon:'சந்திரன்',mars:'செவ்வாய்',rahu:'ராகு',jupiter:'குரு',saturn:'சனி',mercury:'புதன்'}};
function dashaDetails(chart,birthDate,asOf,language){
 const moon=chart.planets.find(p=>p.key==='moon');const base=calculateDasha({moonLongitude:moon.longitude,birthDate,currentDate:asOf,language});
 const timeline=buildDashaTimeline({birthDate,moon,dasha:base,language,currentDate:asOf});
 const active=timeline.currentDasha;const start=new Date(active.startIsoUtc).getTime(),end=new Date(active.endIsoUtc).getTime();
 const lordIndex=ORDER.indexOf(active.key);let cursor=start;
 const bhuktiPeriods=Array.from({length:9},(_,i)=>{
  const key=ORDER[(lordIndex+i)%9],next=i===8?end:Math.min(end,cursor+(end-start)*YEARS[key]/120);
  const row={key,name:NAMES[language][key],startIsoUtc:new Date(cursor).toISOString(),endIsoUtc:new Date(next).toISOString(),active:asOf.getTime()>=cursor&&asOf.getTime()<next};cursor=next;return row;
 });
 return {birthDasha:base.birthDasha,birthBalance:base.birthBalance,currentDasha:active,currentBhukti:timeline.currentBhukti,currentAntaram:timeline.currentAntaram,bhuktiPeriods,convention:'existing-vimshottari-365.25-day-year',asOfUtc:asOf.toISOString()};
}
function personView(input,chart,instant,asOf,language){
 const facts=moonFacts(chart,language);
 return {name:String(input.name||'').trim(),birthDate:input.birthDate,birthTime:input.birthTime,place:input.place,moon:{nakshatra:facts.nakshatra,nakshatraNumber:facts.number,pada:facts.pada,rasi:facts.rasi,rasiNo:facts.rasiNo},lagna:chart.lagna,planets:chart.planets,charts:{rasi:buildSouthIndianChart(chart),navamsa:buildNavamsaChart(chart)},dasha:dashaDetails(chart,instant,asOf,language),calculation:chart.calculation};
}
module.exports={buildPorutham,personView,moonFacts};

'use strict';
/** ONLY the rules transcribed from the client-supplied Tamil Nadi marriage image.
 * A 'தொடர்பு' or 'இடையில்' is not defined geometrically by that image.
 * Hence these are evaluated from explicitly supplied, chart-verified relationship
 * evidence; we do NOT guess aspects, angular orbs, or planetary-between arcs.
 */
const PLANETS = new Set(['venus','mars','jupiter','saturn','ketu','rahu','mercury']);
const WORDS = {venus:'சுக்கிரன்',mars:'செவ்வாய்',jupiter:'குரு',saturn:'சனி',ketu:'கேது',rahu:'ராகு',mercury:'புதன்'};
const RULES = Object.freeze([
  {id:'M01',section:'male',any:[['venus','jupiter'],['venus','saturn']],effect:'நிச்சயம் திருமணமாகும்'},
  {id:'M02',section:'male',all:[['venus','jupiter']],effect:'இளம் வயதில் திருமணம்'},
  {id:'M03',section:'male',all:[['venus','saturn']],effect:'தாமத திருமணம்'},
  {id:'M04',section:'male',all:[['ketu','venus']],effect:'திருமணத்திற்கு தடைகள்; திருமணம் நடந்திருந்தால் மனைவியுடன் கருத்து வேறுபாடு',guruReconciliation:true},
  {id:'M05',section:'male',all:[['rahu','venus']],effect:'தாமத திருமணம் அல்லது திருமணம் நடக்காது; திருமணமாகி இருந்தால் மனைவி உண்மையாக இருக்க மாட்டார்'},
  {id:'F01',section:'female',any:[['mars','jupiter'],['mars','saturn']],effect:'நிச்சயம் திருமணமாகும்'},
  {id:'F02',section:'female',all:[['mars','jupiter']],effect:'இளம் வயதில் திருமணம்'},
  {id:'F03',section:'female',all:[['mars','saturn']],effect:'தாமத திருமணம்'},
  {id:'F04',section:'female',all:[['ketu','mars']],effect:'திருமணத்திற்கு தடைகள்; திருமணம் நடந்திருந்தால் மனைவியுடன் கருத்து வேறுபாடு',guruReconciliation:true},
  {id:'F05',section:'female',all:[['rahu','mars']],effect:'தாமத திருமணம் அல்லது திருமணம் நடக்காது; திருமணமாகி இருந்தால் மனைவி உண்மையாக இருக்க மாட்டார்'},
  {id:'S01',section:'separation',all:[['venus','ketu'],['venus','mars']],effect:'விவாகரத்து அல்லது பிரிவு',guruReconciliation:true},
  {id:'S02',section:'separation',all:[['mercury','ketu'],['mercury','mars']],effect:'விவாகரத்து / பிரிவு'},
  {id:'S03',section:'separation',all:[['venus','rahu'],['venus','mars']],effect:'மகிழ்ச்சியற்ற திருமண வாழ்க்கை'},
  {id:'S04',section:'separation',between:['ketu','venus','mars'],effect:'பிரிவு உண்டாகும்'},
  {id:'S05',section:'separation',between:['ketu','venus','jupiter'],effect:'பிரிவு உண்டாகும்'},
  {id:'S06',section:'separation',between:['ketu','venus','saturn'],effect:'பிரிவு உண்டாகும்'}
]);
function pair(a,b){return [a,b].sort().join(':');}
function verifyEvidence(relations,between){
 if(!Array.isArray(relations)||!Array.isArray(between))throw new TypeError('relations and between must be arrays');
 const pairs = new Set(); const betweenSet = new Set();
 for(const rel of relations){
   if(!Array.isArray(rel)||rel.length!==2||rel.some(p=>!PLANETS.has(p))||rel[0]===rel[1])throw new TypeError('Each relation must be a pair of supported planet keys');
   pairs.add(pair(rel[0],rel[1]));
 }
 for(const b of between){
   if(!Array.isArray(b)||b.length!==3||b.some(p=>!PLANETS.has(p))||new Set(b).size!==3||b[0]!=='ketu'||b[1]!=='venus'||!['mars','jupiter','saturn'].includes(b[2]))throw new TypeError('Each between entry must be ["ketu","venus","mars|jupiter|saturn"]');
   betweenSet.add(b.join(':'));
 }
 return {pairs,betweenSet};
}
function evaluateMarriageImageRules({gender,relations=[],between=[],planets=[]}){
 if(!['male','female'].includes(gender))throw new TypeError('gender must be male or female');
 const evidence=verifyEvidence(relations,between);
 const planetKeys = new Set(planets.map(p=>p.key));
 if(planetKeys.size && [...evidence.pairs].some(p=>p.split(':').some(key=>!planetKeys.has(key))))throw new TypeError('Relationship evidence references a planet missing from calculated chart');
 const matched=[];
 for(const rule of RULES){
  if(rule.section!==gender&&rule.section!=='separation')continue;
  const ok=rule.between?evidence.betweenSet.has(rule.between.join(':')):
    rule.any?rule.any.some(([a,b])=>evidence.pairs.has(pair(a,b))):rule.all.every(([a,b])=>evidence.pairs.has(pair(a,b)));
  if(!ok)continue;
  const item={ruleId:rule.id,section:rule.section,formulaTa: rule.between?`கேது ${WORDS[rule.between[1]]}, ${WORDS[rule.between[2]]} இடையில்`:
   (rule.any||rule.all).map(([a,b])=>`${WORDS[a]} — ${WORDS[b]} தொடர்பு`).join(rule.any?' அல்லது ':' மற்றும் '),effectFromImageTa:rule.effect};
  if(rule.guruReconciliation){
    // Image says 'இங்கு குருவின் தொடர்பு இருந்தால் சமாதானம் ஏற்படும்',
    // but does not specify which member of the combination Jupiter must touch.
    item.guruNoteFromImageTa='இங்கு குருவின் தொடர்பு இருந்தால் சமாதானம் ஏற்படும்';
    item.guruContactStatus='not_evaluated_unspecified_target_in_source';
  }
  matched.push(item);
 }
 return {version:'client-image-marriage-nadi-v1',source:'client-supplied Tamil image only',gender,
  evaluated:(relations.length>0||between.length>0),relationshipEvidence:'explicit-supplied-only',matchedRules:matched,
  matchedCount:matched.length,
  notEvaluated:'Planetary contact/aspect and Ketu-between geometry are not defined in the image; no relations are inferred from birth longitudes.',
  advisory:'படத்தில் உள்ள பாரம்பரிய நாடி விதிகளின் உரை மட்டுமே; திருமணம், பிரிவு அல்லது ஒருவர் உண்மையாக இருப்பது பற்றிய நிரூபிக்கப்பட்ட கணிப்பு அல்ல.'};
}
module.exports={RULES,evaluateMarriageImageRules};

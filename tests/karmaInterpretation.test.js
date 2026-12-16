'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {buildKarmaAnalysis}=require('../services/karmaAnalysisService');
const {strengthClass}=require('../services/karmaInterpretationService');
const mk=(key,longitude,rasiNo,name,strength='Normal',combust=false)=>({key,longitude,rasiNo,rasi:name,name,pada:1,strength,combust,retrograde:false});
const lagna={key:'lagna',longitude:35,rasiNo:2,name:'Lagna',rasi:'Taurus'};
test('K02: no matching occupancy has empty findings and keeps K01 fields',()=>{
 const a=buildKarmaAnalysis({lagna,planets:[mk('moon',20,1,'Moon')],language:'en'});
 assert.equal(a.summary.birthNakshatraNumber,2);
 assert.equal(a.karmaInsights.summary.matchedPlanetCount,0);
 assert.deepEqual(a.karmaInsights.planetFindings,[]);
});
test('K02: matching planet reuses Nakshatra lord, ownership, dignity, combustion',()=>{
 const a=buildKarmaAnalysis({lagna,planets:[mk('moon',20,1,'Moon'),mk('sun',135,5,'Sun','Exalted',true),mk('venus',55,2,'Venus')],language:'en'});
 const sun=a.karmaInsights.planetFindings.find(p=>p.planetKey==='sun');
 assert.ok(sun);assert.deepEqual(sun.karmaMatches,['tenth']);
 assert.equal(sun.nakshatraLord.key,'venus');
 assert.equal(sun.nakshatraLord.foundInChart,true);
 assert.equal(sun.strength.classification,'exalted');
 assert.equal(sun.strength.combust,true);
 assert.deepEqual(sun.natal.ruledHouses.map(h=>h.house),[4]);
});
test('K02: selected Rasi Karma planet and house themes without severity prediction',()=>{
 const a=buildKarmaAnalysis({lagna,planets:[mk('moon',155,6,'Moon'),mk('saturn',172,6,'Saturn','Normal')],language:'en'});
 const s=a.karmaInsights.planetFindings.find(p=>p.planetKey==='saturn');
 assert.ok(s);assert.ok(s.karmaMatches.includes('rasi'));
 assert.deepEqual(s.natal.ruledHouses.map(h=>h.house),[9,10]);
 assert.match(s.caveat,/No event/);
 assert.match(a.karmaInsights.limitations.severity,/No Low/);
});
test('K02: strength classifications match existing enriched labels',()=>{
 assert.equal(strengthClass('உச்சம்'),'exalted');
 assert.equal(strengthClass('Own Sign'),'own');
 assert.equal(strengthClass('நீசம்'),'debilitated');
 assert.equal(strengthClass('நிழல் கிரகம்'),'node');
});

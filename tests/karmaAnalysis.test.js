const test=require('node:test');const assert=require('node:assert/strict');
const {buildKarmaAnalysis,nakIndex}=require('../services/karmaAnalysisService');
const mk=(key,index,rasiNo,name)=>({key,name,longitude:index*(360/27)+0.1,rasiNo,rasi:'test',pada:1,strength:'normal',retrograde:false,combust:false});
const lagna={longitude:32,rasiNo:2};
test('inclusive tenth star: Bharani (2) -> Purva Phalguni (11)',()=>{const p=[mk('moon',1,1,'Moon'),mk('sun',10,5,'Sun')];const a=buildKarmaAnalysis({lagna,planets:p,language:'en'});assert.equal(a.summary.tenthKarmaNakshatra,'Purva Phalguni');assert.equal(a.planetOccupancy.tenthKarma[0].key,'sun');assert.deepEqual(a.planetOccupancy.tenthKarma[0].ruledHouses.map(h=>h.house),[4]);});
test('wrap-around and absence message',()=>{const p=[mk('moon',26,12,'Moon')];const a=buildKarmaAnalysis({lagna,planets:p,language:'en'});assert.equal(a.summary.tenthKarmaNakshatra,'Ashlesha');assert.equal(a.summary.tenthPlanetCount,0);assert.match(a.interpretation,/No planet/);});
test('rasi occupancy requires matching sign, not only matching nakshatra number',()=>{const p=[mk('moon',1,1,'Moon'),mk('sun',0,1,'Sun'),mk('jupiter',0,9,'Jupiter')];const a=buildKarmaAnalysis({lagna,planets:p,language:'en'});assert.deepEqual(a.planetOccupancy.rasiKarma.map(p=>p.key),['sun']);});
test('nakshatra boundary',()=>{assert.equal(nakIndex(0),0);assert.equal(nakIndex((360/27)-1e-6),0);assert.equal(nakIndex(360/27),1);assert.equal(nakIndex(359.999999),26);});

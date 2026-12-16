'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Module=require('node:module');
const old=Module._load;
Module._load=function(id,parent,isMain){if(id==='astronomy-engine')return {Body:{Sun:'Sun',Moon:'Moon',Mercury:'Mercury',Venus:'Venus',Mars:'Mars',Jupiter:'Jupiter',Saturn:'Saturn'}};return old.apply(this,arguments);};
const {buildKarmaRemedyCalendar,classifyPanchangaDay}=require('../services/karmaRemedyCalendarService');
const {buildMarriageAnalysis,compareNakshatras}=require('../services/marriageAnalysisService');
const {buildKarmaTimeline}=require('../services/karmaTimelineService');
Module._load=old;
const dummy=(tithi,yoga,day)=>({tithi:{number:tithi,name:'Tithi'},panchangaYoga:{number:yoga,name:'Yoga'},tamilDate:{day,text:'Tamil '+day}});
test('K04 classifies four supported Panchangam events without guessing',()=>{
 assert.deepEqual(classifyPanchangaDay(dummy(30,17,1)),['amavasai','tamil_month_start','vyatipata']);
 assert.deepEqual(classifyPanchangaDay(dummy(8,27,2)),['vaidhriti']);
 assert.deepEqual(classifyPanchangaDay(dummy(8,4,2)),[]);
});
test('K04 daily local IST date is stable and labelled a noon observation',()=>{
 const v=buildKarmaRemedyCalendar({asOf:new Date('2026-12-13T19:00:00Z'),latitude:10,longitude:78,days:7,
 calculateDetails:date=>{const day=new Date(date.getTime()+330*60000).getUTCDate();return dummy(day===15?30:2,day===16?27:4,day===14?1:2);}});
 assert.equal(v.evaluated,true);assert.equal(v.snapshotCount,7);assert.equal(v.events[0].date,'2026-12-14');
 assert.equal(v.events[1].date,'2026-12-15');assert.equal(v.events[2].date,'2026-12-16');
 assert.equal(v.completeDayCoverage,false);assert.match(v.limitation,/between noon samples/);
});
test('K04 invalid data does not produce a calendar',()=>{
 assert.equal(buildKarmaRemedyCalendar({latitude:200,longitude:90}).evaluated,false);
});
test('K03 validates high level Dasha keys without recalculating periods',()=>{
 const b=new Date('1982-07-24T21:30:00Z');
 const v=buildKarmaTimeline({birthDate:b,moon:{longitude:153.4170380271146},asOf:new Date('2026-12-14T00:00:00Z'),language:'en',dasha:{currentDasha:'Jupiter',currentBhukti:'Mercury'}});
 assert.equal(v.evaluated,true);assert.equal(v.dashaComparison.evaluated,true);
 assert.equal(typeof v.dashaComparison.currentDashaMatches,'boolean');
});
const P=(key,name,rasiNo,longitude)=>({key,name,rasiNo,longitude,rasi:'test',nakshatra:'test',strength:'normal'});
test('K06 returns chart observations without inventing Nadi verdicts',()=>{
 const v=buildMarriageAnalysis({lagna:{rasiNo:2,rasi:'Taurus'},planets:[P('moon','Moon',6,154),P('mars','Mars',7,185),P('venus','Venus',2,50)],language:'en'});
 assert.equal(v.marriageObservations.seventhHouseOccupants.length,0);
 assert.ok(v.marriageObservations.evidence.some(e=>e.code==='seventh_lord_placement'));
 assert.equal(v.nadiRuleAssessment.evaluated,false);
});
test('K06 partner Moon sign distances are internally consistent',()=>{
 const v=compareNakshatras([P('moon','Moon',6,154)],[P('moon','Moon',9,250)],'en');
 assert.equal(v.moonRasi.first,6);assert.equal(v.moonRasi.second,9);
 assert.equal(v.moonRasi.firstToSecondInclusive+v.moonRasi.secondToFirstInclusive,14);
 assert.equal(v.fullPorutham.evaluated,false);
});

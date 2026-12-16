'use strict';
// Unit tests for the additive interpretation layers. These calculations do not
// exercise the real astronomy dependency; run full API tests with npm ci locally.
const test=require('node:test');
const assert=require('node:assert/strict');
const Module=require('node:module');
const originalLoad=Module._load;
Module._load=function(req,parent,isMain){if(req==='astronomy-engine')return {Body:{Sun:'Sun',Moon:'Moon',Mercury:'Mercury',Venus:'Venus',Mars:'Mars',Jupiter:'Jupiter',Saturn:'Saturn'}};return originalLoad.apply(this,arguments);};
const {buildKarmaTimeline}=require('../services/karmaTimelineService');
const {buildKarmaCombined}=require('../services/karmaCombinedService');
const {buildMarriageAnalysis,compareNakshatras}=require('../services/marriageAnalysisService');
const {buildKarmaTransit}=require('../services/karmaTransitService');
Module._load=originalLoad;
test('K03: dated current Dasha/Bhukti/Antharam reused from frozen schedule',()=>{
 const b=new Date('1982-07-24T21:30:00Z');
 const a=buildKarmaTimeline({birthDate:b,moon:{longitude:153.4170380271146},asOf:new Date('2026-12-14T00:00:00Z'),language:'en',matchedPlanetKeys:['saturn']});
 assert.equal(a.evaluated,true);assert.ok(a.currentDasha.startIsoUtc);assert.ok(a.currentBhukti.endIsoUtc);assert.ok(a.currentAntaram.startIsoUtc);
 assert.ok(Date.parse(a.currentDasha.startIsoUtc)<=Date.parse(a.currentBhukti.startIsoUtc));
 assert.ok(Date.parse(a.currentBhukti.startIsoUtc)<=Date.parse(a.currentAntaram.startIsoUtc));
});
test('K03: past reference rejected',()=>{assert.equal(buildKarmaTimeline({birthDate:new Date('2020-01-01'),moon:{longitude:20},asOf:new Date('2010-01-01')}).evaluated,false);});
test('K04: bad transit input never generates fake calendar dates',()=>{assert.equal(buildKarmaTransit({birthNakshatraNumber:0,latitude:10,longitude:78}).evaluated,false);});
test('K05: no unapproved severity prediction',()=>{const v=buildKarmaCombined({analysis:{karmaInsights:{planetFindings:[],summary:{lifeAreas:[]}}}});assert.equal(v.severity.evaluated,false);});
const planet=(key,name,rasiNo,longitude)=>({key,name,rasiNo,longitude,rasi:'test',nakshatra:'test',strength:'normal'});
test('K06: single-person marriage narrative independent of partner',()=>{
 const a=buildMarriageAnalysis({lagna:{rasiNo:2,rasi:'Taurus'},planets:[planet('moon','Moon',6,154),planet('venus','Venus',2,50)],language:'en'});
 assert.equal(a.compatibility.evaluated,false);assert.equal(a.nadiRuleAssessment.evaluated,false);assert.equal(a.person.seventhHouse.rasiNo,8);
});
test('K06: two-person comparison reports star distances but no suitability verdict',()=>{
 const a=compareNakshatras([planet('moon','Moon',6,154)],[planet('moon','Moon',7,190)],'en');
 assert.equal(a.evaluated,true);assert.equal(a.fullPorutham.evaluated,false);assert.equal(a.firstToSecondInclusive+a.secondToFirstInclusive,29);
});

'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {deriveImageNadiEvidence}=require('../services/marriageImageNadiChartEvidenceService');
const {evaluateMarriageImageRules}=require('../services/marriageImageNadiRulesService');
const p=(key,rasiNo)=>({key,rasiNo,longitude:(rasiNo-1)*30+15,name:key});
const match=(gender,planets)=>{const e=deriveImageNadiEvidence(planets);return {e,analysis:evaluateMarriageImageRules({gender,relations:e.relations,between:e.between,planets})}};
test('male Venus and Jupiter same Rasi triggers original M01/M02 automatically',()=>{
 const {e,analysis}=match('male',[p('venus',3),p('jupiter',3)]);
 assert.deepEqual(analysis.matchedRules.map(r=>r.ruleId),['M01','M02']);
 assert.equal(e.details[0].conjunctionSameRasi,true);
});
test('female Mars and Saturn: existing Saturn third aspect triggers F01/F03',()=>{
 const {analysis,e}=match('female',[p('saturn',1),p('mars',3)]);
 assert.deepEqual(analysis.matchedRules.map(r=>r.ruleId),['F01','F03']);
 assert.equal(e.details.some(x=>x.aspectFromSecond),true);
});
test('separated signs with no aspect produce no false contacts',()=>{
 const {analysis}=match('male',[p('venus',1),p('jupiter',2)]);
 assert.equal(analysis.matchedCount,0);
});
test('S01 needs two verified pair contacts, not just Venus/Ketu',()=>{
 const a=match('male',[p('venus',3),p('ketu',3),p('mars',9)]).analysis;
 assert.deepEqual(a.matchedRules.map(r=>r.ruleId),['M04','S01']);
 const b=match('male',[p('venus',3),p('ketu',3),p('mars',5)]).analysis;
 assert.deepEqual(b.matchedRules.map(r=>r.ruleId),['M04']);
});
test('Ketu-between rules remain unverified rather than invented',()=>{
 const {e,analysis}=match('male',[p('venus',3),p('ketu',3),p('mars',3),p('jupiter',3),p('saturn',3)]);
 assert.deepEqual(e.between,[]);
 assert.ok(!analysis.matchedRules.some(r=>['S04','S05','S06'].includes(r.ruleId)));
});
test('no manually supplied relations are needed',()=>{
 const result=deriveImageNadiEvidence([p('venus',1),p('jupiter',7)]);
 assert.ok(result.relations.some(([a,b])=>new Set([a,b]).has('venus')&&new Set([a,b]).has('jupiter')));
});

'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {RULES,evaluateMarriageImageRules}=require('../services/marriageImageNadiRulesService');
const ev=(gender,relations=[],between=[])=>evaluateMarriageImageRules({gender,relations,between});
test('exact image rules: 5 male + 5 female + 6 separation',()=>{assert.equal(RULES.length,16);assert.equal(new Set(RULES.map(x=>x.id)).size,16)});
test('male Jupiter/Venus and Saturn/Venus are evaluated separately',()=>{
 const a=ev('male',[['venus','jupiter']]);assert.deepEqual(a.matchedRules.map(x=>x.ruleId),['M01','M02']);
 const b=ev('male',[['venus','saturn']]);assert.deepEqual(b.matchedRules.map(x=>x.ruleId),['M01','M03']);
});
test('female Mars rules do not fire male rules',()=>{
 const a=ev('female',[['mars','jupiter']]);assert.deepEqual(a.matchedRules.map(x=>x.ruleId),['F01','F02']);
 const b=ev('female',[['ketu','mars']]);assert.deepEqual(b.matchedRules.map(x=>x.ruleId),['F04']);
});
test('separation rows require both contacts shown in image',()=>{
 assert.deepEqual(ev('male',[['venus','ketu']]).matchedRules.map(x=>x.ruleId),['M04']);
 assert.deepEqual(ev('male',[['venus','ketu'],['venus','mars']]).matchedRules.map(x=>x.ruleId),['M04','S01']);
 assert.deepEqual(ev('male',[['mercury','ketu'],['mercury','mars']]).matchedRules.map(x=>x.ruleId),['S02']);
 assert.deepEqual(ev('male',[['venus','rahu'],['venus','mars']]).matchedRules.map(x=>x.ruleId),['M05','S03']);
});
test('between only matches explicit Ketu-between evidence',()=>{
 assert.deepEqual(ev('male',[],[['ketu','venus','jupiter']]).matchedRules.map(x=>x.ruleId),['S05']);
 assert.equal(ev('male').matchedCount,0);
});
test('no invented Jupiter contact resolution',()=>{
 const a=ev('male',[['ketu','venus']]);assert.equal(a.matchedRules[0].guruContactStatus,'not_evaluated_unspecified_target_in_source');
});
test('invalid evidence is rejected',()=>{
 assert.throws(()=>ev('other'),/gender/);
 assert.throws(()=>ev('male',[['venus','pluto']]),/relation/);
 assert.throws(()=>ev('male',[],[['venus','ketu','mars']]),/between/);
});

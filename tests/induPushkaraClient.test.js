'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {buildInduLagna} = require('../services/induLagnaService');
const {buildPushkaraNavamsa} = require('../services/pushkaraNavamsaService');

const pos = (key, longitude) => ({key,longitude,name:key});
test('Indu Lagna: Aries rising, Taurus Moon => Pisces from 11 kala',()=>{
  const result = buildInduLagna({lagna:pos('lagna',10),planets:[pos('moon',40)],language:'en'});
  assert.equal(result.ninthFromLagna.lordKey,'jupiter');
  assert.equal(result.ninthFromMoon.lordKey,'saturn');
  assert.equal(result.kalaSum,11);
  assert.equal(result.rasiNo,12);
});
test('Indu Lagna: remainder zero counts twelfth sign inclusively',()=>{
  // Leo lagna -> Aries lord Mars (6), Sagittarius Moon -> Leo lord Sun (30)
  const result=buildInduLagna({lagna:pos('lagna',125),planets:[pos('moon',250)]});
  assert.equal(result.kalaSum,36);
  assert.equal(result.inclusiveCount,12);
  assert.equal(result.rasiNo,8);
});
test('Indu Lagna refuses absent Moon',()=>assert.throws(()=>buildInduLagna({lagna:pos('lagna',10),planets:[]}),/Moon/));
test('Pushkara: Aries 7th/9th included; 6th excluded',()=>{
 const r=buildPushkaraNavamsa({planets:[pos('sun',20),pos('moon',29.99999),pos('mars',18)]});
 assert.deepEqual(r.qualifyingPlanets.map(x=>x.key),['sun','moon']);
});
test('Pushkara: element divisions and exact lower boundaries',()=>{
 const r=buildPushkaraNavamsa({planets:[pos('sun',30+20/3),pos('moon',60+50/3),pos('mars',90),pos('jupiter',90+20/3)]});
 assert.equal(r.qualifyingCount,4);
 assert.deepEqual(r.evaluatedPlanets.map(x=>x.navamsaNumber),[3,6,1,3]);
});
test('Pushkara: reject non-finite longitudes; ignore Mandi',()=>{
 assert.throws(()=>buildPushkaraNavamsa({planets:[pos('venus',NaN)]}),/Finite/);
 assert.equal(buildPushkaraNavamsa({planets:[pos('mandi',20)]}).evaluatedPlanets.length,0);
});

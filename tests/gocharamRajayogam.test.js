const assert = require('node:assert/strict');
const test = require('node:test');
const { buildGocharamRajayogam } = require('../services/gocharamRajayogamService');
const { calculatePartOfFortune } = require('../services/additionalAstroAnalysisService');

const make = (sunRasi = 7) => ({
  evaluated: true, dateTimeUtc: '2026-12-22T06:30:00.000Z',
  lagna: { key:'lagna', rasiNo:1, longitude:0 },
  planets: [
    {key:'sun',rasiNo:sunRasi,longitude:(sunRasi - 1) * 30 + 3},
    {key:'moon',rasiNo:4,longitude:91},
  ],
});
test('reuses existing day chart formula with transit positions',()=>{
 const gocharam=make(7);
 const before=JSON.stringify(gocharam);
 const output=buildGocharamRajayogam({currentGocharam:gocharam,language:'en'});
 assert.equal(output.evaluated,true);
 assert.deepEqual(output.fortunePoint,calculatePartOfFortune({lagna:gocharam.lagna,planets:gocharam.planets,language:'en'}));
 assert.equal(output.fortunePoint.formula,'ASC + Moon - Sun');
 assert.equal(JSON.stringify(gocharam),before);
});
test('reuses existing night chart formula',()=>{
 const o=buildGocharamRajayogam({currentGocharam:make(1),language:'ta'});
 assert.equal(o.evaluated,true);
 assert.equal(o.fortunePoint.formula,'ASC + Sun - Moon');
 assert.ok(o.fortunePoint.nakshatra);
});
test('missing positions do not produce fabricated Rajayogam results',()=>{
 const o=buildGocharamRajayogam({currentGocharam:{evaluated:true,lagna:{longitude:10,rasiNo:1},planets:[]}});
 assert.equal(o.evaluated,false);
 assert.equal(o.fortunePoint,null);
});

'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {buildPorutham,personView,moonFacts}=require('../services/marriageMatchingService');
const {chart}=require('../routes/marriageAnalysis');
const mk=(index,rasiNo)=>({lagna:{name:'Lagna',longitude:0,rasiNo:1},planets:[{key:'moon',name:'Moon',longitude:index*(360/27)+.2,rasiNo,rasi:'Test Moon Sign'}]});
test('always 12 labelled rows; 11 evaluated and Vriksha transparently pending',()=>{
 const p=buildPorutham(mk(12,6),mk(6,3),'en');assert.equal(p.results.length,12);assert.equal(p.summary.evaluated,11);assert.equal(p.summary.notEvaluated,1);assert.equal(p.summary.finalVerdict,null);
 assert.equal(p.results.find(x=>x.id==='vriksha').status,'not_evaluated');
});
test('directional star counts and exemplar Hasta bride/Punarvasu groom',()=>{
 const p=buildPorutham(mk(12,6),mk(6,3),'en');assert.equal(p.starCount,22);assert.equal(p.rasiCount,10);
 for(const key of ['dina','gana','mahendra','streeDeergha','rasi','rasiAdhipathi','vasya','rajju','vedha'])assert.equal(p.results.find(r=>r.id===key).status,'match',key);
 assert.equal(p.results.find(r=>r.id==='yoni').status,'partial');
});
test('Rajju and Vedha strict group tests, no invented verdict',()=>{
 const p=buildPorutham(mk(0,1),mk(17,8),'ta');
 assert.equal(p.results.find(x=>x.id==='rajju').status,'no_match');
 assert.equal(p.results.find(x=>x.id==='vedha').status,'no_match');
 assert.equal(p.summary.finalVerdict,null);
});
test('gana/yoni star tables cover all 27 and are stable',()=>{
 for(let i=0;i<27;i++) {let f=moonFacts(mk(i,Math.floor(i*12/27)+1),'en');assert.ok(f.gana&&f.yoni&&f.nadi&&f.rajju);}
});
test('uses existing chart engine, generates both Rasi/Navamsa and nine Bhukti rows',async()=>{
 const input={name:'Test',birthDate:'16/12/1975',birthTime:'11:25 PM',place:'Karaikkudi, India',latitude:10.0728444,longitude:78.7795194};
 const c=await chart(input,'ta');const view=personView(input,c,new Date('1975-12-16T17:55:00Z'),new Date('2027-01-01T00:00:00Z'),'ta');
 assert.equal(Object.keys(view.charts.rasi).length,12);assert.equal(Object.keys(view.charts.navamsa).length,12);assert.equal(view.dasha.bhuktiPeriods.length,9);
 assert.equal(view.dasha.bhuktiPeriods.filter(x=>x.active).length,1);
 assert.equal(view.moon.nakshatraNumber>=1,true);
});
test('route validates body and returns both charts',async()=>{
 const express=require('express');const app=express();app.use(express.json());app.use('/match',require('../routes/marriageMatching'));
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const endpoint=`http://127.0.0.1:${server.address().port}/match`;
 try{
  const bad=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({bride:{},groom:{}})});assert.equal(bad.status,400);
  const body={language:'en',asOf:'2027-01-01T00:00:00Z',bride:{name:'A',birthDate:'16/12/1975',birthTime:'11:25 PM',place:'Karaikkudi',latitude:10.0728444,longitude:78.7795194},groom:{name:'B',birthDate:'25/07/1982',birthTime:'05:25 AM',place:'Karaikkudi',latitude:10.0728444,longitude:78.7795194}};
  const res=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});const data=await res.json();assert.equal(res.status,200,JSON.stringify(data));assert.equal(data.success,true);
  assert.equal(data.compatibility.results.length,12);assert.equal(data.bride.dasha.bhuktiPeriods.length,9);assert.ok(data.groom.charts.navamsa);
  assert.equal(data.pdf.generated,false);
 }finally{await new Promise(resolve=>server.close(resolve));}
});

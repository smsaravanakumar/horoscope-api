'use strict';
const express=require('express');
const {getCoordinates}=require('../services/geocodeService');
const {getPlanetPositions}=require('../services/astronomyService');
const {enrichPlanets}=require('../services/astrologyService');
const {birthInstant}=require('./karmaAnalysis');
const {buildMarriageAnalysis}=require('../services/marriageAnalysisService');
const router=express.Router();
async function chart(input,language){
 const {birthDate,birthTime,place,latitude,longitude}=input||{};
 if(!birthDate||!birthTime||!String(place||'').trim())throw Error('birthDate, birthTime and place are required');
 const date=birthInstant(birthDate,birthTime);
 const hasLat=latitude!==undefined&&latitude!==null&&String(latitude).trim()!=='';
 const hasLon=longitude!==undefined&&longitude!==null&&String(longitude).trim()!=='';
 if(hasLat!==hasLon)throw Error('latitude and longitude must be provided together');
 const coords=hasLat?{latitude:Number(latitude),longitude:Number(longitude)}:await getCoordinates(place);
 if(!Number.isFinite(coords.latitude)||!Number.isFinite(coords.longitude)||Math.abs(coords.latitude)>90||Math.abs(coords.longitude)>180)throw Error('Invalid coordinates');
 const raw=getPlanetPositions(date,coords.latitude,coords.longitude);
 const planets=enrichPlanets(raw.planets,language);
 const lagna=enrichPlanets([raw.lagna],language)[0];
 return {lagna,planets,calculation:{ayanamsa:raw.ayanamsa,coordinates:coords,timeZone:'Asia/Kolkata'}};
}
router.post('/',async(req,res)=>{
 try{
   const language=req.body?.language||'ta';
   if(!['ta','en'].includes(language))return res.status(400).json({success:false,message:'language must be ta or en'});
   const primary=await chart(req.body,language);
   const partner=req.body?.partner?await chart(req.body.partner,language):null;
   const analysis=buildMarriageAnalysis({lagna:primary.lagna,planets:primary.planets,language,partner});
   return res.json({success:true,analysis,calculation:primary.calculation,partnerCalculation:partner?.calculation||null});
 }catch(e){const message=e.message||'';const isInput=/^Invalid birth|^Invalid coordinates|^latitude and longitude|^birthDate, birthTime/.test(message);console.error('Marriage analysis failed',e);return res.status(isInput?400:500).json({success:false,message:isInput?message:'Marriage analysis failed'});}
});
module.exports=router;
module.exports.chart=chart;

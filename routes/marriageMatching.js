'use strict';
const express=require('express');
const {chart}=require('./marriageAnalysis');
const {birthInstant}=require('./karmaAnalysis');
const {buildPorutham,personView}=require('../services/marriageMatchingService');
const router=express.Router();
router.post('/',async(req,res)=>{
 try {
  const {bride,groom,language='ta',asOf}=req.body||{};
  if(!['ta','en'].includes(language))return res.status(400).json({success:false,message:'language must be ta or en'});
  if(!bride||!groom||typeof bride!=='object'||typeof groom!=='object'||Array.isArray(bride)||Array.isArray(groom))return res.status(400).json({success:false,message:'bride and groom objects are required'});
  for(const [role,item] of [['bride',bride],['groom',groom]]) {
   if(!String(item.name||'').trim()||String(item.name).length>160)return res.status(400).json({success:false,message:`${role}.name is required (maximum 160 characters)`});
   if(!String(item.birthDate||'').trim()||!String(item.birthTime||'').trim()||!String(item.place||'').trim())return res.status(400).json({success:false,message:`${role}.birthDate, ${role}.birthTime and ${role}.place are required`});
  }
  const brideDate=birthInstant(bride.birthDate,bride.birthTime),groomDate=birthInstant(groom.birthDate,groom.birthTime);
  const reference=asOf===undefined?new Date():new Date(asOf);
  if(!Number.isFinite(reference.getTime())||reference<brideDate||reference<groomDate)return res.status(400).json({success:false,message:'Invalid asOf (must be on/after both births)'});
  const [brideChart,groomChart]=await Promise.all([chart(bride,language),chart(groom,language)]);
  const compatibility=buildPorutham(brideChart,groomChart,language);
  return res.json({success:true,version:'marriage-matching-a01-a05-v1',language,asOfUtc:reference.toISOString(),bride:personView(bride,brideChart,brideDate,reference,language),groom:personView(groom,groomChart,groomDate,reference,language),compatibility,pdf:{generated:false,owner:'web-pwa',reason:'PDF generated asynchronously by frontend using this response; API does not create a PDF'}});
 }catch(e){const message=e?.message||'';const bad=/^(Invalid birth|Invalid coordinates|latitude and longitude|birthDate, birthTime|Valid calculated Moon|Valid calculated chart)/.test(message);if(!bad)console.error('Marriage matching failed',e);return res.status(bad?400:500).json({success:false,message:bad?message:'Marriage matching failed'});}
});
module.exports=router;

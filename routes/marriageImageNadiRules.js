'use strict';
const express=require('express');
const {chart}=require('./marriageAnalysis');
const {evaluateMarriageImageRules}=require('../services/marriageImageNadiRulesService');
const {deriveImageNadiEvidence}=require('../services/marriageImageNadiChartEvidenceService');
const router=express.Router();
router.post('/',async(req,res)=>{
 try{
   const body=req.body||{};
   if(!['male','female'].includes(body.gender))return res.status(400).json({success:false,message:'gender must be male or female'});
   // Use the existing Thirukanitha calculation path. Never modify its results.
   const primary=await chart(body,'ta');
   const evidence=deriveImageNadiEvidence(primary.planets);
   const analysis=evaluateMarriageImageRules({gender:body.gender,relations:evidence.relations,between:evidence.between,planets:primary.planets});
   analysis.relationshipEvidence='automatically-derived-from-birth-chart';
   analysis.evaluated=true;
   analysis.chartRelationshipMethod=evidence.method;
   analysis.detectedRelationships=evidence.details;
   analysis.notEvaluated=evidence.unresolvedBetween+'; client-image text does not define its geometry.';
   return res.json({success:true,analysis,calculation:primary.calculation});
 }catch(e){
   const message=e.message||'';
   const inputIssue=e instanceof TypeError||/^(Invalid birth|Invalid coordinates|latitude and longitude|birthDate, birthTime)/.test(message);
   if(!inputIssue)console.error('Client image Nadi marriage rules failed',e);
   return res.status(inputIssue?400:500).json({success:false,message:inputIssue?message:'Marriage Nadi rule analysis failed'});
 }
});
module.exports=router;

'use strict';
const express=require('express');
const {getCoordinates}=require('../services/geocodeService');
const {getPlanetPositions}=require('../services/astronomyService');
const {enrichPlanets}=require('../services/astrologyService');
const {calculateDasha}=require('../services/dashaService');
const {buildKarmaAnalysis}=require('../services/karmaAnalysisService');
const {buildKarmaTimeline}=require('../services/karmaTimelineService');
const {buildKarmaTransit}=require('../services/karmaTransitService');
const {buildKarmaCombined}=require('../services/karmaCombinedService');
const {buildKarmaRemedyCalendar}=require('../services/karmaRemedyCalendarService');
const router=express.Router();
function birthInstant(date,time){
 const d=String(date||'').trim(),t=String(time||'').trim().toUpperCase();
 let m=d.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
 if(!m){const n=d.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);if(n)m=[null,n[3],n[2],n[1]];}
 if(!m)throw Error('Invalid birthDate');
 const [y,mo,da]=m.slice(1).map(Number);
 if(y<1900||y>2200||mo<1||mo>12||da<1||da>new Date(Date.UTC(y,mo,0)).getUTCDate())throw Error('Invalid birthDate');
 let h,mi,s=0;const am=t.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/),mil=t.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
 if(am){h=Number(am[1]);mi=Number(am[2]);s=Number(am[3]||0);if(h<1||h>12)throw Error('Invalid birthTime');h=h%12+(am[4]==='PM'?12:0)}
 else if(mil){h=Number(mil[1]);mi=Number(mil[2]);s=Number(mil[3]||0)}else throw Error('Invalid birthTime');
 if(h>23||mi>59||s>59)throw Error('Invalid birthTime');
 const pad=n=>String(n).padStart(2,'0');return new Date(`${y}-${pad(mo)}-${pad(da)}T${pad(h)}:${pad(mi)}:${pad(s)}+05:30`);
}
router.post('/',async(req,res)=>{
 try{
  const {birthDate,birthTime,place,latitude,longitude,language='ta',asOf}=req.body||{};
  if(!['ta','en'].includes(language))return res.status(400).json({success:false,message:'language must be ta or en'});
  if(!birthDate||!birthTime||!String(place||'').trim())return res.status(400).json({success:false,message:'birthDate, birthTime and place are required'});
  const date=birthInstant(birthDate,birthTime);
  const hasLat=latitude!==undefined&&latitude!==null&&String(latitude).trim()!=='';
  const hasLon=longitude!==undefined&&longitude!==null&&String(longitude).trim()!=='';
  if(hasLat!==hasLon)return res.status(400).json({success:false,message:'latitude and longitude must be provided together'});
  const coords=hasLat?{latitude:Number(latitude),longitude:Number(longitude)}:await getCoordinates(String(place).trim());
  if(!Number.isFinite(coords.latitude)||!Number.isFinite(coords.longitude)||Math.abs(coords.latitude)>90||Math.abs(coords.longitude)>180)return res.status(400).json({success:false,message:'Invalid coordinates'});
  const reference=asOf===undefined?new Date():new Date(asOf);
  if(!Number.isFinite(reference.getTime())||reference<date)return res.status(400).json({success:false,message:'Invalid asOf (must be on/after birth)'});
  const raw=getPlanetPositions(date,coords.latitude,coords.longitude);
  const planets=enrichPlanets(raw.planets,language);
  const lagna=enrichPlanets([raw.lagna],language)[0];
  const moon=planets.find(p=>p.key==='moon');
  const dasha=calculateDasha({moonLongitude:moon.longitude,birthDate:date,language});
  const analysis=buildKarmaAnalysis({lagna,planets,dasha,language});
  const matched=analysis.karmaInsights.planetFindings.map(p=>p.planetKey);
  analysis.datedDashaBhuktiAntharam=buildKarmaTimeline({birthDate:date,moon,dasha,language,asOf:reference,matchedPlanetKeys:matched});
  analysis.dailyTaraAndTransit=buildKarmaTransit({birthNakshatraNumber:analysis.summary.birthNakshatraNumber,tenthKarmaNakshatraNumber:analysis.summary.tenthKarmaNakshatraNumber,latitude:coords.latitude,longitude:coords.longitude,place,language,asOf:reference});
  // Calendar is an explicitly labelled daily Panchangam observation, not a claimed precise muhurtham.
  try {
    analysis.remedyCalendar=buildKarmaRemedyCalendar({asOf:reference,latitude:coords.latitude,longitude:coords.longitude,place,language,days:30});
  } catch(calendarError) {
    console.error('Karma remedy calendar unavailable',calendarError);
    analysis.remedyCalendar={evaluated:false,reason:'calendar_calculation_unavailable',detail:'Karma and other horoscope calculations are unaffected'};
  }
  analysis.dailyTaraAndTransit.calendar=analysis.remedyCalendar;
  analysis.combinedAssessment=buildKarmaCombined({analysis,language});
  analysis.pending={...analysis.pending,datedDashaBhuktiAntharam:null,preDashaWindow:null,dailyTaraAndTransit:null,remedyCalendar:analysis.remedyCalendar.completeDayCoverage ? null : 'Full sunrise-to-sunrise event windows are not yet validated',riskScore:'Requires client-approved scoring rules'};
  return res.json({success:true,analysis,calculation:{ayanamsa:raw.ayanamsa,timeZone:'Asia/Kolkata',coordinates:coords}});
 }catch(err){const msg=err?.message||'Unexpected error';const input=/^Invalid birth|^Invalid coordinates|^Calculated Moon|^Valid calculated/.test(msg);console.error('Karma analysis failed',err);return res.status(input?400:500).json({success:false,message:input?msg:'Karma analysis failed'});}
});
module.exports=router;

// Parse is reused by the separate marriage route; no duplicated date logic.
module.exports.birthInstant=birthInstant;

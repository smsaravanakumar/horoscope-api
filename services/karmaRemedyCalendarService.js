'use strict';
// Additive calendar snapshots. Uses the same sidereal planetary positions and
// horoscopeDetailsService as the existing API. This is NOT a sunrise-to-sunrise
// Panchangam: events may start or end between daily observation instants.
const {getPlanetPositions}=require('./astronomyService');
const {enrichPlanets}=require('./astrologyService');
const {calculateHoroscopeDetails}=require('./horoscopeDetailsService');
const DAY=86400000;
const IST=330*60000;
const ALLOWED=new Set([1,7,14,30,60]);
function observationInstant(istYear,istMonth,istDay){
  // Local noon in IST ensures consecutive Gregorian days remain unambiguous.
  return new Date(Date.UTC(istYear,istMonth-1,istDay,6,30));
}
function getLocalDateParts(date){
  const shifted=new Date(date.getTime()+IST);
  return [shifted.getUTCFullYear(),shifted.getUTCMonth()+1,shifted.getUTCDate()];
}
function classifyPanchangaDay(details){
  const tithiNo=details?.tithi?.number;
  const yogaNo=details?.panchangaYoga?.number;
  const tamilDay=details?.tamilDate?.day ?? details?.tamilDate?.dayNumber;
  const codes=[];
  if(tithiNo===30)codes.push('amavasai');
  if(Number(tamilDay)===1)codes.push('tamil_month_start');
  if(yogaNo===17)codes.push('vyatipata');
  if(yogaNo===27)codes.push('vaidhriti');
  return codes;
}
function buildKarmaRemedyCalendar({asOf=new Date(),latitude,longitude,place='',language='ta',days=30,calculateDetails}={}){
  if(!(asOf instanceof Date)||!Number.isFinite(asOf.getTime())||!Number.isFinite(latitude)||Math.abs(latitude)>90||!Number.isFinite(longitude)||Math.abs(longitude)>180||!ALLOWED.has(days)){
    return {evaluated:false,reason:'invalid_calendar_inputs'};
  }
  // Injection is for deterministic tests, production always uses the existing services.
  const resolve=calculateDetails||function(date){
    const raw=getPlanetPositions(date,latitude,longitude);
    const planets=enrichPlanets(raw.planets,language);
    const lagna=enrichPlanets([raw.lagna],language)[0];
    return calculateHoroscopeDetails({birthDate:date,planets,lagna,language,input:{place}});
  };
  const [year,month,day]=getLocalDateParts(asOf);
  const first=observationInstant(year,month,day);
  const events=[];
  const snapshots=[];
  for(let i=0;i<days;i++){
    const at=new Date(first.getTime()+i*DAY);
    const details=resolve(at);
    const [y,m,d]=getLocalDateParts(at);
    const localDate=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const codes=classifyPanchangaDay(details);
    snapshots.push({date:localDate,tithiNumber:details.tithi.number,yogaNumber:details.panchangaYoga.number,tamilDay:details.tamilDate?.day??details.tamilDate?.dayNumber??null});
    if(codes.length)events.push({date:localDate,observationIst:'12:00',codes,tithi:details.tithi.name,yoga:details.panchangaYoga.name,tamilDate:details.tamilDate?.text||null});
  }
  return {evaluated:true,method:'existing-horoscope-details-daily-noon-snapshots',timeZone:'Asia/Kolkata',daysObserved:days,events,
    observation:'12:00 IST daily; dates indicate the observed Panchangam state, not a verified event start/end or sunrise-day allocation',
    completeDayCoverage:false,limitation:'An event falling entirely between noon samples may not appear. Confirm exact Muhurtham/remedy dates against a validated local sunrise-based Panchangam.',
    snapshotCount:snapshots.length};
}
module.exports={buildKarmaRemedyCalendar,classifyPanchangaDay,getLocalDateParts};

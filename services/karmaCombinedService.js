'use strict';
function buildKarmaCombined({analysis,language='ta'}) {
  const findings=analysis?.karmaInsights?.planetFindings||[];
  const timed=analysis?.datedDashaBhuktiAntharam;
  const active=timed?.matchingPeriods||[];
  return {version:'karma-k05-v1',interpretationPolicy:'traditional-non-deterministic',
    matchedPlanetCount:findings.length,
    highlightedLifeAreas:analysis?.karmaInsights?.summary?.lifeAreas||[],
    activePeriodMatches:active,
    summary:language==='en'?`${findings.length} natal planet(s) meet the selected Karma-star criteria. Interpret in the context of the full chart.`:`தேர்ந்தெடுக்கப்பட்ட கர்ம நட்சத்திர விதிகளுடன் ${findings.length} பிறப்புக் கிரகங்கள் பொருந்துகின்றன. முழு ஜாதகத்தின் அடிப்படையில் மட்டுமே விளக்க வேண்டும்.`,
    severity:{evaluated:false,reason:'No client-approved scoring weights; a severity or adverse-event prediction is not justified'},
    incompleteRules:['Rasi Karma mapping needs client confirmation','Full sunrise-to-sunrise Panchangam event windows await validation'],
    disclaimer:language==='en'?'Traditional interpretive context only; do not use this to predict fertility, illness, death, divorce or accidents.':'பாரம்பரிய ஜோதிட விளக்கம் மட்டுமே; குழந்தைப்பேறு, நோய், இறப்பு, விவாகரத்து அல்லது விபத்தை உறுதியாகக் கணிக்காது.'};
}
module.exports={buildKarmaCombined};

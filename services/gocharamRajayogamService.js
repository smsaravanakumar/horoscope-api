/**
 * Additive Gocharam Rajayogam Alippavai calculation.
 * Uses the SAME Part of Fortune implementation as existing natal RajaYoga,
 * but only with the current transit Lagna/Sun/Moon supplied by Gocharam.
 * No natal chart data or existing fortunePoint is modified.
 */
const { calculatePartOfFortune } = require('./additionalAstroAnalysisService');

function buildGocharamRajayogam({ currentGocharam, language = 'ta' } = {}) {
  const lagna = currentGocharam?.lagna;
  const planets = currentGocharam?.planets;
  const sun = Array.isArray(planets) && planets.find(p => p?.key === 'sun');
  const moon = Array.isArray(planets) && planets.find(p => p?.key === 'moon');
  const valid = [lagna, sun, moon].every(p =>
    p && Number.isFinite(p.longitude) && Number.isInteger(p.rasiNo) && p.rasiNo >= 1 && p.rasiNo <= 12
  );
  if (currentGocharam?.evaluated !== true || !valid) {
    return { evaluated: false, reason: 'gocharam_positions_unavailable', fortunePoint: null };
  }
  const fortunePoint = calculatePartOfFortune({ lagna, planets, language });
  return {
    evaluated: Boolean(fortunePoint),
    method: 'existing_part_of_fortune_transit',
    dateTimeUtc: currentGocharam.dateTimeUtc,
    fortunePoint,
  };
}

module.exports = { buildGocharamRajayogam };

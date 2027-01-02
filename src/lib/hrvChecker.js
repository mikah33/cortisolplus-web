// Voss et al. 2015, PLOS ONE, Tables 5 (women) and 7 (men): [mean, SD] in ms.
// Used by the table and the checker on /hrv/normal-range/.
export const HRV_BY_AGE = [
  { from: 25, to: 34, sdnn: { women: [48.7, 19.0], men: [50.0, 20.9] }, rmssd: { women: [42.9, 22.8], men: [39.7, 19.9] } },
  { from: 35, to: 44, sdnn: { women: [45.4, 20.5], men: [44.6, 16.8] }, rmssd: { women: [35.4, 18.5], men: [32.0, 16.5] } },
  { from: 45, to: 54, sdnn: { women: [36.9, 13.8], men: [36.8, 14.6] }, rmssd: { women: [26.3, 13.6], men: [23.0, 10.9] } },
  { from: 55, to: 64, sdnn: { women: [30.6, 12.4], men: [32.8, 14.7] }, rmssd: { women: [21.4, 11.9], men: [19.9, 11.1] } },
  { from: 65, to: 74, sdnn: { women: [27.8, 11.8], men: [29.6, 13.2] }, rmssd: { women: [19.1, 11.8], men: [19.1, 10.7] } },
];

/**
 * Compares one reading with the study group for that age.
 * The range is the average minus and plus one standard deviation, and covers
 * both the women's and the men's figures, so nobody has to give their sex.
 */
export function checkHrv(ageInput, hrvInput, metric = 'sdnn') {
  const age = Number(ageInput);
  const hrv = Number(hrvInput);
  if (!Number.isInteger(age) || age < 18 || age > 110) return { error: 'age' };
  if (!Number.isFinite(hrv) || hrv < 1 || hrv > 300) return { error: 'hrv' };

  const first = HRV_BY_AGE[0];
  const last = HRV_BY_AGE[HRV_BY_AGE.length - 1];
  const group = HRV_BY_AGE.find((g) => age >= g.from && age <= g.to) ?? (age < first.from ? first : last);
  const { women, men } = group[metric];
  const low = Math.round(Math.min(women[0] - women[1], men[0] - men[1]));
  const high = Math.round(Math.max(women[0] + women[1], men[0] + men[1]));
  return {
    age,
    hrv,
    group: `${group.from}–${group.to}`,
    ageInStudy: age >= first.from && age <= last.to,
    women: Math.round(women[0]),
    men: Math.round(men[0]),
    low,
    high,
    position: hrv < low ? 'below' : hrv > high ? 'above' : 'within',
  };
}

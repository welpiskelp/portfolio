// Earth time to Martian dates, after Allison and McEwen (2000), with the constants behind NASA's Mars24 clock.
const rad = d => d * Math.PI / 180;
/* Seconds Terrestrial Time is ahead of UTC: 32.184, plus the leap seconds so far. Add a line if one is announced. */
const LEAPS = [['1972-01-01', 10], ['1972-07-01', 11], ['1973-01-01', 12], ['1974-01-01', 13], ['1975-01-01', 14], ['1976-01-01', 15], ['1977-01-01', 16], ['1978-01-01', 17], ['1979-01-01', 18], ['1980-01-01', 19], ['1981-07-01', 20], ['1982-07-01', 21], ['1983-07-01', 22], ['1985-07-01', 23], ['1988-01-01', 24], ['1990-01-01', 25], ['1991-01-01', 26], ['1992-07-01', 27], ['1993-07-01', 28], ['1994-07-01', 29], ['1996-01-01', 30], ['1997-07-01', 31], ['1999-01-01', 32], ['2006-01-01', 33], ['2009-01-01', 34], ['2012-07-01', 35], ['2015-07-01', 36], ['2017-01-01', 37]].map(([d, s]) => [Date.parse(d), s]);
const julianTT = ms => ms / 864e5 + 2440587.5 + ((LEAPS.findLast(l => l[0] <= ms)?.[1] ?? 0) + 32.184) / 86400;

/* Small pulls on Mars from the other planets: size, period and phase */
const PULLS = [[.0071, 2.2353, 49.409], [.0057, 2.7543, 168.173], [.0039, 1.1177, 191.837], [.0037, 15.7866, 21.736], [.0021, 2.1354, 15.704], [.0020, 2.4694, 95.528], [.0018, 32.8493, 49.095]];

/* Mars Sol Date */
export const msd = date => (julianTT(+new Date(date)) - 2405522.0028779) / 1.0274912517;

/* Solar longitude, and the Martian year in the Clancy convention. Angles run on past 360 so the years can be counted; J2000 fell in MY 24. */
export function season(date) {
  const t = julianTT(+new Date(date)) - 2451545, m = rad(19.3871 + .52402073 * t);
  const pulls = PULLS.reduce((s, [a, p, f]) => s + a * Math.cos(rad(.985626 * t / p + f)), 0);
  const turned = 270.3871 + .524038496 * t + (10.691 + 3e-7 * t) * Math.sin(m) + .623 * Math.sin(2 * m) + .05 * Math.sin(3 * m) + .005 * Math.sin(4 * m) + .0005 * Math.sin(5 * m) + pulls;
  return { ls: turned - 360 * Math.floor(turned / 360), my: 24 + Math.floor(turned / 360) };
}

/* Sol 1 is the Martian day of the first published entry */
export const sol = (date, first) => Math.floor(msd(date)) - Math.floor(msd(first)) + 1;

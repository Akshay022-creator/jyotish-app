// Sunrise, sunset and the day's kaal (Rahu kaal, Yamaganda, Gulika, Abhijit).
// Standard solar position maths - accurate to a minute or two.

import { snapshotAt } from './astro';

const RAD = Math.PI / 180;

function rev180(x: number): number {
  return ((x % 360) + 540) % 360 - 180;
}

function toClock(hours: number): string {
  let h = Math.floor(hours);
  let m = Math.round((hours - h) * 60);
  if (m === 60) {
    m = 0;
    h += 1;
  }
  h = ((h % 24) + 24) % 24;
  return `${h < 10 ? '0' : ''}${h}:${m < 10 ? '0' : ''}${m}`;
}

const RAHU_INDEX = [8, 2, 7, 5, 6, 4, 3]; // Sunday..Saturday, 1-based part of the day
const YAMA_INDEX = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_INDEX = [7, 6, 5, 4, 3, 2, 1];

export type DayTimes = {
  sunrise: string;
  sunset: string;
  dayLength: string;
  rahuKaal: string;
  yamaganda: string;
  gulika: string;
  abhijit: string;
};

export function dayTimes(date: Date, lat: number, lon: number, tzOffsetMinutes: number): DayTimes {
  // Julian day at local noon for this date
  const noonUtHours = 12 - tzOffsetMinutes / 60;
  const jd = julianDayLocal(date, noonUtHours);

  const snap = snapshotAt(jd);
  const lam = snap.lon.sun + snap.ayanamsa; // tropical longitude of the Sun
  const T = (jd - 2451545.0) / 36525;
  const eps = 23.4392911 - 0.0130042 * T;

  const dec = Math.asin(Math.sin(eps * RAD) * Math.sin(lam * RAD)) / RAD;
  const ra = (Math.atan2(Math.cos(eps * RAD) * Math.sin(lam * RAD), Math.cos(lam * RAD)) / RAD + 360) % 360;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const eotMin = rev180(L0 - ra) * 4;

  const cosH =
    (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(dec * RAD)) /
    (Math.cos(lat * RAD) * Math.cos(dec * RAD));
  const H = Math.acos(Math.max(-1, Math.min(1, cosH))) / RAD;

  const solarNoon = 12 - eotMin / 60 + (tzOffsetMinutes / 60 - lon / 15);
  const sunrise = solarNoon - H / 15;
  const sunset = solarNoon + H / 15;
  const dayLength = sunset - sunrise;
  const part = dayLength / 8;

  const wd = date.getDay();

  const range = (idx1: number) => {
    const from = sunrise + (idx1 - 1) * part;
    const to = from + part;
    return `${toClock(from)} – ${toClock(to)}`;
  };

  return {
    sunrise: toClock(sunrise),
    sunset: toClock(sunset),
    dayLength: `${Math.floor(dayLength)}h ${Math.round((dayLength % 1) * 60)}m`,
    rahuKaal: range(RAHU_INDEX[wd]),
    yamaganda: range(YAMA_INDEX[wd]),
    gulika: range(GULIKA_INDEX[wd]),
    abhijit: `${toClock(solarNoon - 0.4)} – ${toClock(solarNoon + 0.4)}`,
  };
}

function julianDayLocal(date: Date, utHours: number): number {
  // Use the civil date in India (or wherever the offset puts us)
  const shifted = new Date(date.getTime());
  return julianDayFromYMD(
    shifted.getFullYear(),
    shifted.getMonth() + 1,
    shifted.getDate(),
    utHours
  );
}

function julianDayFromYMD(y: number, m: number, d: number, utHours: number): number {
  let yy = y;
  let mm = m;
  if (mm <= 2) {
    yy -= 1;
    mm += 12;
  }
  const A = Math.floor(yy / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524.5 + utHours / 24;
}

/*
 * Moon rise/set subset adapted from SunCalc v2.0.2 by Volodymyr Agafonkin.
 * Source: https://github.com/mourner/suncalc/tree/v2.0.2
 * License terms are preserved in SUNCalc-LICENSE.txt.
 *
 * This subset intentionally exposes only UTC-calendar-day moonrise/moonset
 * calculations. The page's existing moon-phase calculation remains separate.
 */
(function () {
'use strict';

const {PI, sin, cos, tan, asin, atan2: atan, acos, sqrt, abs} = Math;
const rad = PI / 180;

const dayMs = 1000 * 60 * 60 * 24;
const J1970 = 2440588;
const J2000 = 2451545;
const earthRadius = 6378.14; // equatorial radius in km, for the Moon's topocentric parallax

function toDays(date) {
    return date.valueOf() / dayMs - 0.5 + J1970 - J2000;
}

// ΔT = TT − UT in seconds (Espenak & Meeus polynomial fits, good ~1900–2150).
function deltaT(d) {
    const y = 2000 + d / 365.2425;
    let t;
    if (y < 1920) { t = y - 1900; return -2.79 + t * (1.494119 + t * (-0.0598939 + t * (0.0061966 - t * 0.000197))); }
    if (y < 1941) { t = y - 1920; return 21.20 + t * (0.84493 + t * (-0.076100 + t * 0.0020936)); }
    if (y < 1961) { t = y - 1950; return 29.07 + t * (0.407 + t * (-1 / 233 + t / 2547)); }
    if (y < 1986) { t = y - 1975; return 45.45 + t * (1.067 + t * (-1 / 260 - t / 718)); }
    if (y < 2005) { t = y - 2000; return 63.86 + t * (0.3345 + t * (-0.060374 + t * (0.0017275 + t * (0.000651814 + t * 0.00002373599)))); }
    if (y < 2050) { t = y - 2000; return 62.92 + t * (0.32217 + t * 0.005589); }
    t = (y - 1820) / 100; return -20 + 32 * t * t - 0.5628 * (2150 - y);
}

function toDaysTT(d) {
    return d + deltaT(d) / 86400;
}

function altitude(H, phi, dec) {
    return asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(H));
}

function siderealTime(d, lw) {
    return rad * (280.46061837 + 360.98564736629 * d) - lw;
}

function astroRefraction(h) {
    if (h < 0) h = 0;
    return 0.0002967 / tan(h + 0.00312536 / (h + 0.08901179));
}

// Nutation in longitude and true obliquity, from the abridged Meeus ch. 22 series.
function nutationObliquity(t) {
    const om = rad * (125.04452 - 1934.136261 * t);
    const ls = rad * (280.4665 + 36000.7698 * t);
    const lm = rad * (218.3165 + 481267.8813 * t);
    const dpsi = (-17.20 * sin(om) - 1.32 * sin(2 * ls) - 0.23 * sin(2 * lm) + 0.21 * sin(2 * om)) / 3600;
    const deps = (9.20 * cos(om) + 0.57 * cos(2 * ls) + 0.10 * cos(2 * lm) - 0.09 * cos(2 * om)) / 3600;
    const eps0 = 23.439291 - t * (0.0130042 + t * (0.00000016 - t * 0.000000504));
    return {dpsi, eps: rad * (eps0 + deps)};
}

// Meeus table 47.A — periodic terms for the Moon's longitude and distance.
// Flat rows of 6: D, M, M', F, Σl, Σr.
const moonLon = new Int32Array([
    0, 0, 1, 0, 6288774, -20905355,
    2, 0, -1, 0, 1274027, -3699111,
    2, 0, 0, 0, 658314, -2955968,
    0, 0, 2, 0, 213618, -569925,
    0, 1, 0, 0, -185116, 48888,
    0, 0, 0, 2, -114332, -3149,
    2, 0, -2, 0, 58793, 246158,
    2, -1, -1, 0, 57066, -152138,
    2, 0, 1, 0, 53322, -170733,
    2, -1, 0, 0, 45758, -204586,
    0, 1, -1, 0, -40923, -129620,
    1, 0, 0, 0, -34720, 108743,
    0, 1, 1, 0, -30383, 104755,
    2, 0, 0, -2, 15327, 10321,
    0, 0, 1, 2, -12528, 0,
    0, 0, 1, -2, 10980, 79661,
    4, 0, -1, 0, 10675, -34782,
    0, 0, 3, 0, 10034, -23210,
    4, 0, -2, 0, 8548, -21636,
    2, 1, -1, 0, -7888, 24208,
    2, 1, 0, 0, -6766, 30824,
    1, 0, -1, 0, -5163, -8379,
    1, 1, 0, 0, 4987, -16675,
    2, -1, 1, 0, 4036, -12831,
    2, 0, 2, 0, 3994, -10445,
    4, 0, 0, 0, 3861, -11650,
    2, 0, -3, 0, 3665, 14403,
    0, 1, -2, 0, -2689, -7003,
    2, 0, -1, 2, -2602, 0,
    2, -1, -2, 0, 2390, 10056,
    1, 0, 1, 0, -2348, 6322,
    2, -2, 0, 0, 2236, -9884,
    0, 1, 2, 0, -2120, 5751,
    0, 2, 0, 0, -2069, 0,
    2, -2, -1, 0, 2048, -4950,
    2, 0, 1, -2, -1773, 4130,
    2, 0, 0, 2, -1595, 0,
    4, -1, -1, 0, 1215, -3958,
    0, 0, 2, 2, -1110, 0,
    3, 0, -1, 0, -892, 3258,
    2, 1, 1, 0, -810, 2616,
    4, -1, -2, 0, 759, -1897,
    0, 2, -1, 0, -713, -2117,
    2, 2, -1, 0, -700, 2354,
    2, 1, -2, 0, 691, 0,
    2, -1, 0, -2, 596, 0,
    4, 0, 1, 0, 549, -1423,
    0, 0, 4, 0, 537, -1117,
    4, -1, 0, 0, 520, -1571,
    1, 0, -2, 0, -487, -1739,
    2, 1, 0, -2, -399, 0,
    0, 0, 2, -2, -381, -4421,
    1, 1, 1, 0, 351, 0,
    3, 0, -2, 0, -340, 0,
    4, 0, -3, 0, 330, 0,
    2, -1, 2, 0, 327, 0,
    0, 2, 1, 0, -323, 1165,
    1, 1, -1, 0, 299, 0,
    2, 0, 3, 0, 294, 0,
    2, 0, -1, -2, 0, 8752
]);

// Meeus table 47.B — periodic terms for the Moon's latitude.
// Flat rows of 5: D, M, M', F, Σb.
const moonLat = new Int32Array([
    0, 0, 0, 1, 5128122,
    0, 0, 1, 1, 280602,
    0, 0, 1, -1, 277693,
    2, 0, 0, -1, 173237,
    2, 0, -1, 1, 55413,
    2, 0, -1, -1, 46271,
    2, 0, 0, 1, 32573,
    0, 0, 2, 1, 17198,
    2, 0, 1, -1, 9266,
    0, 0, 2, -1, 8822,
    2, -1, 0, -1, 8216,
    2, 0, -2, -1, 4324,
    2, 0, 1, 1, 4200,
    2, 1, 0, -1, -3359,
    2, -1, -1, 1, 2463,
    2, -1, 0, 1, 2211,
    2, -1, -1, -1, 2065,
    0, 1, -1, -1, -1870,
    4, 0, -1, -1, 1828,
    0, 1, 0, 1, -1794,
    0, 0, 0, 3, -1749,
    0, 1, -1, 1, -1565,
    1, 0, 0, 1, -1491,
    0, 1, 1, 1, -1475,
    0, 1, 1, -1, -1410,
    0, 1, 0, -1, -1344,
    1, 0, 0, -1, -1335,
    0, 0, 3, 1, 1107,
    4, 0, 0, -1, 1021,
    4, 0, -1, 1, 833,
    0, 0, 1, -3, 777,
    4, 0, -2, 1, 671,
    2, 0, 0, -3, 607,
    2, 0, 2, -1, 596,
    2, -1, 1, -1, 491,
    2, 0, -2, 1, -451,
    0, 0, 3, -1, 439,
    2, 0, 2, 1, 422,
    2, 0, -3, -1, 421,
    2, 1, -1, 1, -366,
    2, 1, 0, 1, -351,
    4, 0, 0, 1, 331,
    2, -1, 1, 1, 315,
    2, -2, 0, -1, 302,
    0, 0, 1, 3, -283,
    2, 1, 1, -1, -229,
    1, 1, 0, -1, 223,
    1, 1, 0, 1, 223,
    0, 1, -2, -1, -220,
    2, 1, -1, -1, -220,
    1, 0, 1, 1, -185,
    2, -1, -2, -1, 181,
    0, 1, 2, 1, -177,
    4, 0, -2, -1, 176,
    4, -1, -1, -1, 166,
    1, 0, 1, -1, -164,
    4, 0, 1, -1, 132,
    1, 0, -1, -1, -119,
    4, -1, 0, -1, 115,
    2, -2, 0, 1, 107
]);

// Geocentric apparent equatorial coordinates of the Moon, Meeus ch. 47.
function moonCoords(d) {
    const t = d / 36525;
    const Lp = 218.3164477 + t * (481267.88123421 + t * (-0.0015786 + t * (1 / 538841 - t / 65194000)));
    const D = 297.8501921 + t * (445267.1114034 + t * (-0.0018819 + t * (1 / 545868 - t / 113065000)));
    const M = 357.5291092 + t * (35999.0502909 + t * (-0.0001536 + t / 24490000));
    const Mp = 134.9633964 + t * (477198.8675055 + t * (0.0087414 + t * (1 / 69699 - t / 14712000)));
    const F = 93.2720950 + t * (483202.0175233 + t * (-0.0036539 + t * (-1 / 3526000 + t / 863310000)));
    const A1 = 119.75 + 131.849 * t;
    const A2 = 53.09 + 479264.290 * t;
    const A3 = 313.45 + 481266.484 * t;
    const E = 1 - t * (0.002516 + t * 0.0000074);
    const Dr = rad * D, Mr = rad * M, Mpr = rad * Mp, Fr = rad * F;
    let sl = 0, sr = 0, sb = 0;

    for (let i = 0; i < moonLon.length; i += 6) {
        const m = moonLon[i + 1];
        const arg = moonLon[i] * Dr + m * Mr + moonLon[i + 2] * Mpr + moonLon[i + 3] * Fr;
        const f = m === 1 || m === -1 ? E : m === 2 || m === -2 ? E * E : 1;
        sl += moonLon[i + 4] * f * sin(arg);
        sr += moonLon[i + 5] * f * cos(arg);
    }

    for (let i = 0; i < moonLat.length; i += 5) {
        const m = moonLat[i + 1];
        const arg = moonLat[i] * Dr + m * Mr + moonLat[i + 2] * Mpr + moonLat[i + 3] * Fr;
        const f = m === 1 || m === -1 ? E : m === 2 || m === -2 ? E * E : 1;
        sb += moonLat[i + 4] * f * sin(arg);
    }

    const A1r = rad * A1, Lpr = rad * Lp;
    sl += 3958 * sin(A1r) + 1962 * sin(Lpr - Fr) + 318 * sin(rad * A2);
    sb += -2235 * sin(Lpr) + 382 * sin(rad * A3) + 175 * sin(A1r - Fr) + 175 * sin(A1r + Fr) +
        127 * sin(Lpr - Mpr) - 115 * sin(Lpr + Mpr);

    const {dpsi, eps} = nutationObliquity(t);
    const l = rad * (Lp + sl / 1e6 + dpsi);
    const b = rad * (sb / 1e6);

    return {
        ra: atan(sin(l) * cos(eps) - tan(b) * sin(eps), cos(l)),
        dec: asin(sin(b) * cos(eps) + cos(b) * sin(eps) * sin(l)),
        dist: 385000.56 + sr / 1000
    };
}

function getMoonPosition(date, lat, lon) {
    const lw = rad * -lon;
    const phi = rad * lat;
    const d = toDays(date);
    const c = moonCoords(toDaysTT(d));
    const H = siderealTime(d, lw) - c.ra;
    const hGeo = altitude(H, phi, c.dec);
    const h = hGeo - asin(earthRadius / c.dist * cos(hGeo));

    return {
        altitude: (h + astroRefraction(h)) / rad,
        distance: c.dist
    };
}

function hoursLater(date, h) {
    return new Date(date.valueOf() + h * dayMs / 24);
}

// Upper-limb height at the rise/set horizon, with apparent refraction and semidiameter.
function moonHeight(date, lat, lon) {
    const p = getMoonPosition(date, lat, lon);
    return p.altitude + 0.2725 * asin(earthRadius / p.distance) / rad + 0.09;
}

// Refine a crossing found by the quadratic sampler against the calculated altitude curve.
function refineMoonCross(tMs, lat, lon) {
    for (let i = 0; i < 2; i++) {
        const h = moonHeight(new Date(tMs), lat, lon);
        const dh = (moonHeight(new Date(tMs + 30000), lat, lon) - moonHeight(new Date(tMs - 30000), lat, lon)) / 60000;
        tMs -= h / dh;
    }
    return tMs;
}

function normalizeDate(date) {
    if (!(date instanceof Date) && typeof date !== 'number') {
        throw new TypeError('date must be a Date or a Unix timestamp in milliseconds');
    }
    const value = date instanceof Date ? date.getTime() : date;
    if (!Number.isFinite(value)) throw new TypeError('date must be valid');
    return new Date(value);
}

function validateCoordinate(name, value, min, max) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new TypeError(`${name} must be a finite number`);
    }
    if (value < min || value > max) {
        throw new RangeError(`${name} must be between ${min} and ${max}`);
    }
}

function getMoonTimes(date, lat, lon) {
    const day = normalizeDate(date);
    validateCoordinate('lat', lat, -90, 90);
    validateCoordinate('lon', lon, -180, 180);

    // SunCalc v2.0.2 returns crossings within the UTC calendar day of this instant.
    day.setUTCHours(0, 0, 0, 0);

    let h0 = moonHeight(day, lat, lon);
    let rise, set, hMax = h0;

    // Sample in two-hour chunks and fit a three-point quadratic through each chunk.
    for (let i = 1; i <= 24; i += 2) {
        const h1 = moonHeight(hoursLater(day, i), lat, lon);
        const h2 = moonHeight(hoursLater(day, i + 1), lat, lon);
        hMax = Math.max(hMax, h1, h2);

        const a = (h0 + h2) / 2 - h1;
        const b = (h2 - h0) / 2;
        const xe = -b / (2 * a);
        const d = b * b - 4 * a * h1;
        let roots = 0, x1 = 0, x2 = 0;
        const ye = (a * xe + b) * xe + h1;

        if (d >= 0) {
            const dx = sqrt(d) / (abs(a) * 2);
            x1 = xe - dx;
            x2 = xe + dx;
            if (abs(x1) <= 1) roots++;
            if (abs(x2) <= 1) roots++;
            if (x1 < -1) x1 = x2;
        }

        if (roots === 1) {
            if (h0 < 0) rise = i + x1;
            else set = i + x1;
        } else if (roots === 2) {
            rise = i + (ye < 0 ? x2 : x1);
            set = i + (ye < 0 ? x1 : x2);
        }

        if (rise !== undefined && set !== undefined) break;
        h0 = h2;
    }

    const result = {};
    if (rise !== undefined) result.rise = new Date(refineMoonCross(hoursLater(day, rise).valueOf(), lat, lon));
    if (set !== undefined) result.set = new Date(refineMoonCross(hoursLater(day, set).valueOf(), lat, lon));

    if (rise === undefined && set === undefined) {
        result.alwaysUp = hMax > 0;
        result.alwaysDown = hMax <= 0;
    }

    return result;
}

// ---- Sun times subset (SunCalc v2.0.2 algorithms, BSD-2-Clause) ----
const J0 = 0.0009;
function fromJulian(j){ return new Date((j + 0.5 - J1970) * dayMs); }
function solarMeanAnomaly(d){ return rad * (357.5291 + 0.98560028 * d); }
function eclipticLongitude(M){
    const C = rad * (1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M));
    const P = rad * 102.9372;
    return M + C + P + PI;
}
function sunDeclination(d){ return asin(sin(eclipticLongitude(solarMeanAnomaly(d))) * sin(rad * 23.4397)); }
function julianCycle(d, lw){ return Math.round(d - J0 - lw / (2 * PI)); }
function approxTransit(Ht, lw, n){ return J0 + (Ht + lw) / (2 * PI) + n; }
function solarTransitJ(ds, M, L){ return J2000 + ds + 0.0053 * sin(M) - 0.0069 * sin(2 * L); }
function hourAngle(h, phi, d){ return acos((sin(h) - sin(phi) * sin(d)) / (cos(phi) * cos(d))); }
function getSetJ(h, lw, phi, dec, n, M, L){
    const w = hourAngle(h, phi, dec);
    const a = approxTransit(w, lw, n);
    return solarTransitJ(a, M, L);
}
function getSunTimes(date, lat, lon){
    const day = normalizeDate(date);
    validateCoordinate('lat', lat, -90, 90);
    validateCoordinate('lon', lon, -180, 180);
    day.setUTCHours(0, 0, 0, 0);
    const lw = rad * -lon, phi = rad * lat;
    const d = toDays(day);
    const n = julianCycle(d, lw);
    const ds = approxTransit(0, lw, n);
    const M = solarMeanAnomaly(ds);
    const L = eclipticLongitude(M);
    const dec = sunDeclination(ds);
    const Jnoon = solarTransitJ(ds, M, L);
    const result = {};
    for (const [name, angle] of [['dawn', -6], ['sunrise', -0.833], ['goldStart', -4], ['goldEnd', 6]]){
        const Jset = getSetJ(rad * angle, lw, phi, dec, n, M, L);
        const Jrise = Jnoon - (Jset - Jnoon);
        const riseD = fromJulian(Jrise), setD = fromJulian(Jset);
        result[name] = isFinite(riseD.getTime()) ? riseD : undefined;
        result[{dawn:'dusk',sunrise:'sunset',goldStart:'eveningEnd',goldEnd:'eveningStart'}[name]] = isFinite(setD.getTime()) ? setD : undefined;
    }
    return result;
}

const YasnoMoonTimes = {getMoonTimes, getSunTimes};

if (typeof module === 'object' && module.exports) module.exports = YasnoMoonTimes;
if (typeof window !== 'undefined') window.YasnoMoonTimes = YasnoMoonTimes;
})();
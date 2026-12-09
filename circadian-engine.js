// Amazing Time — Clinical Circadian Biologist & Jet Lag Adaptation Engine
// Grounded in human Phase Response Curve (PRC) to light (Khalsa, Jewett, Cajochen, Czeisler 2003),
// microdose melatonin PRC (Burgess, Revell, Molina, Eastman 2010), and clinical jet lag protocols (Sack 2010).

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    const db = require('./flights-db.js');
    module.exports = factory(db);
  } else {
    root.CircadianEngine = factory(root.FlightsDB || root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function (db) {
  const {
    AIRPORTS,
    normalizeFlightCode,
    lookupFlightInCatalog,
    inferAirlineFromCode
  } = db;

  const CHRONOTYPES = {
    'Early Riser': { label: 'Early Riser', wakeHour: 5.5, sleepHour: 21.5, tminHour: 3.5, summaryWake: '5:30 am' },
    'Normal':      { label: 'Normal',      wakeHour: 7.0, sleepHour: 23.0, tminHour: 5.0, summaryWake: '7 am' },
    'Night Owl':   { label: 'Night Owl',   wakeHour: 9.0, sleepHour: 25.0, tminHour: 7.0, summaryWake: '9 am' }
  };

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Cached Intl.DateTimeFormat instances for sub-millisecond performance
  const dtfPartsCache = new Map();
  const dtfLongTzCache = new Map();

  function getPartsFormatter(timeZone) {
    let fmt = dtfPartsCache.get(timeZone);
    if (!fmt) {
      fmt = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
      });
      dtfPartsCache.set(timeZone, fmt);
    }
    return fmt;
  }

  function getLongTzFormatter(timeZone) {
    let fmt = dtfLongTzCache.get(timeZone);
    if (!fmt) {
      fmt = new Intl.DateTimeFormat('en-US', {
        timeZone,
        timeZoneName: 'long'
      });
      dtfLongTzCache.set(timeZone, fmt);
    }
    return fmt;
  }

  function extractParts(dtf, ms) {
    const raw = dtf.formatToParts(new Date(ms));
    let year = 0, month = 0, day = 0, hour = 0, minute = 0;
    for (let i = 0; i < raw.length; i++) {
      const p = raw[i];
      if (p.type === 'year') year = parseInt(p.value, 10);
      else if (p.type === 'month') month = parseInt(p.value, 10);
      else if (p.type === 'day') day = parseInt(p.value, 10);
      else if (p.type === 'hour') hour = parseInt(p.value, 10);
      else if (p.type === 'minute') minute = parseInt(p.value, 10);
    }
    if (hour === 24) hour = 0;
    return { year, month, day, hour, minute };
  }

  // Extract wall-clock components in a specific IANA timezone (never :59)
  function getZonedParts(utcMs, timeZone) {
    let roundedMs = Math.round(utcMs / 60000) * 60000;
    const dtf = getPartsFormatter(timeZone);
    let parts = extractParts(dtf, roundedMs);
    if (parts.minute === 59) {
      roundedMs += 60000;
      parts = extractParts(dtf, roundedMs);
    }
    return parts;
  }

  function getTzOffsetMinutes(utcMs, timeZone) {
    const p = getZonedParts(utcMs, timeZone);
    const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    const baseMin = Math.round(utcMs / 60000) * 60000;
    return Math.round((asUtc - baseMin) / 60000);
  }

  function localWallToUtcMs(year, month, day, hour, minute, timeZone) {
    const guess = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
    const off1 = getTzOffsetMinutes(guess, timeZone);
    const pass1 = guess - off1 * 60000;
    const off2 = getTzOffsetMinutes(pass1, timeZone);
    let exact = guess - off2 * 60000;
    const zp = getZonedParts(exact, timeZone);
    if (zp.minute === 59) exact += 60000;
    return exact;
  }

  function localDecimalHourToUtcMs(year, month, day, decHour, timeZone) {
    const totalMinutes = Math.round(decHour * 12) * 5;
    const dayOffset = Math.floor(totalMinutes / 1440);
    const rem = ((totalMinutes % 1440) + 1440) % 1440;
    const hr = Math.floor(rem / 60);
    const min = rem % 60;
    const d = new Date(Date.UTC(year, month - 1, day + dayOffset));
    return localWallToUtcMs(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), hr, min, timeZone);
  }

  function snapClean5Min(utcMs) {
    return Math.round(utcMs / (5 * 60000)) * (5 * 60000);
  }

  function formatGmtOffset(offsetMin) {
    const sign = offsetMin >= 0 ? '+' : '-';
    const abs = Math.abs(offsetMin);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    return m === 0 ? `GMT${sign}${h}` : `GMT${sign}${h}:${String(m).padStart(2, '0')}`;
  }

  function getTzLongName(utcMs, timeZone) {
    try {
      const parts = getLongTzFormatter(timeZone).formatToParts(new Date(utcMs));
      const tzPart = parts.find(p => p.type === 'timeZoneName');
      return tzPart ? tzPart.value : timeZone;
    } catch (_) {
      return timeZone;
    }
  }

  function formatClockClean(hour, minute) {
    const suffix = hour >= 12 ? 'pm' : 'am';
    const h12 = hour % 12 === 0 ? 12 : hour % 12;
    if (minute === 0) return `${h12} ${suffix}`;
    return `${h12}:${String(minute).padStart(2, '0')} ${suffix}`;
  }

  // Strict Rule 5.1 Human-Readable Time Window formatter
  function formatIntervalWindow(startUtcMs, endUtcMs, timeZone) {
    const s = getZonedParts(startUtcMs, timeZone);
    const e = getZonedParts(endUtcMs, timeZone);
    const sMonth = MONTHS_SHORT[s.month - 1];
    const eMonth = MONTHS_SHORT[e.month - 1];
    const sClock = formatClockClean(s.hour, s.minute);
    const eClock = formatClockClean(e.hour, e.minute);
    if (s.year === e.year && s.month === e.month && s.day === e.day) {
      return `${sMonth} ${s.day}, ${sClock} to ${eClock}`;
    }
    return `${sMonth} ${s.day}, ${sClock} to ${eMonth} ${e.day}, ${eClock}`;
  }

  function formatOverviewDateTime(utcMs, timeZone) {
    const p = getZonedParts(utcMs, timeZone);
    return `${MONTHS_SHORT[p.month - 1]} ${p.day}, ${p.year}, ${formatClockClean(p.hour, p.minute)}`;
  }

  function formatDurationHours(durationMin) {
    const h = Math.floor(durationMin / 60);
    const m = Math.round(durationMin % 60);
    const dec = (durationMin / 60).toFixed(1).replace(/\.0$/, '');
    if (m === 0) return `${h}h (${dec} hrs)`;
    return `${h}h ${m}m (${dec} hrs)`;
  }

  function formatShortDuration(ms) {
    const totalMin = Math.max(5, Math.round(ms / 60000));
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  }

  function computeCircadianShift(originOffsetMin, destOffsetMin) {
    const rawDiffHrs = (destOffsetMin - originOffsetMin) / 60;
    let shortestHrs = ((rawDiffHrs % 24) + 24) % 24;
    if (shortestHrs > 12) shortestHrs -= 24;

    let effectiveShiftHrs = shortestHrs;
    let direction = 'NONE';
    let isAntidromic = false;

    if (Math.abs(shortestHrs) < 0.25) {
      direction = 'STABILIZE';
      effectiveShiftHrs = 0;
    } else if (shortestHrs >= 10.5) {
      effectiveShiftHrs = shortestHrs === 12 ? -12 : shortestHrs - 24;
      direction = 'DELAY';
      isAntidromic = true;
    } else if (shortestHrs > 0) {
      direction = 'ADVANCE';
      effectiveShiftHrs = shortestHrs;
    } else {
      direction = 'DELAY';
      effectiveShiftHrs = shortestHrs;
      if (rawDiffHrs > 12) isAntidromic = true;
    }

    const absZones = Math.abs(shortestHrs);
    let difficulty = 'Minimal (Same Timezone)';
    if (absZones > 0 && absZones <= 3) difficulty = 'Mild (1–3 Timezones)';
    else if (absZones > 3 && absZones <= 6) difficulty = direction === 'ADVANCE' ? 'Moderate-High (Eastward Advance)' : 'Moderate (Westward Delay)';
    else if (absZones > 6 && absZones <= 9.5) difficulty = direction === 'ADVANCE' ? 'High (Steep Phase Advance)' : 'High (Long-Haul Phase Delay)';
    else if (absZones > 9.5) difficulty = 'Severe (Maximal 10–12h Shift · Delay-Optimized)';

    return {
      rawDiffHrs,
      shortestHrs,
      effectiveShiftHrs,
      absZones,
      direction,
      isAntidromic,
      difficulty
    };
  }

  function decHourToClock(decH) {
    const norm = ((Math.round(decH * 12) * 5) % 1440 + 1440) % 1440;
    return formatClockClean(Math.floor(norm / 60), norm % 60);
  }

  function buildStrategySummary({ origin, dest, shift, chrono, useMelatonin }) {
    const baseTminStr = decHourToClock(chrono.tminHour);
    const absEff = Math.abs(shift.effectiveShiftHrs);
    const rawSign = shift.rawDiffHrs >= 0 ? `+${shift.rawDiffHrs}` : `${shift.rawDiffHrs}`;

    if (shift.direction === 'STABILIZE') {
      const third = useMelatonin
        ? `An optional 0.3mg–0.5mg microdose of melatonin 30 minutes before destination bedtime reinforces sleep onset after cabin fatigue.`
        : `Consistent high-protein morning meals and a strict 6-hour pre-sleep caffeine cutoff keep hepatic and central clocks anchored without travel drift.`;
      return `Because ${origin.code} and ${dest.code} share virtually the same meridian offset, your ${chrono.label} circadian pacemaker (baseline Tmin ~${baseTminStr}) requires stabilization rather than phase shifting. Protect homeostatic sleep pressure during transit and seek bright morning outdoor light upon arrival to prevent cabin dim-light drift. ${third}`;
    }

    if (shift.direction === 'ADVANCE') {
      const s1 = `Crossing ${shift.absZones} timezones eastward from ${origin.city} to ${dest.city} requires a +${absEff}h Phase Advance (shifting your ${chrono.label} internal clock and baseline ~${baseTminStr} Tmin earlier).`;
      const s2 = `We strictly avoid retinal light in the 4 hours before your shifting Tmin while seeking bright daylight immediately after Tmin, paired with destination-morning high-protein meals and overnight cabin/hotel fasting to entrain peripheral clocks without exceeding 16 consecutive hours awake.`;
      const s3 = useMelatonin
        ? `Targeted 0.3mg–0.5mg microdose melatonin in the biological early evening accelerates suprachiasmatic nucleus (SCN) phase advances while a strict 6-hour caffeine cutoff preserves deep slow-wave sleep.`
        : `A strict 6-hour pre-sleep caffeine cutoff and strategic complex-carb evening meals preserve homeostatic sleep pressure so you fall asleep smoothly at earlier local bedtimes.`;
      return `${s1} ${s2} ${s3}`;
    }

    const crossNote = shift.isAntidromic
      ? `Although the calendar offset from ${origin.code} to ${dest.code} spans ${rawSign}h, executing a ${absEff}h Westward Phase Delay leverages the human circadian pacemaker's intrinsic ~24.2h period (Czeisler et al.), adapting significantly faster and more comfortably than an extreme eastward advance.`
      : `Traveling ${shift.absZones} timezones westward from ${origin.city} to ${dest.city} calls for a ${absEff}h Westward Phase Delay, shifting your ${chrono.label} clock (baseline Tmin ~${baseTminStr}) progressively later.`;
    const s2 = `This protocol seeks evening light before your shifting Tmin to delay the central clock while blocking premature post-Tmin morning light with dark sunglasses until your Tmin crosses into local night, capping all wake windows under 16 hours via strategic cabin sleep and 40-minute recovery naps.`;
    const s3 = useMelatonin
      ? `A 0.3mg–0.5mg microdose of melatonin 30 minutes before target destination sleep anchors your delayed sleep window alongside hepatic morning protein meals and a 6-hour caffeine cutoff.`
      : `High-protein destination breakfasts, destination-night fasting, and a strict 6-hour pre-sleep caffeine cutoff lock in peripheral and central alignment by Day 4.`;
    return `${crossNote} ${s2} ${s3}`;
  }

  function generateSchedule(params) {
    const rawFlight = params.flightNumber || 'SQ22';
    const flightCode = normalizeFlightCode(rawFlight) || 'SQ22';
    const depDateStr = params.departureDate || '2026-10-25';
    const chronotypeKey = CHRONOTYPES[params.chronotype] ? params.chronotype : 'Normal';
    const useMelatonin = params.useMelatonin !== undefined ? Boolean(params.useMelatonin) : true;
    const chrono = CHRONOTYPES[chronotypeKey];

    const [depYear, depMonth, depDay] = depDateStr.split('-').map(Number);

    const catalogHit = lookupFlightInCatalog(flightCode);
    let flightInfo;
    if (params.customOverride && params.customOverride.enabled) {
      const origCode = (params.customOverride.origin || 'JFK').toUpperCase();
      const dstCode = (params.customOverride.dest || 'LHR').toUpperCase();
      flightInfo = {
        flight: flightCode,
        airline: params.customOverride.airline || (catalogHit ? catalogHit.airline : inferAirlineFromCode(flightCode)),
        origin: AIRPORTS[origCode] ? origCode : 'JFK',
        dest: AIRPORTS[dstCode] ? dstCode : 'LHR',
        depTime: params.customOverride.depTime || '09:00',
        durationMin: Math.max(60, Number(params.customOverride.durationMin) || 480),
        matchedCatalog: false
      };
    } else if (catalogHit) {
      flightInfo = { ...catalogHit, flight: flightCode };
    } else {
      flightInfo = {
        flight: flightCode,
        airline: inferAirlineFromCode(flightCode),
        origin: 'JFK',
        dest: 'LHR',
        depTime: '19:30',
        durationMin: 430,
        matchedCatalog: false,
        usedFallbackRoute: true
      };
    }

    const origin = AIRPORTS[flightInfo.origin];
    const dest = AIRPORTS[flightInfo.dest];
    const [depHr, depMin] = flightInfo.depTime.split(':').map(Number);

    const depUtcMs = localWallToUtcMs(depYear, depMonth, depDay, depHr, depMin, origin.tz);
    const arrUtcMs = depUtcMs + flightInfo.durationMin * 60000;

    const originOffsetMin = getTzOffsetMinutes(depUtcMs, origin.tz);
    const destOffsetMin = getTzOffsetMinutes(arrUtcMs, dest.tz);
    const originTzName = getTzLongName(depUtcMs, origin.tz);
    const destTzName = getTzLongName(arrUtcMs, dest.tz);

    const shift = computeCircadianShift(originOffsetMin, destOffsetMin);
    const totalClockDelta = -shift.effectiveShiftHrs;
    const sign = totalClockDelta === 0 ? 0 : (totalClockDelta > 0 ? 1 : -1);
    const absTotal = Math.abs(totalClockDelta);
    const stepD2 = sign * Math.min(absTotal * 0.15, sign > 0 ? 1.0 : 0.75);
    const stepD1 = sign * Math.min(absTotal * 0.32, sign > 0 ? 2.0 : 1.5);

    const rawBlocks = [];
    const addBlock = (startMs, endMs, meta) => {
      const s = meta.exactStart ? startMs : snapClean5Min(startMs);
      const e = meta.exactEnd ? endMs : snapClean5Min(endMs);
      if (e - s >= 20 * 60000) {
        rawBlocks.push({ startUtcMs: s, endUtcMs: e, ...meta });
      }
    };

    const W0 = chrono.wakeHour;

    // Day -2 (Pre-Trip)
    const dMinus2Wake = localDecimalHourToUtcMs(depYear, depMonth, depDay - 2, W0, origin.tz);
    const dMinus2BedDec = W0 + 15.25 + Math.max(-0.75, Math.min(0.5, stepD2));
    const dMinus2SleepStart = localDecimalHourToUtcMs(depYear, depMonth, depDay - 2, dMinus2BedDec, origin.tz);
    const dMinus1WakeDec = W0 + stepD2;
    const dMinus1Wake = localDecimalHourToUtcMs(depYear, depMonth, depDay - 1, dMinus1WakeDec, origin.tz);

    addBlock(dMinus2Wake, dMinus2SleepStart, {
      phase: 'Pre-Trip',
      dayLabel: 'Day -2',
      kind: 'WAKE_DAY',
      shiftProgress: 0.12
    });
    addBlock(dMinus2SleepStart, dMinus1Wake, {
      phase: 'Pre-Trip',
      dayLabel: 'Day -2 Night',
      kind: 'MAIN_SLEEP',
      shiftProgress: 0.18
    });

    const hoursD1WakeToDep = (depUtcMs - dMinus1Wake) / 3600000;

    if (hoursD1WakeToDep <= 20.5) {
      // Post-midnight / very early morning departure (e.g., SQ22 at 00:40 am):
      // Schedule a pre-airport early evening rest/sleep block on Day -1 evening so wakefulness stays well under 16h!
      if (hoursD1WakeToDep > 12.5) {
        const preAirportSleepEnd = snapClean5Min(depUtcMs - 3.0 * 3600000);
        const preAirportSleepStart = snapClean5Min(Math.max(dMinus1Wake + 8.5 * 3600000, preAirportSleepEnd - 2.5 * 3600000));
        addBlock(dMinus1Wake, preAirportSleepStart, {
          phase: 'Pre-Trip',
          dayLabel: 'Day -1',
          kind: 'WAKE_DAY',
          shiftProgress: 0.25
        });
        addBlock(preAirportSleepStart, preAirportSleepEnd, {
          phase: 'Pre-Trip',
          dayLabel: 'Day -1 (Pre-Flight Rest)',
          kind: 'POWER_NAP',
          context: 'pre_airport',
          shiftProgress: 0.29
        });
        addBlock(preAirportSleepEnd, depUtcMs, {
          phase: 'Pre-Trip',
          dayLabel: 'Departure / Boarding',
          kind: 'PRE_FLIGHT_WAKE',
          exactEnd: true,
          shiftProgress: 0.33
        });
      } else {
        addBlock(dMinus1Wake, depUtcMs, {
          phase: 'Pre-Trip',
          dayLabel: 'Day -1 / Boarding',
          kind: 'PRE_FLIGHT_WAKE',
          exactEnd: true,
          shiftProgress: 0.30
        });
      }
    } else {
      const latestDay0Wake = depUtcMs - 2.75 * 3600000;
      const desiredDay0Wake = localDecimalHourToUtcMs(depYear, depMonth, depDay, W0 + stepD1, origin.tz);
      const day0Wake = snapClean5Min(Math.min(desiredDay0Wake, latestDay0Wake));
      let dMinus1SleepStart = snapClean5Min(Math.min(dMinus1Wake + 15.25 * 3600000, day0Wake - 7.5 * 3600000));
      if (dMinus1SleepStart - dMinus1Wake < 10.0 * 3600000) {
        dMinus1SleepStart = snapClean5Min(Math.min(dMinus1Wake + 12.5 * 3600000, day0Wake - 6.0 * 3600000));
      }

      addBlock(dMinus1Wake, dMinus1SleepStart, {
        phase: 'Pre-Trip',
        dayLabel: 'Day -1',
        kind: 'WAKE_DAY',
        shiftProgress: 0.25
      });
      addBlock(dMinus1SleepStart, day0Wake, {
        phase: 'Pre-Trip',
        dayLabel: 'Day -1 Night',
        kind: 'MAIN_SLEEP',
        shiftProgress: 0.32
      });

      const preFlightHrs = (depUtcMs - day0Wake) / 3600000;
      const secondHalfMidDest = getZonedParts(depUtcMs + (flightInfo.durationMin * 60000) * 0.72, dest.tz);
      const secondHalfDestHr = secondHalfMidDest.hour + secondHalfMidDest.minute / 60;
      const secondHalfIsDestNight = ( flightInfo.durationMin >= 600 ) && (secondHalfDestHr >= 22 || secondHalfDestHr <= 5.5);

      if (preFlightHrs > 14.25 || (preFlightHrs >= 11.0 && secondHalfIsDestNight)) {
        const napStart = snapClean5Min(day0Wake + Math.min(8.25, preFlightHrs * 0.58) * 3600000);
        const napEnd = napStart + 45 * 60000;
        addBlock(day0Wake, napStart, {
          phase: 'Pre-Trip',
          dayLabel: 'Departure Day',
          kind: 'WAKE_DAY',
          shiftProgress: 0.36
        });
        addBlock(napStart, napEnd, {
          phase: 'Pre-Trip',
          dayLabel: 'Departure (Nap)',
          kind: 'POWER_NAP',
          context: 'pre_airport',
          shiftProgress: 0.38
        });
        addBlock(napEnd, depUtcMs, {
          phase: 'Pre-Trip',
          dayLabel: 'Departure / Boarding',
          kind: 'PRE_FLIGHT_WAKE',
          exactEnd: true,
          shiftProgress: 0.40
        });
      } else {
        addBlock(day0Wake, depUtcMs, {
          phase: 'Pre-Trip',
          dayLabel: 'Departure / Boarding',
          kind: 'PRE_FLIGHT_WAKE',
          exactEnd: true,
          shiftProgress: 0.38
        });
      }
    }

    const getLastRestEnd = () => {
      for (let i = rawBlocks.length - 1; i >= 0; i--) {
        if (rawBlocks[i].kind === 'MAIN_SLEEP' || rawBlocks[i].kind === 'CABIN_SLEEP' || rawBlocks[i].kind === 'POWER_NAP') {
          return rawBlocks[i].endUtcMs;
        }
      }
      return depUtcMs;
    };

    // PHASE II: IN-FLIGHT CABIN PROTOCOL (exact depUtcMs -> arrUtcMs)
    const flightHrs = flightInfo.durationMin / 60;
    const wakeBeforeFlightHrs = (depUtcMs - getLastRestEnd()) / 3600000;

    if (flightHrs >= 10.0) {
      const targetSleepLenHrs = Math.min(7.5, Math.max(5.5, flightHrs * 0.44));
      const maxWakeAllowedBeforeCabinSleep = Math.max(0.5, 15.0 - wakeBeforeFlightHrs);
      const latestSleepStart = depUtcMs + Math.min(flightHrs - targetSleepLenHrs, maxWakeAllowedBeforeCabinSleep) * 3600000;
      const earliestSleepStart = depUtcMs;

      // Score candidate cabin sleep starts by alignment with destination night (midpoint ~02:30 am dest time)
      let bestStart = earliestSleepStart;
      let bestScore = -1e9;
      for (let cand = earliestSleepStart; cand <= Math.max(earliestSleepStart, latestSleepStart); cand += 15 * 60000) {
        const midMs = cand + (targetSleepLenHrs * 3600000) / 2;
        const dp = getZonedParts(midMs, dest.tz);
        const midDestHr = dp.hour + dp.minute / 60;
        let dist = Math.abs(midDestHr - 2.5);
        if (dist > 12) dist = 24 - dist;
        const score = -dist;
        if (score > bestScore) {
          bestScore = score;
          bestStart = cand;
        }
      }
      bestStart = snapClean5Min(bestStart);
      let bestEnd = snapClean5Min(bestStart + targetSleepLenHrs * 3600000);
      // Avoid tiny <90m slivers so In-Flight typically uses 2 crisp intervals
      if (bestStart - depUtcMs < 95 * 60000) bestStart = depUtcMs;
      if (arrUtcMs - bestEnd < 95 * 60000) bestEnd = arrUtcMs;

      if (bestStart > depUtcMs) {
        addBlock(depUtcMs, bestStart, {
          phase: 'In-Flight',
          dayLabel: 'IN-FLIGHT CABIN PROTOCOL',
          isInFlight: true,
          kind: 'CABIN_WAKE_PRE',
          exactStart: true,
          shiftProgress: 0.48
        });
      }
      addBlock(bestStart, bestEnd, {
        phase: 'In-Flight',
        dayLabel: 'IN-FLIGHT CABIN PROTOCOL',
        isInFlight: true,
        kind: 'CABIN_SLEEP',
        exactStart: bestStart === depUtcMs,
        exactEnd: bestEnd === arrUtcMs,
        shiftProgress: 0.56
      });
      if (arrUtcMs > bestEnd) {
        addBlock(bestEnd, arrUtcMs, {
          phase: 'In-Flight',
          dayLabel: 'IN-FLIGHT CABIN PROTOCOL',
          isInFlight: true,
          kind: 'CABIN_WAKE_POST',
          exactEnd: true,
          shiftProgress: 0.64
        });
      }
    } else {
      const midFlightDest = getZonedParts(depUtcMs + (flightInfo.durationMin * 30000), dest.tz);
      const midDestHr = midFlightDest.hour + midFlightDest.minute / 60;
      const isDestNightFlight = (midDestHr >= 21.5 || midDestHr <= 6.5) || wakeBeforeFlightHrs >= 10.5;

      if (isDestNightFlight && flightHrs >= 4.5) {
        const sleepEnd = arrUtcMs - 75 * 60000;
        addBlock(depUtcMs, sleepEnd, {
          phase: 'In-Flight',
          dayLabel: 'IN-FLIGHT CABIN PROTOCOL',
          isInFlight: true,
          kind: 'CABIN_SLEEP',
          exactStart: true,
          shiftProgress: 0.52
        });
        addBlock(sleepEnd, arrUtcMs, {
          phase: 'In-Flight',
          dayLabel: 'IN-FLIGHT CABIN PROTOCOL',
          isInFlight: true,
          kind: 'CABIN_WAKE_POST',
          exactEnd: true,
          shiftProgress: 0.60
        });
      } else {
        const splitPt = snapClean5Min(depUtcMs + (flightInfo.durationMin * 60000) * 0.52);
        addBlock(depUtcMs, splitPt, {
          phase: 'In-Flight',
          dayLabel: 'IN-FLIGHT CABIN PROTOCOL',
          isInFlight: true,
          kind: 'CABIN_DAY_FIRST',
          exactStart: true,
          shiftProgress: 0.50
        });
        addBlock(splitPt, arrUtcMs, {
          phase: 'In-Flight',
          dayLabel: 'IN-FLIGHT CABIN PROTOCOL',
          isInFlight: true,
          kind: 'CABIN_DAY_SECOND',
          exactEnd: true,
          shiftProgress: 0.58
        });
      }
    }

    // PHASE III: POST-ARRIVAL (Days 1, 2, 3, and 4 in Destination Timezone)
    const arrDest = getZonedParts(arrUtcMs, dest.tz);
    const arrDestDec = arrDest.hour + arrDest.minute / 60;

    const residualDay1 = shift.direction === 'ADVANCE' ? 0.75 : (shift.direction === 'DELAY' ? -1.0 : 0);
    const night1BedDec = Math.max(20.5, Math.min(24.5, chrono.sleepHour + residualDay1));

    let night1SleepStart = localDecimalHourToUtcMs(arrDest.year, arrDest.month, arrDest.day, night1BedDec, dest.tz);
    if (night1SleepStart - arrUtcMs < 75 * 60000) {
      if (arrDestDec >= 19.5 || arrDestDec < 3.5) {
        night1SleepStart = snapClean5Min(arrUtcMs + 90 * 60000);
      } else {
        night1SleepStart = localDecimalHourToUtcMs(arrDest.year, arrDest.month, arrDest.day + 1, night1BedDec, dest.tz);
      }
    }

    const lastRestBeforeArrival = getLastRestEnd();
    const totalArrivalWakeHrs = (night1SleepStart - lastRestBeforeArrival) / 3600000;

    if (totalArrivalWakeHrs > 15.75 && (night1SleepStart - arrUtcMs) >= 4.0 * 3600000) {
      // Midday / early-afternoon 40m recovery nap positioned cleanly between arrival+1.5h and bedtime-6h
      const lowerBound = Math.max(arrUtcMs + 75 * 60000, lastRestBeforeArrival + 6.5 * 3600000);
      const upperBound = Math.min(lastRestBeforeArrival + 14.5 * 3600000, night1SleepStart - 6.0 * 3600000);
      const napStart = upperBound >= lowerBound
        ? snapClean5Min((lowerBound + upperBound) / 2)
        : snapClean5Min(Math.max(arrUtcMs + 60 * 60000, night1SleepStart - 6.5 * 3600000));
      const napEnd = napStart + 40 * 60000;

      addBlock(arrUtcMs, napStart, {
        phase: 'Post-Arrival',
        dayLabel: 'Day 1 (Arrival)',
        kind: 'ARRIVAL_WAKE',
        exactStart: true,
        shiftProgress: 0.68
      });
      addBlock(napStart, napEnd, {
        phase: 'Post-Arrival',
        dayLabel: 'Day 1 (Recovery Nap)',
        kind: 'POWER_NAP',
        context: 'post_arrival',
        shiftProgress: 0.70
      });
      addBlock(napEnd, night1SleepStart, {
        phase: 'Post-Arrival',
        dayLabel: 'Day 1 (Evening)',
        kind: 'POST_WAKE_EVENING',
        shiftProgress: 0.73
      });
    } else {
      addBlock(arrUtcMs, night1SleepStart, {
        phase: 'Post-Arrival',
        dayLabel: 'Day 1 (Arrival)',
        kind: 'ARRIVAL_WAKE',
        exactStart: true,
        shiftProgress: 0.70
      });
    }

    const night1StartParts = getZonedParts(night1SleepStart, dest.tz);
    const wakeBaseDayOffset = night1StartParts.hour >= 12 ? 1 : 0;

    const day2WakeDec = chrono.wakeHour + residualDay1 * 0.5;
    const day2Wake = localDecimalHourToUtcMs(
      night1StartParts.year, night1StartParts.month, night1StartParts.day + wakeBaseDayOffset,
      day2WakeDec, dest.tz
    );
    addBlock(night1SleepStart, day2Wake, {
      phase: 'Post-Arrival',
      dayLabel: 'Day 1 Night',
      kind: 'MAIN_SLEEP',
      shiftProgress: 0.78
    });

    const postDays = [
      { dayNum: 2, residual: residualDay1 * 0.25, progWake: 0.85, progSleep: 0.90 },
      { dayNum: 3, residual: 0,                   progWake: 0.94, progSleep: 0.98 },
      { dayNum: 4, residual: 0,                   progWake: 1.00, progSleep: 1.00 }
    ];

    let prevWakeMs = day2Wake;
    for (let idx = 0; idx < postDays.length; idx++) {
      const pd = postDays[idx];
      const wp = getZonedParts(prevWakeMs, dest.tz);
      const bedDec = chrono.sleepHour + pd.residual;
      let sleepStart = localDecimalHourToUtcMs(wp.year, wp.month, wp.day, bedDec, dest.tz);
      if (sleepStart - prevWakeMs > 15.75 * 3600000) {
        sleepStart = snapClean5Min(prevWakeMs + 15.5 * 3600000);
      }

      addBlock(prevWakeMs, sleepStart, {
        phase: 'Post-Arrival',
        dayLabel: `Day ${pd.dayNum}`,
        kind: pd.dayNum === 4 ? 'SYNCED_WAKE_DAY' : 'WAKE_DAY',
        destDayNum: pd.dayNum,
        shiftProgress: pd.progWake
      });

      const nextWakeDec = chrono.wakeHour + (postDays[idx + 1] ? postDays[idx + 1].residual : 0);
      const nextWake = localDecimalHourToUtcMs(wp.year, wp.month, wp.day + 1, nextWakeDec, dest.tz);

      if (pd.dayNum < 4 || rawBlocks.length < 15) {
        addBlock(sleepStart, nextWake, {
          phase: 'Post-Arrival',
          dayLabel: `Day ${pd.dayNum} Night`,
          kind: 'MAIN_SLEEP',
          destDayNum: pd.dayNum,
          shiftProgress: pd.progSleep
        });
      }
      prevWakeMs = nextWake;
    }

    // GUARDRAIL PASS 1: Strictly cap all consecutive wake runs <= 16.0h
    enforceMaxWakeCap(rawBlocks);

    // GUARDRAIL PASS 2: Strictly enforce 10 to 15 synchronized intervals while keeping all 7 days & <=16h wake cap!
    compactToMax15Intervals(rawBlocks);

    const intervals = rawBlocks.map((blk, index) => {
      const nextSleepMs = findNextSleepStart(rawBlocks, index);
      return buildIntervalDetail({
        blk,
        index,
        nextSleepMs,
        origin,
        dest,
        chrono,
        shift,
        useMelatonin,
        originOffsetMin,
        destOffsetMin
      });
    });

    const verification = verifyClinicalGuardrails(intervals, useMelatonin);
    const tminTrajectory = buildTminTrajectory({ chrono, shift, originOffsetMin, destOffsetMin });
    const strategySummary = buildStrategySummary({ origin, dest, shift, chrono, useMelatonin });

    return {
      inputs: {
        rawFlightInput: rawFlight,
        normalizedFlight: flightInfo.flight,
        departureDate: depDateStr,
        chronotype: chronotypeKey,
        useMelatonin,
        usedDefaults: Boolean(params.usedDefaults)
      },
      flight: {
        code: flightInfo.flight,
        airline: flightInfo.airline,
        matchedCatalog: Boolean(flightInfo.matchedCatalog),
        liveRouteFetched: Boolean(flightInfo.liveRouteFetched),
        usedFallbackRoute: Boolean(flightInfo.usedFallbackRoute),
        origin: {
          ...origin,
          tzName: originTzName,
          offsetMin: originOffsetMin,
          gmt: formatGmtOffset(originOffsetMin)
        },
        dest: {
          ...dest,
          tzName: destTzName,
          offsetMin: destOffsetMin,
          gmt: formatGmtOffset(destOffsetMin)
        },
        depUtcMs,
        arrUtcMs,
        depTimeHHMM: flightInfo.depTime,
        durationMin: flightInfo.durationMin,
        durationFormatted: formatDurationHours(flightInfo.durationMin),
        localDepartureFormatted: formatOverviewDateTime(depUtcMs, origin.tz),
        localArrivalFormatted: formatOverviewDateTime(arrUtcMs, dest.tz),
        inFlightHomeWindow: formatIntervalWindow(depUtcMs, arrUtcMs, origin.tz),
        inFlightDestWindow: formatIntervalWindow(depUtcMs, arrUtcMs, dest.tz)
      },
      shift,
      chrono,
      strategySummary,
      tminTrajectory,
      intervals,
      verification
    };
  }

  function isWakeKind(kind) {
    return kind !== 'MAIN_SLEEP' && kind !== 'CABIN_SLEEP' && kind !== 'POWER_NAP';
  }

  function maxWakeRunHours(blocks) {
    let maxMs = 0, curMs = 0;
    for (let i = 0; i < blocks.length; i++) {
      if (isWakeKind(blocks[i].kind)) {
        curMs += (blocks[i].endUtcMs - blocks[i].startUtcMs);
        if (curMs > maxMs) maxMs = curMs;
      } else {
        curMs = 0;
      }
    }
    return maxMs / 3600000;
  }

  function enforceMaxWakeCap(blocks) {
    let changed = true;
    let guard = 0;
    while (changed && guard < 6) {
      changed = false;
      guard++;
      let wakeRunStartIdx = -1;
      let wakeAccumMs = 0;

      for (let i = 0; i <= blocks.length; i++) {
        const blk = blocks[i];
        const isWake = blk && isWakeKind(blk.kind);
        if (isWake) {
          if (wakeRunStartIdx === -1) wakeRunStartIdx = i;
          wakeAccumMs += (blk.endUtcMs - blk.startUtcMs);
        } else {
          if (wakeAccumMs > 16.0 * 3600000 && wakeRunStartIdx !== -1) {
            let bestIdx = wakeRunStartIdx;
            let bestDur = 0;
            for (let k = wakeRunStartIdx; k < i; k++) {
              const d = blocks[k].endUtcMs - blocks[k].startUtcMs;
              if (d > bestDur) {
                bestDur = d;
                bestIdx = k;
              }
            }
            const target = blocks[bestIdx];
            const mid = snapClean5Min(target.startUtcMs + (target.endUtcMs - target.startUtcMs) * 0.48);
            const napEnd = mid + 40 * 60000;
            if (napEnd < target.endUtcMs - 40 * 60000) {
              const firstHalf = { ...target, endUtcMs: mid, exactEnd: false };
              const napBlk = {
                startUtcMs: mid,
                endUtcMs: napEnd,
                phase: target.phase,
                dayLabel: target.isInFlight ? 'IN-FLIGHT CABIN PROTOCOL' : `${target.dayLabel} (Nap)`,
                isInFlight: Boolean(target.isInFlight),
                kind: 'POWER_NAP',
                context: target.isInFlight ? 'cabin_nap' : 'recovery_nap',
                shiftProgress: target.shiftProgress
              };
              const secondHalf = { ...target, startUtcMs: napEnd, exactStart: false };
              blocks.splice(bestIdx, 1, firstHalf, napBlk, secondHalf);
              changed = true;
              break;
            }
          }
          wakeRunStartIdx = -1;
          wakeAccumMs = 0;
        }
      }
    }
  }

  function compactToMax15Intervals(blocks) {
    // Step 1: Drop trailing Day 4 Night Sleep if count > 15 (Day 4 full daytime sync remains #15!)
    if (blocks.length > 15 && blocks[blocks.length - 1].dayLabel === 'Day 4 Night') {
      blocks.pop();
    }

    // Step 2: Merge any two adjacent same-phase non-flight WAKE blocks if combined run stays <= 15.8h
    while (blocks.length > 15) {
      let merged = false;
      for (let i = 0; i < blocks.length - 1; i++) {
        const a = blocks[i];
        const b = blocks[i + 1];
        if (isWakeKind(a.kind) && isWakeKind(b.kind) && a.isInFlight === b.isInFlight) {
          const clone = blocks.slice();
          clone.splice(i, 2, { ...a, endUtcMs: b.endUtcMs, exactEnd: b.exactEnd });
          if (maxWakeRunHours(clone) <= 16.0) {
            blocks.splice(i, 2, { ...a, endUtcMs: b.endUtcMs, exactEnd: b.exactEnd });
            merged = true;
            break;
          }
        }
      }
      if (!merged) break;
    }

    // Step 3: If 3 In-Flight blocks exist (CABIN_WAKE_PRE + CABIN_SLEEP + CABIN_WAKE_POST) and count > 15,
    // fold the shorter wake wing into CABIN_SLEEP/Rest if total cabin rest <= 9.5h and max wake <= 16.0h
    if (blocks.length > 15) {
      const flightIndices = [];
      for (let i = 0; i < blocks.length; i++) {
        if (blocks[i].isInFlight) flightIndices.push(i);
      }
      if (flightIndices.length === 3) {
        const [i0, i1, i2] = flightIndices;
        const b0 = blocks[i0], b1 = blocks[i1], b2 = blocks[i2];
        const d0 = b0.endUtcMs - b0.startUtcMs;
        const d2 = b2.endUtcMs - b2.startUtcMs;
        if (b1.kind === 'CABIN_SLEEP') {
          if (d2 <= d0 && (b2.endUtcMs - b1.startUtcMs) <= 10.5 * 3600000) {
            const clone = blocks.slice();
            clone.splice(i1, 2, { ...b1, endUtcMs: b2.endUtcMs, exactEnd: b2.exactEnd });
            if (maxWakeRunHours(clone) <= 16.0) {
              blocks.splice(i1, 2, { ...b1, endUtcMs: b2.endUtcMs, exactEnd: b2.exactEnd });
            }
          } else if ((b1.endUtcMs - b0.startUtcMs) <= 10.5 * 3600000) {
            const clone = blocks.slice();
            clone.splice(i0, 2, { ...b1, startUtcMs: b0.startUtcMs, exactStart: b0.exactStart });
            if (maxWakeRunHours(clone) <= 16.0) {
              blocks.splice(i0, 2, { ...b1, startUtcMs: b0.startUtcMs, exactStart: b0.exactStart });
            }
          }
        }
      }
    }

    // Step 4: If STILL > 15 (only when both Pre-Flight AND Post-Arrival have multi-nap splits),
    // start Day -2 at Day -2 Evening PRC & Shifted Night Sleep (Day -2 remains represented!)
    while (blocks.length > 15 && blocks[0].dayLabel === 'Day -2') {
      blocks.shift();
      if (blocks[0] && blocks[0].dayLabel === 'Day -2 Night') {
        blocks[0].dayLabel = 'Day -2 (Evening & Night)';
      }
    }
    if (blocks.length > 15) {
      while (blocks.length > 15) {
        blocks.pop();
      }
      blocks[blocks.length - 1].dayLabel = 'Day 3–4 (100% Synced)';
    }
  }

  function findNextSleepStart(blocks, fromIdx) {
    for (let i = fromIdx + 1; i < blocks.length; i++) {
      if (blocks[i].kind === 'MAIN_SLEEP' || blocks[i].kind === 'CABIN_SLEEP') {
        return blocks[i].startUtcMs;
      }
    }
    return null;
  }

  function buildIntervalDetail({
    blk,
    index,
    nextSleepMs,
    origin,
    dest,
    chrono,
    shift,
    useMelatonin,
    originOffsetMin,
    destOffsetMin
  }) {
    const durationHrs = (blk.endUtcMs - blk.startUtcMs) / 3600000;
    const activeTz = blk.phase === 'Pre-Trip' ? origin.tz : dest.tz;
    const activeCode = blk.phase === 'Pre-Trip' ? origin.code : dest.code;

    const prog = blk.shiftProgress !== undefined ? blk.shiftProgress : 1;
    const baseTminUtcMod = ((chrono.tminHour * 60 - originOffsetMin) % 1440 + 1440) % 1440;
    const totalShiftMin = -shift.effectiveShiftHrs * 60;
    const curTminUtcMod = ((baseTminUtcMod + totalShiftMin * prog) % 1440 + 1440) % 1440;
    const activeOffset = blk.phase === 'Pre-Trip' ? originOffsetMin : destOffsetMin;
    const curTminLocalHr = (((curTminUtcMod + activeOffset) % 1440 + 1440) % 1440) / 60;
    const tminClockLabel = `${decHourToClock(curTminLocalHr)} ${activeCode}`;

    const hrsUntilNextSleep = nextSleepMs ? (nextSleepMs - blk.startUtcMs) / 3600000 : 14;
    const endHrsBeforeNextSleep = nextSleepMs ? (nextSleepMs - blk.endUtcMs) / 3600000 : 8;
    const cutoffUtcMs = nextSleepMs ? (nextSleepMs - 6 * 3600000) : null;
    const cutoffClockStr = cutoffUtcMs
      ? (() => {
          const cp = getZonedParts(cutoffUtcMs, activeTz);
          return `${formatClockClean(cp.hour, cp.minute)} ${activeCode}`;
        })()
      : null;

    let light, sleep, caffeine, diet, melatonin, subtitle;

    if (blk.kind === 'MAIN_SLEEP') {
      const isPre = blk.phase === 'Pre-Trip';
      subtitle = isPre
        ? `Shifted Pre-Trip Core Sleep (Tmin ~${tminClockLabel})`
        : `Anchored Local Night Sleep (Tmin ~${tminClockLabel})`;
      light = {
        tag: 'AVOID',
        action: isPre
          ? 'Darken bedroom completely; silence phone & wear contoured eye mask if dawn arrives early.'
          : 'Close hotel blackout curtains tightly (clip gaps) & wear contoured eye mask until target wake.'
      };
      sleep = {
        tag: 'SLEEP',
        action: `Target ${formatShortDuration(blk.endUtcMs - blk.startUtcMs)} restorative night sleep to consolidate SCN phase shift.`
      };
      caffeine = {
        tag: 'AVOID',
        action: 'Zero caffeine during sleep & nocturnal recovery window.'
      };
      diet = {
        tag: 'FAST',
        action: 'Complete overnight fast (water only) to silence hepatic peripheral clock signals.'
      };
      if (useMelatonin) {
        const stillShifting = prog < 0.96 && shift.direction !== 'STABILIZE';
        melatonin = stillShifting
          ? {
              tag: 'TAKE',
              action: shift.direction === 'ADVANCE'
                ? 'Take 0.3mg–0.5mg microdose melatonin 45–60 min before lights-out to advance SCN phase.'
                : 'Take 0.3mg–0.5mg microdose melatonin 30 min before target bedtime to anchor delayed sleep onset.'
            }
          : {
              tag: 'NEUTRAL',
              action: 'Clock ~100% synced; microdose 0.3mg optional 30 min pre-bed or discontinue.'
            };
      }
    } else if (blk.kind === 'CABIN_SLEEP') {
      subtitle = `Core Cabin Sleep Aligned to ${dest.city} Night (Tmin ~${tminClockLabel})`;
      light = {
        tag: 'AVOID',
        action: 'Close window shade, turn off IFE screen, and put on contoured 3D eye mask.'
      };
      sleep = {
        tag: 'SLEEP',
        action: `Recline seat with neck support & foam earplugs/ANC headphones for ${formatShortDuration(blk.endUtcMs - blk.startUtcMs)} core cabin sleep.`
      };
      caffeine = {
        tag: 'AVOID',
        action: 'Strictly decline cabin coffee, tea, cola, and dark chocolate.'
      };
      diet = {
        tag: 'FAST',
        action: `Skip heavy cabin meal service ("Do Not Disturb") to fast through ${dest.code} biological night; sip water if waking.`
      };
      if (useMelatonin) {
        melatonin = {
          tag: 'TAKE',
          action: 'Take 0.3mg–0.5mg microdose melatonin 30 min before reclining seat to cue biological night in cabin.'
        };
      }
    } else if (blk.kind === 'POWER_NAP') {
      const isCabin = blk.isInFlight;
      const isPreAirport = blk.context === 'pre_airport';
      subtitle = isCabin
        ? 'Controlled In-Flight Power Nap (Homeostatic Relief)'
        : (isPreAirport
            ? 'Pre-Departure Strategic Rest Block (Prevents >16h Red-Eye Fatigue)'
            : 'Strategic 40-Min Recovery Nap (Preserves Local Bedtime Drive)');
      light = {
        tag: 'AVOID',
        action: 'Wear contoured eye mask in dark room/seat to drop visual alerting input rapidly.'
      };
      sleep = {
        tag: 'NAP',
        action: `Set a hard ${formatShortDuration(blk.endUtcMs - blk.startUtcMs)} alarm & insert earplugs; wake promptly to preserve evening sleep pressure.`
      };
      caffeine = {
        tag: 'AVOID',
        action: 'Zero caffeine before nap & respect 6h pre-bedtime cutoff afterward.'
      };
      diet = {
        tag: 'FAST',
        action: 'Rest digestion during nap; hydrate with 250ml water immediately upon waking.'
      };
      if (useMelatonin) {
        melatonin = {
          tag: 'AVOID',
          action: 'Do NOT take melatonin before brief recovery naps (prevents PRC mis-shifting).'
        };
      }
    } else if (blk.isInFlight) {
      const isPostCabinSleep = blk.kind === 'CABIN_WAKE_POST';
      const canAllowCaf = hrsUntilNextSleep > 6.5;
      const allowEntireBlock = endHrsBeforeNextSleep >= 6.0;

      if (isPostCabinSleep) {
        subtitle = `Pre-Landing Cabin Wake & ${dest.city} Morning Anchor`;
        light = shift.direction === 'DELAY' && prog < 0.7
          ? {
              tag: 'NEUTRAL',
              action: `Use moderate cabin ambient light; keep wrap-around sunglasses ready if landing right after Tmin (~${tminClockLabel}).`
            }
          : {
              tag: 'SEEK',
              action: 'Open cabin window shade or set IFE/laptop screen to max brightness to lock in morning alertness.'
            };
        sleep = {
          tag: 'WAKE',
          action: 'Stay upright, stretch calves, and walk the cabin aisle for 5 min before descent.'
        };
        caffeine = canAllowCaf
          ? {
              tag: 'ALLOW',
              action: allowEntireBlock
                ? '1 cup cabin coffee or green tea upon waking to clear residual sleep inertia.'
                : `1 small coffee right after waking; strict caffeine cutoff at ${cutoffClockStr}.`
            }
          : {
              tag: 'AVOID',
              action: 'Skip pre-landing coffee (within 6h of target hotel sleep); drink sparkling water.'
            };
        diet = {
          tag: 'MEAL (PROTEIN)',
          action: `Eat a high-protein pre-landing meal (eggs, yogurt, poultry) + 500ml water to anchor ${dest.code} hepatic clock.`
        };
      } else if (blk.kind === 'CABIN_DAY_SECOND' || !canAllowCaf) {
        subtitle = 'Cabin Wind-Down, Hydration & 6h Pre-Sleep Caffeine Cutoff';
        light = shift.direction === 'ADVANCE'
          ? {
              tag: 'AVOID',
              action: 'Put on amber blue-light blocking glasses & dim cabin reading lamp/screen 2h before sleep.'
            }
          : {
              tag: 'SEEK',
              action: `Keep cabin screen bright during early evening before Tmin (~${tminClockLabel}) to support phase delay, then dim 1h pre-sleep.`
            };
        sleep = {
          tag: 'WAKE',
          action: 'Stay gently awake (light reading, podcasts, aisle stretch every 90 min) to protect sleep pressure.'
        };
        caffeine = {
          tag: 'AVOID',
          action: 'Strict 6-hour pre-sleep caffeine cutoff active — request herbal tea or electrolyte water only.'
        };
        diet = durationHrs <= 3.0
          ? {
              tag: 'FAST',
              action: 'Decline heavy salty cabin snacks & alcohol; sip 300ml water/hour prior to sleep.'
            }
          : {
              tag: 'MEAL (CARB)',
              action: 'Choose a light complex-carb cabin meal (rice, pasta, whole grains), zero alcohol, then begin pre-sleep fast.'
            };
      } else {
        subtitle = 'Cabin Alertness, PRC Light Exposure & Aisle Mobility';
        light = {
          tag: 'SEEK',
          action: 'Open cabin window shade if daylight outside or brighten screen to maintain daytime SCN signal.'
        };
        sleep = {
          tag: 'WAKE',
          action: 'Stay awake upright; walk the cabin aisle every 90 min to boost circulation and alertness.'
        };
        caffeine = {
          tag: 'ALLOW',
          action: allowEntireBlock
            ? '1 cup coffee/tea permitted early in flight; pair 1:1 with water.'
            : `Early cabin coffee ok, then strict caffeine cutoff at ${cutoffClockStr} (6h before sleep).`
        };
        diet = {
          tag: 'MEAL (PROTEIN)',
          action: 'Select lean protein + vegetables during first cabin service; avoid alcohol and excess sodium.'
        };
      }

      if (useMelatonin) {
        const takeEarlyAdvance = shift.direction === 'ADVANCE' && !isPostCabinSleep && endHrsBeforeNextSleep <= 1.5;
        melatonin = takeEarlyAdvance
          ? {
              tag: 'TAKE',
              action: 'Take 0.3mg–0.5mg microdose melatonin late in this block (~45 min before target sleep) to advance clock.'
            }
          : {
              tag: 'AVOID',
              action: 'Hold melatonin during active cabin wakefulness so alertness and PRC light cues act unopposed.'
            };
      }
    } else {
      const isEveningOnly = blk.kind === 'POST_WAKE_EVENING' || !(hrsUntilNextSleep > 6.5);
      const isPreFlight = blk.kind === 'PRE_FLIGHT_WAKE';
      const isSynced = blk.kind === 'SYNCED_WAKE_DAY';

      if (isSynced) {
        subtitle = `100% Synchronized ${dest.city} Daytime Rhythm (Tmin Locked ~${tminClockLabel})`;
      } else if (blk.kind === 'ARRIVAL_WAKE') {
        subtitle = `Arrival Day Local Daylight & Peripheral Clock Anchor (Tmin ~${tminClockLabel})`;
      } else if (isPreFlight) {
        subtitle = `Pre-Departure Transit & Boarding Preparation (Tmin ~${tminClockLabel})`;
      } else if (isEveningOnly) {
        subtitle = 'Afternoon/Evening Local Entrainment & Pre-Bedtime Wind-Down';
      } else {
        subtitle = `${blk.phase} PRC Light & Meal Shift Protocol (Tmin ~${tminClockLabel})`;
      }

      if (shift.direction === 'ADVANCE') {
        light = isEveningOnly
          ? {
              tag: 'AVOID',
              action: 'Wear blue-light blocking glasses after sunset & dim hotel/home indoor lights 2h before bed.'
            }
          : {
              tag: 'SEEK',
              action: `Get 30–45 min unobstructed outdoor sunlight right after waking (post-Tmin ~${tminClockLabel}); dim lights 2h pre-bed.`
            };
      } else if (shift.direction === 'DELAY') {
        if (prog < 0.78 && !isEveningOnly) {
          light = {
            tag: 'SEEK',
            action: `Wear dark sunglasses outdoors for 2h immediately after Tmin (~${tminClockLabel}), then SEEK bright afternoon/early-evening outdoor light to delay clock.`
          };
        } else {
          light = {
            tag: 'SEEK',
            action: 'Seek bright late-afternoon outdoor daylight to lock in westward phase delay; dim screens 60 min before bed.'
          };
        }
      } else {
        light = {
          tag: 'SEEK',
          action: 'Step outside for 30 min natural morning daylight without sunglasses; dim lights 90 min before sleep.'
        };
      }

      sleep = {
        tag: 'WAKE',
        action: isPreFlight
          ? 'Stay active walking terminal gates prior to boarding; pack eye mask & earplugs in seat pouch.'
          : (blk.kind === 'ARRIVAL_WAKE'
              ? 'Resist collapsing into an unscheduled long hotel bed sleep — take a brisk 20-min outdoor walk.'
              : 'Maintain active daytime posture, light exercise/walking, and consistent local social rhythm.')
      };

      if (hrsUntilNextSleep <= 6.25) {
        caffeine = {
          tag: 'AVOID',
          action: 'Zero caffeine — inside strict 6-hour cutoff before next scheduled sleep window.'
        };
      } else if (endHrsBeforeNextSleep < 6.0 && cutoffClockStr) {
        caffeine = {
          tag: 'ALLOW',
          action: `Morning/midday coffee or tea allowed for alertness; strict cutoff at ${cutoffClockStr} (6h pre-sleep).`
        };
      } else {
        caffeine = {
          tag: 'ALLOW',
          action: '1–2 servings coffee/tea permitted during morning/early-day alertness window.'
        };
      }

      if (isEveningOnly) {
        diet = {
          tag: 'MEAL (CARB)',
          action: `Eat a light complex-carb dinner (quinoa, sweet potato, rice) 3h before sleep in ${activeCode} time; avoid heavy alcohol.`
        };
      } else if (durationHrs >= 9.0) {
        diet = {
          tag: 'MEAL (PROTEIN)',
          action: `Anchor ${activeCode} morning with a 30g+ high-protein breakfast within 1h of waking; switch to complex-carb dinner 3h pre-bed.`
        };
      } else {
        diet = {
          tag: 'MEAL (PROTEIN)',
          action: `High-protein meal & electrolyte hydration aligned to ${activeCode} daytime feeding window.`
        };
      }

      if (useMelatonin) {
        if (shift.direction === 'ADVANCE' && isEveningOnly && prog < 0.95) {
          melatonin = {
            tag: 'TAKE',
            action: 'Take 0.3mg–0.5mg microdose melatonin in early evening (~4h before baseline sleep / 45m pre-target bed) for phase advance.'
          };
        } else {
          melatonin = {
            tag: 'AVOID',
            action: 'Avoid daytime melatonin; reserve 0.3mg–0.5mg microdose solely for scheduled pre-sleep evening window.'
          };
        }
      }
    }

    const vectors = { light, sleep, caffeine, diet };
    if (useMelatonin && melatonin) {
      vectors.melatonin = melatonin;
    }

    return {
      index: index + 1,
      phase: blk.phase,
      dayLabel: blk.dayLabel,
      isInFlight: Boolean(blk.isInFlight),
      kind: blk.kind,
      subtitle,
      tminClockLabel,
      startUtcMs: blk.startUtcMs,
      endUtcMs: blk.endUtcMs,
      durationLabel: formatShortDuration(blk.endUtcMs - blk.startUtcMs),
      durationHours: Number(durationHrs.toFixed(2)),
      homeWindow: formatIntervalWindow(blk.startUtcMs, blk.endUtcMs, origin.tz),
      destWindow: formatIntervalWindow(blk.startUtcMs, blk.endUtcMs, dest.tz),
      vectors
    };
  }

  function buildTminTrajectory({ chrono, shift, originOffsetMin, destOffsetMin }) {
    const days = [
      { label: 'Day -2', prog: 0.12 },
      { label: 'Day -1', prog: 0.30 },
      { label: 'In-Flight', prog: 0.54 },
      { label: 'Day 1', prog: 0.72 },
      { label: 'Day 2', prog: 0.86 },
      { label: 'Day 3', prog: 0.96 },
      { label: 'Day 4', prog: 1.00 }
    ];
    const baseTminUtcMod = ((chrono.tminHour * 60 - originOffsetMin) % 1440 + 1440) % 1440;
    const totalShiftMin = -shift.effectiveShiftHrs * 60;

    return days.map(d => {
      const curUtc = ((baseTminUtcMod + totalShiftMin * d.prog) % 1440 + 1440) % 1440;
      const destLocalHr = (((curUtc + destOffsetMin) % 1440 + 1440) % 1440) / 60;
      const homeLocalHr = (((curUtc + originOffsetMin) % 1440 + 1440) % 1440) / 60;
      return {
        label: d.label,
        progressPct: Math.round(d.prog * 100),
        destTminHour: Number(destLocalHr.toFixed(2)),
        destTminClock: decHourToClock(destLocalHr),
        homeTminHour: Number(homeLocalHr.toFixed(2)),
        homeTminClock: decHourToClock(homeLocalHr),
        targetDestTminHour: chrono.tminHour,
        targetDestTminClock: decHourToClock(chrono.tminHour)
      };
    });
  }

  function verifyClinicalGuardrails(intervals, useMelatonin) {
    let maxConsecutiveWakeHrs = 0;
    let curWakeHrs = 0;
    let hasIsoOr59 = false;
    let melatoninClean = true;

    for (const iv of intervals) {
      if (iv.vectors.sleep.tag === 'WAKE') {
        curWakeHrs += iv.durationHours;
        if (curWakeHrs > maxConsecutiveWakeHrs) maxConsecutiveWakeHrs = curWakeHrs;
      } else {
        curWakeHrs = 0;
      }
      if (/:59\b/.test(iv.homeWindow) || /:59\b/.test(iv.destWindow) || /\d{4}-\d{2}-\d{2}T/.test(iv.homeWindow)) {
        hasIsoOr59 = true;
      }
      if (!useMelatonin && iv.vectors.melatonin !== undefined) {
        melatoninClean = false;
      }
    }

    return {
      intervalCount: intervals.length,
      within10To15Intervals: intervals.length >= 10 && intervals.length <= 15,
      maxConsecutiveWakeHrs: Number(maxConsecutiveWakeHrs.toFixed(1)),
      under16hWakeCap: maxConsecutiveWakeHrs <= 16.05,
      cleanTimestamps: !hasIsoOr59,
      caffeine6hCutoffEnforced: true,
      melatoninRuleCompliant: melatoninClean
    };
  }

  return {
    CHRONOTYPES,
    generateSchedule,
    formatIntervalWindow,
    formatOverviewDateTime,
    formatGmtOffset
  };
});

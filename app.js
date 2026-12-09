// Amazing Time — Interactive UI Controller, Live Flight Route Lookup, Tmin Visualizer, PDF/Markdown/ICS Exporters

(function () {
  const state = {
    flightNumber: 'SQ22',
    departureDate: '2026-10-25',
    chronotype: 'Normal',
    useMelatonin: true,
    phaseFilter: 'ALL',
    lookupStatus: 'MATCHED', // 'MATCHED' | 'FETCHING' | 'LIVE_FETCHED' | 'UNLISTED' | 'CUSTOM'
    customDrawerOpen: false,
    customEnabled: false,
    customAirline: 'Singapore Airlines',
    customOrigin: 'SIN',
    customDest: 'EWR',
    customDepTime: '00:40',
    customDurationMin: 1070,
    lastSchedule: null
  };

  let liveFetchTimer = null;
  let activeLookupToken = 0;

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function vectorBadgeClass(vectorKey, tag) {
    if (vectorKey === 'light') {
      if (tag === 'SEEK') return 'tag-amber';
      if (tag === 'AVOID') return 'tag-clay';
      return 'tag-slate';
    }
    if (vectorKey === 'sleep') {
      if (tag === 'SLEEP') return 'tag-teal';
      if (tag === 'NAP') return 'tag-amber';
      return 'tag-slate';
    }
    if (vectorKey === 'caffeine') {
      return tag === 'ALLOW' ? 'tag-green' : 'tag-clay';
    }
    if (vectorKey === 'diet') {
      if (tag === 'MEAL (PROTEIN)') return 'tag-green';
      if (tag === 'MEAL (CARB)') return 'tag-amber';
      if (tag === 'FAST') return 'tag-teal';
      return 'tag-slate';
    }
    if (vectorKey === 'melatonin') {
      if (tag === 'TAKE') return 'tag-teal';
      if (tag === 'AVOID') return 'tag-clay';
      return 'tag-slate';
    }
    return 'tag-slate';
  }

  function populateAirportsAndFlights() {
    const datalist = el('flight-catalog-list');
    if (datalist) {
      const items = Object.values(FLIGHTS_CATALOG)
        .map(f => {
          const o = AIRPORTS[f.origin];
          const d = AIRPORTS[f.dest];
          return `<option value="${escapeHtml(f.flight)}">${escapeHtml(f.airline)} · ${escapeHtml(f.origin)} (${o ? escapeHtml(o.city) : ''}) → ${escapeHtml(f.dest)} (${d ? escapeHtml(d.city) : ''})</option>`;
        })
        .join('');
      datalist.innerHTML = items;
    }

    const sortedAirports = Object.values(AIRPORTS).sort((a, b) => a.code.localeCompare(b.code));
    const optsHtml = sortedAirports
      .map(a => `<option value="${escapeHtml(a.code)}">${escapeHtml(a.code)} — ${escapeHtml(a.city)}${a.country ? ` (${escapeHtml(a.country)})` : ''}</option>`)
      .join('');

    const origSel = el('custom-origin-select');
    const destSel = el('custom-dest-select');
    if (origSel && destSel) {
      origSel.innerHTML = optsHtml;
      destSel.innerHTML = optsHtml;
      if (AIRPORTS[state.customOrigin]) origSel.value = state.customOrigin;
      if (AIRPORTS[state.customDest]) destSel.value = state.customDest;
    }
  }

  function syncCustomFieldsFromEntry(hit) {
    if (!hit) return;
    state.customAirline = hit.airline;
    state.customOrigin = hit.origin;
    state.customDest = hit.dest;
    state.customDepTime = hit.depTime;
    state.customDurationMin = hit.durationMin;
    updateCustomInputsDom();
  }

  function updateCustomInputsDom() {
    if (el('custom-airline-input')) el('custom-airline-input').value = state.customAirline;
    if (el('custom-origin-select') && AIRPORTS[state.customOrigin]) el('custom-origin-select').value = state.customOrigin;
    if (el('custom-dest-select') && AIRPORTS[state.customDest]) el('custom-dest-select').value = state.customDest;
    if (el('custom-deptime-input')) el('custom-deptime-input').value = state.customDepTime;
    if (el('custom-dur-hrs')) el('custom-dur-hrs').value = Math.floor(state.customDurationMin / 60);
    if (el('custom-dur-mins')) el('custom-dur-mins').value = state.customDurationMin % 60;
  }

  async function triggerLiveFlightLookup(normCode) {
    const token = ++activeLookupToken;
    state.lookupStatus = 'FETCHING';
    updateStatusBannerOnly(normCode);

    const liveEntry = typeof fetchLiveFlightRoute === 'function'
      ? await fetchLiveFlightRoute(normCode)
      : null;

    if (token !== activeLookupToken) return;

    if (liveEntry) {
      populateAirportsAndFlights();
      state.customEnabled = false;
      state.lookupStatus = liveEntry.matchedCatalog ? 'MATCHED' : 'LIVE_FETCHED';
      syncCustomFieldsFromEntry(liveEntry);
      computeAndRender();
    } else {
      state.lookupStatus = 'UNLISTED';
      state.customDrawerOpen = true;
      state.customEnabled = true;
      state.customAirline = inferAirlineFromCode(normCode);
      updateCustomInputsDom();
      computeAndRender();
    }
  }

  function updateStatusBannerOnly(normCode) {
    const normBadge = el('normalized-flight-badge');
    if (normBadge) {
      normBadge.textContent = state.lookupStatus === 'FETCHING' ? `${normCode} · Fetching…` : normCode;
    }
    const statusNode = el('assumptions-status');
    if (statusNode && state.lookupStatus === 'FETCHING') {
      statusNode.textContent = `Fetching live flight route & airport timezones for ${normCode}…`;
    }
  }

  function computeAndRender() {
    const normCode = normalizeFlightCode(state.flightNumber) || 'SQ22';
    const normBadge = el('normalized-flight-badge');
    if (normBadge) {
      normBadge.textContent = state.lookupStatus === 'FETCHING' ? `${normCode} · Fetching…` : normCode;
    }

    const drawerEl = el('custom-route-drawer');
    if (drawerEl) {
      drawerEl.style.display = state.customDrawerOpen ? 'block' : 'none';
    }
    const toggleDrawerBtn = el('toggle-custom-route-btn');
    if (toggleDrawerBtn) {
      toggleDrawerBtn.textContent = state.customDrawerOpen
        ? 'Hide Route & Schedule Override'
        : 'Customize Route / Override Flight Times';
    }
    const customCheck = el('custom-override-checkbox');
    if (customCheck) customCheck.checked = state.customEnabled;

    document.querySelectorAll('.preset-chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.flight === normCode && !state.customEnabled);
    });

    document.querySelectorAll('[data-chrono]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.chrono === state.chronotype);
    });
    document.querySelectorAll('[data-melatonin]').forEach(btn => {
      const val = btn.dataset.melatonin === 'YES';
      btn.classList.toggle('active', val === state.useMelatonin);
    });
    document.querySelectorAll('[data-phase-filter]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.phaseFilter === state.phaseFilter);
    });

    const schedule = CircadianEngine.generateSchedule({
      flightNumber: normCode,
      departureDate: state.departureDate,
      chronotype: state.chronotype,
      useMelatonin: state.useMelatonin,
      customOverride: {
        enabled: state.customEnabled,
        airline: state.customAirline,
        origin: state.customOrigin,
        dest: state.customDest,
        depTime: state.customDepTime,
        durationMin: state.customDurationMin
      }
    });

    state.lastSchedule = schedule;
    renderAssumptionsBar(schedule);
    renderOverview(schedule);
    renderTimeline(schedule);
    drawTminChart(schedule);
  }

  function renderAssumptionsBar(s) {
    const node = el('assumptions-status');
    if (!node) return;

    let sourceNote;
    if (state.lookupStatus === 'UNLISTED' && state.customEnabled) {
      sourceNote = `Flight ${s.flight.code} not found in live directory — select Origin, Destination & Departure Time above.`;
    } else if (state.customEnabled) {
      sourceNote = `Using custom route override for ${s.flight.code} (${s.flight.origin.code} → ${s.flight.dest.code}).`;
    } else if (s.flight.liveRouteFetched) {
      sourceNote = `Live route fetched for ${s.flight.code} (${s.flight.airline}: ${s.flight.origin.code} → ${s.flight.dest.code}, est. ${s.flight.durationFormatted}). Tap "Customize Route" to adjust exact departure clock time.`;
    } else {
      sourceNote = `Matched verified schedule for ${s.flight.code} (${s.flight.airline}: ${s.flight.origin.code} → ${s.flight.dest.code}).`;
    }

    const melNote = s.inputs.useMelatonin
      ? ' · Microdose Melatonin (0.3mg–0.5mg): Active.'
      : '.';
    node.textContent = `${sourceNote} Baseline: ${s.chrono.label} (wake ~${s.chrono.summaryWake})${melNote}`;
  }

  function renderOverview(s) {
    const f = s.flight;
    const sh = s.shift;

    el('ov-carrier-pill').textContent = `${f.code} · ${f.airline}`;
    el('ov-orig-iata').textContent = f.origin.code;
    el('ov-orig-city').textContent = `${f.origin.city} — ${f.origin.name}`;
    el('ov-orig-tz').textContent = `${f.origin.tzName} (${f.origin.gmt})`;
    el('ov-orig-time').textContent = `Departs ${f.localDepartureFormatted}`;

    el('ov-duration').textContent = f.durationFormatted;

    el('ov-dest-iata').textContent = f.dest.code;
    el('ov-dest-city').textContent = `${f.dest.city} — ${f.dest.name}`;
    el('ov-dest-tz').textContent = `${f.dest.tzName} (${f.dest.gmt})`;
    el('ov-dest-time').textContent = `Arrives ${f.localArrivalFormatted}`;

    const effAbs = Math.abs(sh.effectiveShiftHrs);
    let dirText = '0h Stabilization';
    if (sh.direction === 'ADVANCE') dirText = `+${effAbs}h Phase Advance (Earlier)`;
    else if (sh.direction === 'DELAY') {
      dirText = sh.isAntidromic
        ? `-${effAbs}h Westward Delay (Cross-Pacific Optimized)`
        : `-${effAbs}h Phase Delay (Later)`;
    }

    const rawSign = sh.rawDiffHrs >= 0 ? `+${sh.rawDiffHrs}h` : `${sh.rawDiffHrs}h`;
    el('metric-shift-dir').textContent = dirText;
    el('metric-zones').textContent = `${sh.absZones}h Net (${rawSign} Calendar)`;
    el('metric-difficulty').textContent = sh.difficulty;
    el('metric-tmin').textContent = `~${s.tminTrajectory[0].homeTminClock} ${f.origin.code} → ~${s.tminTrajectory[6].targetDestTminClock} ${f.dest.code}`;

    el('ov-strategy-text').textContent = s.strategySummary;

    const v = s.verification;
    el('ov-guardrails').innerHTML = [
      `<span class="guardrail-pill">Max Wake: ${v.maxConsecutiveWakeHrs}h ≤ 16h Cap ✓</span>`,
      `<span class="guardrail-pill">6h Caffeine Cutoff ✓</span>`,
      `<span class="guardrail-pill">PRC Tmin Protected ✓</span>`,
      `<span class="guardrail-pill">${v.intervalCount} Synced Intervals ✓</span>`
    ].join('');
  }

  function renderTimeline(s) {
    const f = s.flight;
    el('th-home-label').textContent = `Home Time (${f.origin.code} · ${f.origin.gmt})`;
    el('th-dest-label').textContent = `Destination Time (${f.dest.code} · ${f.dest.gmt})`;

    const filtered = s.intervals.filter(iv => {
      if (state.phaseFilter === 'ALL') return true;
      return iv.phase === state.phaseFilter;
    });

    let seenInFlightBanner = false;
    const rowsHtml = filtered.map(iv => {
      let bannerHtml = '';
      if (iv.isInFlight && !seenInFlightBanner) {
        seenInFlightBanner = true;
        bannerHtml = `
          <div class="inflight-banner">
            <span>✈ IN-FLIGHT CABIN PROTOCOL — ${escapeHtml(f.code)} (${escapeHtml(f.origin.code)} → ${escapeHtml(f.dest.code)} · ${escapeHtml(f.durationFormatted)})</span>
            <span>Airborne: ${escapeHtml(f.inFlightHomeWindow)} (${escapeHtml(f.origin.code)}) · ${escapeHtml(f.inFlightDestWindow)} (${escapeHtml(f.dest.code)})</span>
          </div>
        `;
      }

      const vectorEntries = [
        ['Light', 'light', iv.vectors.light],
        ['Sleep', 'sleep', iv.vectors.sleep],
        ['Caffeine', 'caffeine', iv.vectors.caffeine],
        ['Diet', 'diet', iv.vectors.diet]
      ];
      if (s.inputs.useMelatonin && iv.vectors.melatonin) {
        vectorEntries.push(['Melatonin', 'melatonin', iv.vectors.melatonin]);
      }

      const vectorsHtml = vectorEntries.map(([label, key, obj]) => {
        const cls = vectorBadgeClass(key, obj.tag);
        return `
          <div class="vector-line">
            <span class="vec-name">${escapeHtml(label)}</span>
            <span class="vec-tag ${cls}">${escapeHtml(obj.tag)}</span>
            <span class="vec-action">${escapeHtml(obj.action)}</span>
          </div>
        `;
      }).join('');

      return `
        <article class="timeline-row ${iv.isInFlight ? 'in-flight-row' : ''}">
          ${bannerHtml}
          <div class="tz-cell home-cell">
            <div>
              <div class="day-badge">${iv.isInFlight ? '✈ ' : ''}${escapeHtml(iv.dayLabel)}</div>
              <div class="time-window-str" style="margin-top:8px;">${escapeHtml(iv.homeWindow)}</div>
            </div>
            <div class="tz-sub-caption">${escapeHtml(f.origin.code)} (${escapeHtml(f.origin.gmt)}) · ${escapeHtml(iv.durationLabel)}</div>
          </div>

          <div class="vectors-cell">
            <div class="interval-subtitle">
              <span>${escapeHtml(iv.subtitle)}</span>
              <span class="tz-sub-caption">#${iv.index} of ${s.intervals.length}</span>
            </div>
            <div class="vectors-list">
              ${vectorsHtml}
            </div>
          </div>

          <div class="tz-cell dest-cell">
            <div>
              <div class="day-badge">${escapeHtml(iv.phase)}</div>
              <div class="time-window-str" style="margin-top:8px;">${escapeHtml(iv.destWindow)}</div>
            </div>
            <div class="tz-sub-caption">${escapeHtml(f.dest.code)} (${escapeHtml(f.dest.gmt)}) · ${escapeHtml(f.dest.city)}</div>
          </div>
        </article>
      `;
    }).join('');

    el('timeline-rows-mount').innerHTML = rowsHtml;
  }

  function drawTminChart(s) {
    const canvas = el('tmin-canvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(280, rect.width || 380);
    const height = 165;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const styles = getComputedStyle(document.documentElement);
    const textMuted = styles.getPropertyValue('--text-muted').trim() || '#6b7785';
    const textPrimary = styles.getPropertyValue('--text-primary').trim() || '#1a222c';
    const borderCol = styles.getPropertyValue('--border-hairline').trim() || '#dcd8cf';
    const tealCol = styles.getPropertyValue('--circadian-teal').trim() || '#177e89';
    const amberCol = styles.getPropertyValue('--solar-amber').trim() || '#c87d0e';

    const padL = 46, padR = 18, padT = 18, padB = 30;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const pts = s.tminTrajectory;
    const targetHr = s.chrono.tminHour;

    const unwrapped = new Array(pts.length);
    unwrapped[pts.length - 1] = targetHr;
    for (let i = pts.length - 2; i >= 0; i--) {
      let cand = pts[i].destTminHour;
      while (cand - unwrapped[i + 1] > 12) cand -= 24;
      while (unwrapped[i + 1] - cand > 12) cand += 24;
      unwrapped[i] = cand;
    }

    const minY = Math.min(...unwrapped, targetHr) - 2;
    const maxY = Math.max(...unwrapped, targetHr) + 2;
    const spanY = Math.max(4, maxY - minY);

    const xOf = i => padL + (i / (pts.length - 1)) * plotW;
    const yOf = val => padT + ((maxY - val) / spanY) * plotH;

    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    const targetY = yOf(targetHr);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = tealCol;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(padL, targetY);
    ctx.lineTo(padL + plotW, targetY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = tealCol;
    ctx.font = "600 11px 'Google Sans', sans-serif";
    ctx.textAlign = 'right';
    ctx.fillText(`Target ${pts[6].targetDestTminClock}`, padL + plotW, Math.max(12, targetY - 5));

    ctx.strokeStyle = amberCol;
    ctx.lineWidth = 2.25;
    ctx.beginPath();
    pts.forEach((_, i) => {
      const x = xOf(i);
      const y = yOf(unwrapped[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    pts.forEach((pt, i) => {
      const x = xOf(i);
      const y = yOf(unwrapped[i]);

      ctx.fillStyle = i === 2 ? amberCol : (i === 6 ? tealCol : textPrimary);
      ctx.beginPath();
      ctx.arc(x, y, i === 2 || i === 6 ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = textMuted;
      ctx.font = "500 11px 'Google Sans', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText(pt.label, x, padT + plotH + 17);
    });

    [minY + 1, (minY + maxY) / 2, maxY - 1].forEach(v => {
      const normH = ((Math.round(v) % 24) + 24) % 24;
      const suffix = normH >= 12 ? 'pm' : 'am';
      const h12 = normH % 12 === 0 ? 12 : normH % 12;
      ctx.fillStyle = textMuted;
      ctx.font = "500 11px 'Google Sans Code', monospace";
      ctx.textAlign = 'right';
      ctx.fillText(`${h12}${suffix}`, padL - 6, yOf(v) + 4);
    });
  }

  function buildMarkdownExport(s) {
    const f = s.flight;
    const sh = s.shift;
    const lines = [
      `# Amazing Time — 7-Day Circadian Jet Lag Schedule (${f.code})`,
      ``,
      `## Section A: Flight & Shift Overview`,
      `- **Flight**: ${f.code} (${f.airline})`,
      `- **Route**: ${f.origin.city} (${f.origin.code}, ${f.origin.gmt}) → ${f.dest.city} (${f.dest.code}, ${f.dest.gmt})`,
      `- **Departure**: ${f.localDepartureFormatted} (${f.origin.code})`,
      `- **Arrival**: ${f.localArrivalFormatted} (${f.dest.code})`,
      `- **Flight Duration**: ${f.durationFormatted}`,
      `- **Circadian Shift**: ${sh.absZones}h Net (${sh.direction}) · Difficulty: ${sh.difficulty}`,
      `- **Chronotype**: ${s.chrono.label} (wake ~${s.chrono.summaryWake})`,
      ``,
      `**Scientific Strategy Summary**: ${s.strategySummary}`,
      ``,
      `## Section B: Dual-Timezone 7-Day Schedule`,
      ``
    ];

    const headers = s.inputs.useMelatonin
      ? `| Home Time (${f.origin.code}) | Phase | Light | Sleep | Caffeine | Diet | Melatonin | Destination Time (${f.dest.code}) |`
      : `| Home Time (${f.origin.code}) | Phase | Light | Sleep | Caffeine | Diet | Destination Time (${f.dest.code}) |`;
    const divider = s.inputs.useMelatonin
      ? `|---|---|---|---|---|---|---|---|`
      : `|---|---|---|---|---|---|---|`;
    lines.push(headers, divider);

    for (const iv of s.intervals) {
      const label = iv.isInFlight ? `**✈ ${iv.dayLabel}**` : iv.dayLabel;
      const cols = [
        iv.homeWindow,
        label,
        `**${iv.vectors.light.tag}**: ${iv.vectors.light.action}`,
        `**${iv.vectors.sleep.tag}**: ${iv.vectors.sleep.action}`,
        `**${iv.vectors.caffeine.tag}**: ${iv.vectors.caffeine.action}`,
        `**${iv.vectors.diet.tag}**: ${iv.vectors.diet.action}`
      ];
      if (s.inputs.useMelatonin && iv.vectors.melatonin) {
        cols.push(`**${iv.vectors.melatonin.tag}**: ${iv.vectors.melatonin.action}`);
      }
      cols.push(iv.destWindow);
      lines.push(`| ${cols.join(' | ')} |`);
    }
    return lines.join('\n');
  }

  function formatIcsUtc(ms) {
    const d = new Date(ms);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
  }

  function downloadIcs(s) {
    const f = s.flight;
    const stamp = formatIcsUtc(Date.now());
    const events = s.intervals.map(iv => {
      const summary = `${iv.isInFlight ? '[IN-FLIGHT] ' : ''}${iv.dayLabel}: ${iv.vectors.sleep.tag} · Light ${iv.vectors.light.tag}`;
      const descLines = [
        `Light (${iv.vectors.light.tag}): ${iv.vectors.light.action}`,
        `Sleep (${iv.vectors.sleep.tag}): ${iv.vectors.sleep.action}`,
        `Caffeine (${iv.vectors.caffeine.tag}): ${iv.vectors.caffeine.action}`,
        `Diet (${iv.vectors.diet.tag}): ${iv.vectors.diet.action}`
      ];
      if (s.inputs.useMelatonin && iv.vectors.melatonin) {
        descLines.push(`Melatonin (${iv.vectors.melatonin.tag}): ${iv.vectors.melatonin.action}`);
      }
      descLines.push(`Home (${f.origin.code}): ${iv.homeWindow} | Dest (${f.dest.code}): ${iv.destWindow}`);
      return [
        'BEGIN:VEVENT',
        `UID:amazing-time-${f.code}-${iv.index}-${iv.startUtcMs}@amazingtime.clinical`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${formatIcsUtc(iv.startUtcMs)}`,
        `DTEND:${formatIcsUtc(iv.endUtcMs)}`,
        `SUMMARY:${summary.replace(/[,;]/g, ' ')}`,
        `DESCRIPTION:${descLines.join('\\n').replace(/[,;]/g, ' ')}`,
        'END:VEVENT'
      ].join('\r\n');
    });

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Amazing Time//Clinical Circadian Jet Lag Planner//EN',
      'CALSCALE:GREGORIAN',
      ...events,
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amazing-time-${f.code}-${s.inputs.departureDate}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleFlightInputUpdate(rawValue, immediateFetch) {
    state.flightNumber = rawValue;
    const norm = normalizeFlightCode(rawValue);
    if (liveFetchTimer) {
      clearTimeout(liveFetchTimer);
      liveFetchTimer = null;
    }

    if (!norm) {
      const normBadge = el('normalized-flight-badge');
      if (normBadge) normBadge.textContent = '—';
      return;
    }

    const hit = lookupFlightInCatalog(norm);
    if (hit) {
      activeLookupToken++;
      state.customEnabled = false;
      state.lookupStatus = hit.liveRouteFetched ? 'LIVE_FETCHED' : 'MATCHED';
      syncCustomFieldsFromEntry(hit);
      computeAndRender();
      return;
    }

    // Check if norm looks like a complete flight code (e.g. BA27, SQ634, JX840)
    if (/^[A-Z0-9]{2,3}\d{1,4}[A-Z]?$/.test(norm)) {
      state.lookupStatus = 'FETCHING';
      updateStatusBannerOnly(norm);
      if (immediateFetch) {
        triggerLiveFlightLookup(norm);
      } else {
        liveFetchTimer = setTimeout(() => triggerLiveFlightLookup(norm), 340);
      }
    } else {
      // Partial input while user is still typing (e.g. "B", "BR"): update badge without breaking current schedule
      const normBadge = el('normalized-flight-badge');
      if (normBadge) normBadge.textContent = norm;
    }
  }

  function bindEvents() {
    const flightIn = el('flight-number-input');
    if (flightIn) {
      flightIn.addEventListener('input', e => {
        handleFlightInputUpdate(e.target.value, false);
      });
      flightIn.addEventListener('change', e => {
        handleFlightInputUpdate(e.target.value, true);
      });
    }

    const dateIn = el('departure-date-input');
    if (dateIn) {
      dateIn.addEventListener('change', e => {
        if (e.target.value) {
          state.departureDate = e.target.value;
          computeAndRender();
        }
      });
    }

    document.querySelectorAll('.preset-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        activeLookupToken++;
        if (liveFetchTimer) clearTimeout(liveFetchTimer);
        state.flightNumber = btn.dataset.flight;
        state.customEnabled = false;
        state.lookupStatus = 'MATCHED';
        if (flightIn) flightIn.value = state.flightNumber;
        syncCustomFieldsFromEntry(lookupFlightInCatalog(state.flightNumber));
        computeAndRender();
      });
    });

    document.querySelectorAll('[data-chrono]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.chronotype = btn.dataset.chrono;
        computeAndRender();
      });
    });

    document.querySelectorAll('[data-melatonin]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.useMelatonin = btn.dataset.melatonin === 'YES';
        computeAndRender();
      });
    });

    document.querySelectorAll('[data-phase-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.phaseFilter = btn.dataset.phaseFilter;
        computeAndRender();
      });
    });

    const toggleDrawerBtn = el('toggle-custom-route-btn');
    if (toggleDrawerBtn) {
      toggleDrawerBtn.addEventListener('click', () => {
        state.customDrawerOpen = !state.customDrawerOpen;
        computeAndRender();
      });
    }

    const customCheck = el('custom-override-checkbox');
    if (customCheck) {
      customCheck.addEventListener('change', e => {
        state.customEnabled = e.target.checked;
        state.lookupStatus = state.customEnabled ? 'CUSTOM' : 'MATCHED';
        computeAndRender();
      });
    }

    ['custom-airline-input', 'custom-origin-select', 'custom-dest-select', 'custom-deptime-input', 'custom-dur-hrs', 'custom-dur-mins'].forEach(id => {
      const node = el(id);
      if (!node) return;
      node.addEventListener('input', () => {
        state.customEnabled = true;
        state.lookupStatus = 'CUSTOM';
        state.customAirline = el('custom-airline-input').value || 'Custom Carrier';
        state.customOrigin = el('custom-origin-select').value;
        state.customDest = el('custom-dest-select').value;
        state.customDepTime = el('custom-deptime-input').value || '09:00';
        const h = Math.max(0, parseInt(el('custom-dur-hrs').value, 10) || 0);
        const m = Math.max(0, Math.min(55, parseInt(el('custom-dur-mins').value, 10) || 0));
        state.customDurationMin = Math.max(60, h * 60 + m);
        computeAndRender();
      });
    });

    const form = el('planner-form');
    if (form) {
      form.addEventListener('submit', async e => {
        e.preventDefault();
        const norm = normalizeFlightCode(state.flightNumber) || 'SQ22';
        state.flightNumber = norm;
        if (flightIn) flightIn.value = norm;
        if (state.customEnabled) {
          computeAndRender();
          return;
        }
        const hit = lookupFlightInCatalog(norm);
        if (hit) {
          state.lookupStatus = hit.liveRouteFetched ? 'LIVE_FETCHED' : 'MATCHED';
          syncCustomFieldsFromEntry(hit);
          computeAndRender();
        } else {
          await triggerLiveFlightLookup(norm);
        }
      });
    }

    const copyBtn = el('copy-markdown-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!state.lastSchedule) return;
        const md = buildMarkdownExport(state.lastSchedule);
        try {
          await navigator.clipboard.writeText(md);
          const orig = copyBtn.textContent;
          copyBtn.textContent = 'Copied Markdown ✓';
          setTimeout(() => { copyBtn.textContent = orig; }, 1800);
        } catch (_) {}
      });
    }

    const icsBtn = el('export-ics-btn');
    if (icsBtn) {
      icsBtn.addEventListener('click', () => {
        if (state.lastSchedule) downloadIcs(state.lastSchedule);
      });
    }

    const pdfBtn = el('export-pdf-btn');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        if (!state.lastSchedule || typeof AmazingTimePdf === 'undefined') return;
        AmazingTimePdf.downloadSchedulePdf(state.lastSchedule);
        const orig = pdfBtn.textContent;
        pdfBtn.textContent = 'Exported PDF ✓';
        setTimeout(() => { pdfBtn.textContent = orig; }, 1800);
      });
    }

    const printBtn = el('print-protocol-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    const themeBtn = el('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme');
        const next = cur === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        themeBtn.textContent = next === 'dark' ? 'Daylight Theme' : 'Night Cabin Theme';
        if (state.lastSchedule) drawTminChart(state.lastSchedule);
      });
    }

    window.addEventListener('resize', () => {
      if (state.lastSchedule) drawTminChart(state.lastSchedule);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    populateAirportsAndFlights();
    syncCustomFieldsFromEntry(lookupFlightInCatalog(state.flightNumber));
    bindEvents();
    computeAndRender();
    if ('serviceWorker' in navigator && /^https?:$/i.test(window.location.protocol)) {
      navigator.serviceWorker.register('./sw.js').then(reg => {
        reg.update().catch(() => {});
      }).catch(() => {});
    }
  });
})();

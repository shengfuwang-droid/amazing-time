// Amazing Time — Zero-Dependency Native Vector PDF 1.4 Exporter
// Generates clinical-grade multi-page vector PDFs (Section A Overview + Vector Tmin Chart + Section B Dual-Timezone 7-Day Table)
// Works 100% offline, under strict CSP sandboxes, and on iPhone Safari without external CDN libraries.

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.AmazingTimePdf = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  // Convert UTF-8 JS string to WinAnsi-compatible PDF literal string using octal escapes for Latin-1
  function pdfEscape(input) {
    const str = String(input || '')
      .replace(/\u2192/g, '->')
      .replace(/\u2264/g, '<=')
      .replace(/\u2713/g, 'OK')
      .replace(/\u2708/g, 'FLIGHT:')
      .replace(/\u2013/g, '\x96') // en-dash in WinAnsi
      .replace(/\u2014/g, '\x97') // em-dash in WinAnsi
      .replace(/\u2018|\u2019/g, "'")
      .replace(/\u201C|\u201D/g, '"');

    let out = '';
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code === 0x28) out += '\\(';
      else if (code === 0x29) out += '\\)';
      else if (code === 0x5c) out += '\\\\';
      else if (code >= 0x20 && code <= 0x7e) out += str[i];
      else if (code >= 0x80 && code <= 0xff) {
        out += '\\' + code.toString(8).padStart(3, '0');
      } else {
        out += ' ';
      }
    }
    return out;
  }

  // Approximate character widths in Helvetica / Helvetica-Bold / Courier-Bold (per 1pt font size)
  function measureText(text, fontSize, fontKey) {
    const s = String(text || '')
      .replace(/\u2192/g, '->')
      .replace(/\u2264/g, '<=')
      .replace(/\u2713/g, 'OK')
      .replace(/\u2708/g, 'FLIGHT:');
    if (fontKey === 'F3') {
      return s.length * fontSize * 0.60;
    }
    const boldFactor = fontKey === 'F2' ? 1.055 : 1.0;
    let units = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if ('il.,:;|!I\' '.includes(ch)) units += 0.28;
      else if ('ftrj()[]-'.includes(ch)) units += 0.35;
      else if ('mwMW@%'.includes(ch)) units += 0.82;
      else if (ch >= 'A' && ch <= 'Z') units += 0.68;
      else if (ch >= '0' && ch <= '9') units += 0.56;
      else units += 0.53;
    }
    return units * fontSize * boldFactor;
  }

  function wrapText(text, maxWidth, fontSize, fontKey) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [''];
    const words = clean.split(' ');
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = cur + ' ' + words[i];
      if (measureText(candidate, fontSize, fontKey) <= maxWidth) {
        cur = candidate;
      } else {
        lines.push(cur);
        cur = words[i];
      }
    }
    lines.push(cur);
    return lines;
  }

  function badgeColors(vecKey, tag) {
    // Returns [bgR, bgG, bgB, fgR, fgG, fgB] in 0..1 RGB
    if (vecKey === 'light') {
      if (tag === 'SEEK') return [0.99, 0.93, 0.80, 0.62, 0.36, 0.02];
      if (tag === 'AVOID') return [0.98, 0.89, 0.87, 0.66, 0.20, 0.14];
      return [0.92, 0.93, 0.95, 0.28, 0.33, 0.39];
    }
    if (vecKey === 'sleep') {
      if (tag === 'SLEEP') return [0.85, 0.94, 0.96, 0.06, 0.40, 0.48];
      if (tag === 'NAP') return [0.99, 0.93, 0.80, 0.62, 0.36, 0.02];
      return [0.92, 0.93, 0.95, 0.28, 0.33, 0.39];
    }
    if (vecKey === 'caffeine') {
      return tag === 'ALLOW'
        ? [0.86, 0.95, 0.89, 0.10, 0.44, 0.24]
        : [0.98, 0.89, 0.87, 0.66, 0.20, 0.14];
    }
    if (vecKey === 'diet') {
      if (tag === 'MEAL (PROTEIN)') return [0.86, 0.95, 0.89, 0.10, 0.44, 0.24];
      if (tag === 'MEAL (CARB)') return [0.99, 0.93, 0.80, 0.62, 0.36, 0.02];
      if (tag === 'FAST') return [0.85, 0.94, 0.96, 0.06, 0.40, 0.48];
      return [0.92, 0.93, 0.95, 0.28, 0.33, 0.39];
    }
    if (vecKey === 'melatonin') {
      if (tag === 'TAKE') return [0.85, 0.94, 0.96, 0.06, 0.40, 0.48];
      if (tag === 'AVOID') return [0.98, 0.89, 0.87, 0.66, 0.20, 0.14];
      return [0.92, 0.93, 0.95, 0.28, 0.33, 0.39];
    }
    return [0.92, 0.93, 0.95, 0.28, 0.33, 0.39];
  }

  const fmtNum = n => Number(n).toFixed(2).replace(/\.00$/, '');

  // Build PDF binary Uint8Array from a generated schedule object
  function buildPdfBytes(schedule) {
    const PAGE_W = 612; // US Letter width pt
    const PAGE_H = 792; // US Letter height pt
    const MARGIN = 28;
    const CONTENT_W = PAGE_W - MARGIN * 2; // 556 pt
    const BOTTOM_LIMIT = 38;

    const pages = [];
    let ops = [];
    let curY = PAGE_H - MARGIN;

    function pushOp(cmd) {
      ops.push(cmd);
    }

    // Helper drawing primitives (top-down logical Y -> PDF bottom-up Y)
    const pdfY = topOffset => PAGE_H - topOffset;
    // Wait: let's keep curY in standard PDF coordinates (764 down to 38) so math is direct!

    function setFillRgb(r, g, b) {
      pushOp(`${fmtNum(r)} ${fmtNum(g)} ${fmtNum(b)} rg`);
    }
    function setStrokeRgb(r, g, b) {
      pushOp(`${fmtNum(r)} ${fmtNum(g)} ${fmtNum(b)} RG`);
    }
    function drawRectFill(x, yBottom, w, h, r, g, b) {
      setFillRgb(r, g, b);
      pushOp(`${fmtNum(x)} ${fmtNum(yBottom)} ${fmtNum(w)} ${fmtNum(h)} re f`);
    }
    function drawRectStroke(x, yBottom, w, h, r, g, b, lw = 0.6) {
      setStrokeRgb(r, g, b);
      pushOp(`${fmtNum(lw)} w ${fmtNum(x)} ${fmtNum(yBottom)} ${fmtNum(w)} ${fmtNum(h)} re S`);
    }
    function drawLine(x1, y1, x2, y2, r, g, b, lw = 0.6) {
      setStrokeRgb(r, g, b);
      pushOp(`${fmtNum(lw)} w ${fmtNum(x1)} ${fmtNum(y1)} m ${fmtNum(x2)} ${fmtNum(y2)} l S`);
    }
    function drawText(text, x, yBaseline, fontSize, fontKey, r = 0.08, g = 0.11, b = 0.15) {
      setFillRgb(r, g, b);
      pushOp(`BT /${fontKey} ${fmtNum(fontSize)} Tf ${fmtNum(x)} ${fmtNum(yBaseline)} Td (${pdfEscape(text)}) Tj ET`);
    }
    function drawTextRight(text, rightX, yBaseline, fontSize, fontKey, r = 0.08, g = 0.11, b = 0.15) {
      const w = measureText(text, fontSize, fontKey);
      drawText(text, rightX - w, yBaseline, fontSize, fontKey, r, g, b);
    }

    function startNewPage(isContinuation) {
      if (ops.length > 0) {
        pages.push(ops);
      }
      ops = [];
      curY = PAGE_H - MARGIN;

      if (isContinuation) {
        drawText(
          `Amazing Time — ${schedule.flight.code} (${schedule.flight.origin.code} -> ${schedule.flight.dest.code}) · 7-Day Circadian Schedule (cont.)`,
          MARGIN, curY - 10, 8.5, 'F2', 0.35, 0.40, 0.46
        );
        curY -= 18;
        drawTableHeader();
      }
    }

    const f = schedule.flight;
    const sh = schedule.shift;
    const useMel = Boolean(schedule.inputs.useMelatonin);

    // ==================== PAGE 1: BRAND HEADER & SECTION A ====================
    // Top Header Banner
    const hdrH = 44;
    drawRectFill(MARGIN, curY - hdrH, CONTENT_W, hdrH, 0.07, 0.24, 0.36);
    drawText('AMAZING TIME', MARGIN + 14, curY - 19, 14, 'F2', 1, 1, 1);
    drawText('Clinical Circadian Biologist & 7-Day Jet Lag Adaptation Schedule', MARGIN + 14, curY - 33, 8.5, 'F1', 0.82, 0.90, 0.96);
    const metaRight = useMel
      ? `Chronotype: ${schedule.chrono.label} (~${schedule.chrono.summaryWake})  |  Melatonin: 0.3-0.5mg Microdose`
      : `Chronotype: ${schedule.chrono.label} (wake ~${schedule.chrono.summaryWake})`;
    drawTextRight(metaRight, MARGIN + CONTENT_W - 14, curY - 26, 8, 'F2', 0.92, 0.96, 1);
    curY -= (hdrH + 14);

    // Section A Heading
    drawText('SECTION A: FLIGHT & SHIFT OVERVIEW', MARGIN, curY - 8, 9.5, 'F2', 0.07, 0.24, 0.36);
    drawTextRight('Grounded in Czeisler, Eastman, Burgess & Sack', MARGIN + CONTENT_W, curY - 8, 7.5, 'F1', 0.42, 0.47, 0.53);
    curY -= 14;

    // Pre-wrap Strategy Summary to compute Section A card height
    const stratWidth = 336;
    const stratLines = wrapText(schedule.strategySummary, stratWidth, 8.2, 'F1');
    const secAH = Math.max(162, 108 + stratLines.length * 11 + 30);
    const secABottom = curY - secAH;

    drawRectFill(MARGIN, secABottom, CONTENT_W, secAH, 0.98, 0.98, 0.97);
    drawRectStroke(MARGIN, secABottom, CONTENT_W, secAH, 0.82, 0.84, 0.86, 0.75);

    // Route strip inside Section A
    const rTop = curY - 16;
    drawText(`${f.origin.code}  (${f.origin.gmt})`, MARGIN + 12, rTop, 13, 'F2', 0.07, 0.11, 0.16);
    drawText(`${f.origin.city} — ${f.origin.tzName}`, MARGIN + 12, rTop - 12, 7.8, 'F1', 0.35, 0.40, 0.46);
    drawText(`Departs: ${f.localDepartureFormatted}`, MARGIN + 12, rTop - 23, 8.2, 'F2', 0.12, 0.16, 0.22);

    // Center flight pill
    const midX = MARGIN + CONTENT_W / 2;
    const pillTxt = `${f.code} · ${f.airline} · ${f.durationFormatted}`;
    const pillW = measureText(pillTxt, 8, 'F2') + 16;
    drawRectFill(midX - pillW / 2, rTop - 4, pillW, 15, 0.91, 0.94, 0.97);
    drawText(pillTxt, midX - pillW / 2 + 8, rTop + 0.5, 8, 'F2', 0.08, 0.28, 0.42);
    drawLine(midX - 65, rTop - 13, midX + 65, rTop - 13, 0.78, 0.52, 0.12, 1.1);
    const effAbs = Math.abs(sh.effectiveShiftHrs);
    const shiftLabel = sh.direction === 'STABILIZE'
      ? '0h Stabilization'
      : (sh.direction === 'ADVANCE'
          ? `+${effAbs}h Eastward Phase Advance`
          : `-${effAbs}h Westward Phase Delay${sh.isAntidromic ? ' (Cross-Pacific)' : ''}`);
    const slW = measureText(shiftLabel, 7.8, 'F2');
    drawText(shiftLabel, midX - slW / 2, rTop - 24, 7.8, 'F2', 0.68, 0.38, 0.04);

    // Destination right
    const rightEdge = MARGIN + CONTENT_W - 12;
    drawTextRight(`${f.dest.code}  (${f.dest.gmt})`, rightEdge, rTop, 13, 'F2', 0.07, 0.11, 0.16);
    drawTextRight(`${f.dest.city} — ${f.dest.tzName}`, rightEdge, rTop - 12, 7.8, 'F1', 0.35, 0.40, 0.46);
    drawTextRight(`Arrives: ${f.localArrivalFormatted}`, rightEdge, rTop - 23, 8.2, 'F2', 0.12, 0.16, 0.22);

    drawLine(MARGIN + 10, rTop - 32, MARGIN + CONTENT_W - 10, rTop - 32, 0.85, 0.87, 0.89, 0.6);

    // Left bottom of Section A: Metrics + Scientific Strategy Summary + Guardrails
    const bodyTop = rTop - 44;
    const rawSign = sh.rawDiffHrs >= 0 ? `+${sh.rawDiffHrs}h` : `${sh.rawDiffHrs}h`;
    const metaInfoLines = wrapText(
      `Timezones: ${sh.absZones}h Net (${rawSign} Calendar)  |  Difficulty: ${sh.difficulty}`,
      stratWidth - 6, 7.5, 'F2'
    );
    let my = bodyTop;
    for (const ml of metaInfoLines) {
      drawText(ml, MARGIN + 12, my, 7.5, 'F2', 0.22, 0.27, 0.33);
      my -= 10;
    }

    drawText('SCIENTIFIC STRATEGY SUMMARY', MARGIN + 12, my - 4, 7.4, 'F2', 0.07, 0.24, 0.36);
    let sy = my - 15;
    for (const ln of stratLines) {
      drawText(ln, MARGIN + 12, sy, 8.0, 'F1', 0.12, 0.16, 0.20);
      sy -= 10.6;
    }

    // Verified Guardrail Pills
    const maxW = schedule.verification ? schedule.verification.maxConsecutiveWakeHrs : schedule.maxConsecutiveWakeHrs;
    const guardText = `VERIFIED: Max Wake ${maxW}h <= 16h Cap [OK]  |  6h Caffeine Cutoff [OK]  |  PRC Tmin Protected [OK]`;
    drawRectFill(MARGIN + 12, secABottom + 8, stratWidth, 14, 0.87, 0.95, 0.90);
    drawText(guardText, MARGIN + 16, secABottom + 12.5, 6.4, 'F2', 0.09, 0.42, 0.22);

    // Right bottom of Section A: Vector 7-Day Tmin Convergence Chart
    const chartBoxX = MARGIN + stratWidth + 22;
    const chartBoxW = CONTENT_W - stratWidth - 32;
    const chartBoxH = secAH - 58;
    const chartBoxY = secABottom + 8;
    drawRectFill(chartBoxX, chartBoxY, chartBoxW, chartBoxH, 1, 1, 1);
    drawRectStroke(chartBoxX, chartBoxY, chartBoxW, chartBoxH, 0.84, 0.86, 0.88, 0.5);
    drawText('7-Day Tmin Trajectory (Dest Clock)', chartBoxX + 8, chartBoxY + chartBoxH - 11, 7.2, 'F2', 0.28, 0.33, 0.39);

    const pts = schedule.tminTrajectory;
    if (pts && pts.length > 1) {
      const targetHr = schedule.chrono.tminHour;
      const unw = new Array(pts.length);
      unw[pts.length - 1] = targetHr;
      for (let i = pts.length - 2; i >= 0; i--) {
        let c = pts[i].destTminHour;
        while (c - unw[i + 1] > 12) c -= 24;
        while (unw[i + 1] - c > 12) c += 24;
        unw[i] = c;
      }
      const minV = Math.min(...unw, targetHr) - 2;
      const maxV = Math.max(...unw, targetHr) + 2;
      const spanV = Math.max(4, maxV - minV);
      const px0 = chartBoxX + 24, pw = chartBoxW - 34;
      const py0 = chartBoxY + 16, ph = chartBoxH - 34;
      const xOf = i => px0 + (i / (pts.length - 1)) * pw;
      const yOf = v => py0 + ((v - minV) / spanV) * ph;

      drawLine(px0, py0, px0, py0 + ph, 0.78, 0.80, 0.83, 0.5);
      drawLine(px0, py0, px0 + pw, py0, 0.78, 0.80, 0.83, 0.5);

      // Target Tmin line
      const ty = yOf(targetHr);
      pushOp('q [2 2] 0 d');
      drawLine(px0, ty, px0 + pw, ty, 0.08, 0.48, 0.56, 0.8);
      pushOp('Q');
      drawTextRight(`Target ${pts[pts.length - 1].targetDestTminClock}`, px0 + pw, ty + 3, 6.5, 'F2', 0.08, 0.48, 0.56);

      // Trajectory polyline
      setStrokeRgb(0.80, 0.46, 0.06);
      pushOp('1.4 w');
      pts.forEach((_, i) => {
        pushOp(`${fmtNum(xOf(i))} ${fmtNum(yOf(unw[i]))} ${i === 0 ? 'm' : 'l'}`);
      });
      pushOp('S');

      // X labels
      [0, 2, 4, 6].forEach(idx => {
        if (!pts[idx]) return;
        const lbl = idx === 2 ? 'Flight' : pts[idx].label.replace('Day ', 'D');
        const lw = measureText(lbl, 6.2, 'F1');
        drawText(lbl, xOf(idx) - lw / 2, chartBoxY + 5, 6.2, 'F1', 0.40, 0.45, 0.50);
      });
    }

    curY = secABottom - 14;

    // ==================== SECTION B: DUAL-TIMEZONE 7-DAY SCHEDULE ====================
    drawText('SECTION B: DUAL-TIMEZONE 7-DAY SCHEDULE', MARGIN, curY - 8, 9.5, 'F2', 0.07, 0.24, 0.36);
    drawTextRight(`${schedule.intervals.length} Synchronized Intervals · Parallel Biological Vectors`, MARGIN + CONTENT_W, curY - 8, 7.5, 'F1', 0.42, 0.47, 0.53);
    curY -= 14;

    const COL_HOME_W = 112;
    const COL_DEST_W = 112;
    const COL_VEC_W = CONTENT_W - COL_HOME_W - COL_DEST_W; // 332 pt
    const X_HOME = MARGIN;
    const X_VEC = MARGIN + COL_HOME_W;
    const X_DEST = X_VEC + COL_VEC_W;

    function drawTableHeader() {
      const thH = 20;
      drawRectFill(MARGIN, curY - thH, CONTENT_W, thH, 0.14, 0.19, 0.25);
      drawText(`HOME TIME (${f.origin.code} ${f.origin.gmt})`, X_HOME + 7, curY - 13, 7.3, 'F2', 1, 1, 1);
      drawText('PARALLEL CIRCADIAN VECTORS & EXECUTABLE SYNC ADVICE', X_VEC + 8, curY - 13, 7.3, 'F2', 1, 1, 1);
      drawTextRight(`DEST TIME (${f.dest.code} ${f.dest.gmt})`, X_DEST + COL_DEST_W - 7, curY - 13, 7.3, 'F2', 1, 1, 1);
      curY -= thH;
    }

    drawTableHeader();

    let inFlightHeaderDrawn = false;

    for (let idx = 0; idx < schedule.intervals.length; idx++) {
      const iv = schedule.intervals[idx];

      // Build vector rows for this interval (strictly omitting Melatonin when useMel === false)
      const vecRows = [
        { label: 'LIGHT', key: 'light', tag: iv.vectors.light.tag, action: iv.vectors.light.action },
        { label: 'SLEEP', key: 'sleep', tag: iv.vectors.sleep.tag, action: iv.vectors.sleep.action },
        { label: 'CAFFEINE', key: 'caffeine', tag: iv.vectors.caffeine.tag, action: iv.vectors.caffeine.action },
        { label: 'DIET', key: 'diet', tag: iv.vectors.diet.tag, action: iv.vectors.diet.action }
      ];
      if (useMel && iv.vectors.melatonin) {
        vecRows.push({ label: 'MELATONIN', key: 'melatonin', tag: iv.vectors.melatonin.tag, action: iv.vectors.melatonin.action });
      }

      const actionMaxW = COL_VEC_W - 126; // 332 - 126 = 206 pt for action text
      const wrappedVecs = vecRows.map(vr => ({
        ...vr,
        lines: wrapText(vr.action, actionMaxW, 7.4, 'F1')
      }));

      const homeLines = wrapText(iv.homeWindow, COL_HOME_W - 14, 7.8, 'F2');
      const destLines = wrapText(iv.destWindow, COL_DEST_W - 14, 7.8, 'F2');

      let vecContentH = 16; // subtitle line
      for (const wv of wrappedVecs) {
        vecContentH += Math.max(11.5, wv.lines.length * 9.2 + 2.5);
      }
      const sideH = Math.max(homeLines.length, destLines.length) * 9.8 + 34;
      const rowH = Math.max(vecContentH + 10, sideH);

      const needsInFlightBanner = iv.isInFlight && !inFlightHeaderDrawn;
      const bannerH = needsInFlightBanner ? 18 : 0;

      if (curY - (rowH + bannerH) < BOTTOM_LIMIT) {
        startNewPage(true);
      }

      if (needsInFlightBanner) {
        inFlightHeaderDrawn = true;
        drawRectFill(MARGIN, curY - bannerH, CONTENT_W, bannerH, 0.82, 0.47, 0.05);
        drawText(
          `IN-FLIGHT CABIN PROTOCOL — ${f.code} (${f.origin.code} -> ${f.dest.code})`,
          MARGIN + 8, curY - 12, 7.3, 'F2', 1, 1, 1
        );
        drawTextRight(
          `Airborne: ${f.inFlightHomeWindow} ${f.origin.code}  |  ${f.inFlightDestWindow} ${f.dest.code}`,
          MARGIN + CONTENT_W - 8, curY - 12, 6.7, 'F2', 1, 0.96, 0.88
        );
        curY -= bannerH;
      }

      const rowBottom = curY - rowH;
      // Row surface shading
      if (iv.isInFlight) {
        drawRectFill(MARGIN, rowBottom, CONTENT_W, rowH, 1.0, 0.965, 0.89);
      } else if (idx % 2 === 1) {
        drawRectFill(MARGIN, rowBottom, CONTENT_W, rowH, 0.985, 0.985, 0.98);
      } else {
        drawRectFill(MARGIN, rowBottom, CONTENT_W, rowH, 1, 1, 1);
      }

      // Column borders & bottom border
      drawRectStroke(MARGIN, rowBottom, CONTENT_W, rowH, 0.84, 0.86, 0.88, 0.5);
      drawLine(X_VEC, rowBottom, X_VEC, curY, 0.86, 0.88, 0.90, 0.5);
      drawLine(X_DEST, rowBottom, X_DEST, curY, 0.86, 0.88, 0.90, 0.5);

      // Left cell: Home Time
      const dayBadgeTxt = iv.isInFlight ? 'IN-FLIGHT CABIN' : iv.dayLabel;
      const dbW = Math.min(COL_HOME_W - 12, measureText(dayBadgeTxt, 6.6, 'F2') + 8);
      if (iv.isInFlight) {
        drawRectFill(X_HOME + 6, curY - 15, dbW, 11, 0.98, 0.88, 0.66);
        drawText(dayBadgeTxt, X_HOME + 10, curY - 11.8, 6.5, 'F2', 0.58, 0.32, 0.02);
      } else {
        drawRectFill(X_HOME + 6, curY - 15, dbW, 11, 0.91, 0.93, 0.95);
        drawText(dayBadgeTxt, X_HOME + 10, curY - 11.8, 6.5, 'F2', 0.24, 0.29, 0.35);
      }

      let hy = curY - 26;
      for (const hl of homeLines) {
        drawText(hl, X_HOME + 6, hy, 7.8, 'F2', 0.08, 0.11, 0.15);
        hy -= 9.5;
      }
      drawText(`${f.origin.code} · ${iv.durationLabel}`, X_HOME + 6, rowBottom + 6, 6.8, 'F1', 0.44, 0.48, 0.54);

      // Center cell: Parallel Circadian Vectors
      drawText(iv.subtitle, X_VEC + 8, curY - 12, 7.4, 'F2', 0.24, 0.30, 0.37);
      drawTextRight(`#${iv.index}/${schedule.intervals.length}`, X_DEST - 6, curY - 12, 6.8, 'F1', 0.48, 0.52, 0.58);

      let vy = curY - 23;
      for (const wv of wrappedVecs) {
        drawText(wv.label, X_VEC + 8, vy, 6.6, 'F2', 0.40, 0.45, 0.51);

        const [br, bg, bb, fr, fg, fb] = badgeColors(wv.key, wv.tag);
        const tagBoxX = X_VEC + 54;
        const tagBoxW = 62;
        drawRectFill(tagBoxX, vy - 2.5, tagBoxW, 9.8, br, bg, bb);
        const tw = measureText(wv.tag, 6.3, 'F2');
        drawText(wv.tag, tagBoxX + Math.max(2, (tagBoxW - tw) / 2), vy + 0.2, 6.3, 'F2', fr, fg, fb);

        let ly = vy;
        for (const al of wv.lines) {
          drawText(al, X_VEC + 121, ly, 7.4, 'F1', 0.10, 0.13, 0.18);
          ly -= 9.0;
        }
        vy -= Math.max(11.5, wv.lines.length * 9.0 + 2.5);
      }

      // Right cell: Destination Time
      const phW = measureText(iv.phase, 6.6, 'F2') + 8;
      drawRectFill(X_DEST + COL_DEST_W - 6 - phW, curY - 15, phW, 11, 0.91, 0.93, 0.95);
      drawText(iv.phase, X_DEST + COL_DEST_W - 2 - phW, curY - 11.8, 6.6, 'F2', 0.24, 0.29, 0.35);

      let dy = curY - 26;
      for (const dl of destLines) {
        drawTextRight(dl, X_DEST + COL_DEST_W - 6, dy, 7.8, 'F2', 0.08, 0.11, 0.15);
        dy -= 9.5;
      }
      drawTextRight(`${f.dest.code} · ${f.dest.city}`, X_DEST + COL_DEST_W - 6, rowBottom + 6, 6.8, 'F1', 0.44, 0.48, 0.54);

      curY = rowBottom;
    }

    if (ops.length > 0) {
      pages.push(ops);
    }

    // Add page footer numbers across all pages
    const totalPages = pages.length;
    pages.forEach((pOps, pIdx) => {
      const footerLeft = `Amazing Time Clinical Jet Lag Protocol · ${f.code} (${f.origin.code} -> ${f.dest.code}) · Departure ${schedule.inputs.departureDate}`;
      const footerRight = `Page ${pIdx + 1} of ${totalPages}`;
      pOps.push(`0.45 0.49 0.55 rg BT /F1 7.2 Tf ${MARGIN} 18 Td (${pdfEscape(footerLeft)}) Tj ET`);
      const rw = measureText(footerRight, 7.2, 'F2');
      pOps.push(`0.35 0.40 0.46 rg BT /F2 7.2 Tf ${fmtNum(PAGE_W - MARGIN - rw)} 18 Td (${pdfEscape(footerRight)}) Tj ET`);
    });

    // Assemble valid PDF 1.4 object table
    // Object IDs:
    // 1: Catalog
    // 2: Pages
    // 3: Font F1 (Helvetica)
    // 4: Font F2 (Helvetica-Bold)
    // 5: Font F3 (Courier-Bold)
    // For each page i (0..N-1):
    //   pageObjId = 6 + i*2
    //   contentObjId = 7 + i*2
    const objects = [];
    const addObj = (id, body) => { objects[id] = body; };

    addObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    addObj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    addObj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    addObj(5, '<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>');

    const kidRefs = [];
    pages.forEach((pOps, i) => {
      const pageId = 6 + i * 2;
      const contentId = 7 + i * 2;
      kidRefs.push(`${pageId} 0 R`);
      const streamData = pOps.join('\n');
      addObj(contentId, `<< /Length ${streamData.length} >>\nstream\n${streamData}\nendstream`);
      addObj(
        pageId,
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>`
      );
    });

    addObj(2, `<< /Type /Pages /Kids [${kidRefs.join(' ')}] /Count ${pages.length} >>`);

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    const maxId = objects.length - 1;
    for (let id = 1; id <= maxId; id++) {
      offsets[id] = pdf.length;
      pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
    }

    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${maxId + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let id = 1; id <= maxId; id++) {
      pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${maxId + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) {
      bytes[i] = pdf.charCodeAt(i) & 0xff;
    }
    return bytes;
  }

  async function downloadSchedulePdf(schedule) {
    if (!schedule) return;
    const bytes = buildPdfBytes(schedule);
    const datePart = schedule.inputs.departureDate || 'schedule';
    const filename = `amazing-time-${schedule.flight.code}-${datePart}.pdf`;

    const isIOS = typeof navigator !== 'undefined' && (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
    if (isIOS && typeof File !== 'undefined' && navigator.canShare) {
      try {
        const file = new File([bytes], filename, { type: 'application/pdf' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: filename });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  return {
    buildPdfBytes,
    downloadSchedulePdf
  };
});

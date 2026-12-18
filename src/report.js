// VariLink owner report. Read-only HTML for a project, opened by link with no login.
(function () {
  const E = window.Engine;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n, cur) => (n == null || n === '' ? '-' : Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })) + (cur ? '' : '');
  const pct = n => (Number(n) * 100).toFixed(1) + '%';
  const short = n => {
    const v = Number(n) || 0, a = Math.abs(v);
    if (a >= 1e6) return (v / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'm';
    if (a >= 1e3) return (v / 1e3).toFixed(0) + 'k';
    return String(Math.round(v));
  };

  function colChart(cols, h) {
    const W = 620, padL = 6, padR = 6, padT = 26, padB = 42;
    const plotH = h - padT - padB;
    const vals = cols.map(c => Number(c.value) || 0);
    const max = Math.max(0, ...vals), min = Math.min(0, ...vals), span = (max - min) || 1;
    const zeroY = padT + plotH * (max / span);
    const step = (W - padL - padR) / cols.length;
    const bw = Math.min(88, step * 0.56);
    const bars = cols.map((c, i) => {
      const v = Number(c.value) || 0;
      const x = padL + step * i + (step - bw) / 2;
      const hh = Math.abs(v) / span * plotH;
      const y = v >= 0 ? zeroY - hh : zeroY;
      const labelY = v >= 0 ? y - 7 : Math.min(y + hh + 15, h - padB - 6);
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, hh).toFixed(1)}" fill="${c.color}" />
      <text x="${(x + bw / 2).toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" class="cv">${esc(c.display != null ? c.display : short(v))}</text>
      <text x="${(x + bw / 2).toFixed(1)}" y="${(h - padB + 16).toFixed(1)}" text-anchor="middle" class="cl">${esc(c.label)}</text>
      ${c.sub ? `<text x="${(x + bw / 2).toFixed(1)}" y="${(h - padB + 30).toFixed(1)}" text-anchor="middle" class="cs">${esc(c.sub)}</text>` : ''}`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${h}" class="chart" role="img" aria-label="Contract sum movement"><line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${W - padR}" y2="${zeroY.toFixed(1)}" stroke="currentColor" stroke-opacity=".35" />${bars}</svg>`;
  }

  function stackedRows(rows) {
    const max = Math.max(1, ...rows.map(r => Math.abs(r.approved) + Math.abs(r.pending)));
    return rows.map(r => {
      const a = Math.abs(r.approved) / max * 100, p = Math.abs(r.pending) / max * 100;
      return `<div class="hbar"><span class="hb-lab">${esc(r.label)}</span><span class="hb-track">
        <i class="hb-a${r.approved < 0 ? ' neg' : ''}" style="width:${a.toFixed(2)}%"></i><i class="hb-p${r.pending < 0 ? ' neg' : ''}" style="width:${p.toFixed(2)}%"></i></span>
        <span class="hb-val">${esc(r.display)}</span></div>`;
    }).join('');
  }

  // Every change in this project, in package then reference order. Used by the page and both downloads.
  function registerRows(project) {
    const cyc = E.cycleOf(project), out = [];
    (project.packages || []).forEach(k => (k.changes || []).forEach(c => {
      const v = E.changeValue(c, k, cyc);
      const latest = E.latestStage(c) || {};
      const stages = c.stages || [];
      out.push({ id: c.id, title: c.title, pkg: k.code, pkgName: k.name, stage: latest.kind || '-', status: latest.status || '-', state: v.state, assessed: v.assessed, approved: v.approved, closed: v.closed, date: (stages.slice(-1)[0] || {}).date || '' });
    }));
    return out;
  }

  function saveBlob(name, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const safeName = (p) => String(p && p.name || 'project').replace(/[\\/:*?"<>|]/g, ' ').slice(0, 60).trim();

  async function downloadRegister(project) {
    if (!project) throw new Error('The project is not loaded yet.');
    const cyc = E.cycleOf(project), cur = project.currency || '';
    const rows = registerRows(project);
    const proc = E.procedureSummary(project);
    const sums = (project.packages || []).map(k => E.packageSummary(k, cyc));
    const total = f => sums.reduce((a, s) => a + s[f], 0);
    const name = safeName(project) + ' - variation register';

    if (!window.ExcelJS) {
      const head = ['Reference', 'Description', 'Package', 'Stage', 'Stage status', 'Variation', 'Date', 'Assessed, live (' + cur + ')', 'Approved, VO (' + cur + ')'];
      const csv = [head.join(',')].concat(rows.map(r => [r.id, r.title, r.pkg, r.stage, r.status, r.state, r.date, r.assessed, r.approved == null ? '' : r.approved].map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(','))).join('\r\n');
      saveBlob(name + '.csv', new Blob([csv], { type: 'text/csv' }));
      return;
    }

    const wb = new window.ExcelJS.Workbook();
    wb.creator = 'VariLink';
    const ws = wb.addWorksheet('Variation register');
    ws.columns = [{ width: 16 }, { width: 58 }, { width: 12 }, { width: 18 }, { width: 18 }, { width: 14 }, { width: 12 }, { width: 18 }, { width: 18 }];
    ws.getCell('A1').value = project.name; ws.getCell('A1').font = { bold: true, size: 14 };
    ws.getCell('A2').value = 'Variation register';
    ws.getCell('A3').value = (project.client || '') + (project.contract && project.contract.no ? '  ·  Contract ' + project.contract.no : '');
    ws.getCell('A4').value = 'Procedure: ' + cyc.stages.map(s => s.name).join(' > ');
    ws.getCell('A5').value = 'Report date: ' + new Date().toISOString().slice(0, 10);
    const headRow = ws.getRow(7);
    headRow.values = ['Reference', 'Description', 'Package', 'Stage', 'Stage status', 'Variation', 'Date', 'Assessed, live (' + cur + ')', 'Approved, VO (' + cur + ')'];
    headRow.eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF14212B' } }; c.alignment = { vertical: 'middle', wrapText: true }; });
    rows.forEach((r, i) => {
      const row = ws.getRow(8 + i);
      row.values = [r.id, r.title, r.pkg, r.stage, r.status, r.state === 'approved' ? 'Approved (committed)' : r.state === 'closed' ? 'Cancelled' : 'Uncommitted', r.date, r.assessed, r.approved == null ? '' : r.approved];
      [8, 9].forEach(c => row.getCell(c).numFmt = '#,##0;[Red]-#,##0');
      row.getCell(2).alignment = { wrapText: true, vertical: 'top' };
    });
    const totRow = ws.getRow(9 + rows.length);
    totRow.values = ['', 'Total', '', '', '', '', '', { formula: 'SUM(H8:H' + (7 + rows.length) + ')', result: Math.round(total('approved') + total('pending')) }, { formula: 'SUM(I8:I' + (7 + rows.length) + ')', result: Math.round(total('approved')) }];
    totRow.font = { bold: true };
    [8, 9].forEach(c => totRow.getCell(c).numFmt = '#,##0;[Red]-#,##0');

    const sm = wb.addWorksheet('Procedure summary');
    sm.columns = [{ width: 24 }, { width: 12 }, { width: 18 }, { width: 18 }];
    sm.getCell('A1').value = project.name + ' - procedure summary'; sm.getCell('A1').font = { bold: true, size: 13 };
    const sh = sm.getRow(3); sh.values = ['Stage', 'Changes', 'Uncommitted (' + cur + ')', 'Approved, committed (' + cur + ')'];
    sh.eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF14212B' } }; });
    proc.rows.forEach((r, i) => { const row = sm.getRow(4 + i); row.values = [r.name, r.count, r.pending, r.approved]; [3, 4].forEach(c => row.getCell(c).numFmt = '#,##0;[Red]-#,##0'); });
    const st = sm.getRow(5 + proc.rows.length);
    st.values = ['Total', rows.filter(r => !r.closed).length, Math.round(total('pending')), Math.round(total('approved'))];
    st.font = { bold: true };
    [3, 4].forEach(c => st.getCell(c).numFmt = '#,##0;[Red]-#,##0');

    const buf = await wb.xlsx.writeBuffer();
    saveBlob(name + '.xlsx', new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  }

  function loadScript(src) {
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + src)); document.head.append(s); });
  }
  async function ensurePdfLibs() {
    if (!window.html2canvas) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
    if (!(window.jspdf && window.jspdf.jsPDF)) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    if (!window.html2canvas || !(window.jspdf && window.jspdf.jsPDF)) throw new Error('The PDF libraries did not load.');
  }

  // Each block is laid out as its own image; a block starts a new page when it does not fit,
  // and only a block taller than a page is sliced, so tables are not cut in half mid-row where avoidable.
  async function downloadPdf(project) {
    if (!project) throw new Error('The project is not loaded yet.');
    const el = document.querySelector('.report');
    if (!el) throw new Error('The report is not on screen.');
    await ensurePdfLibs();
    const blocks = [...el.querySelectorAll('[data-block]')];
    const pdf = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait' });
    const pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
    const margin = 20, imgW = pw - margin * 2, pageH = ph - margin * 2;
    let cursor = margin, pages = 0;

    const shoot = (node) => window.html2canvas(node, { scale: 2, backgroundColor: '#ffffff', useCORS: true, windowWidth: el.scrollWidth });

    for (const block of blocks) {
      const canvas = await shoot(block);
      if (!canvas.width || !canvas.height) continue;
      const imgH = canvas.height * (imgW / canvas.width);
      if (imgH <= pageH) {
        if (cursor + imgH > ph - margin) { pdf.addPage(); cursor = margin; pages++; }
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', margin, cursor, imgW, imgH);
        cursor += imgH + 10;
      } else {
        const slicePx = Math.floor(canvas.width * (pageH / imgW));
        for (let y = 0; y < canvas.height; y += slicePx) {
          const h = Math.min(slicePx, canvas.height - y);
          const part = document.createElement('canvas');
          part.width = canvas.width; part.height = h;
          part.getContext('2d').drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
          const hh = h * (imgW / canvas.width);
          if (pages > 0) { pdf.addPage(); }
          pdf.addImage(part.toDataURL('image/jpeg', 0.9), 'JPEG', margin, margin, imgW, hh);
          pages++; cursor = margin + hh + 10;
        }
      }
    }
    pdf.save(safeName(project) + ' - variation report.pdf');
  }

  function html(project, opts) {
    opts = opts || {};
    const cyc = E.cycleOf(project);
    const cur = project.currency || '';
    const sums = (project.packages || []).map(k => ({ k, s: E.packageSummary(k, cyc) }));
    const total = f => sums.reduce((a, x) => a + x.s[f], 0);
    const contractSum = Math.round(total('contractSum'));
    const approved = Math.round(total('approved'));
    const pending = Math.round(total('pending'));
    const adjusted = contractSum + approved + pending;
    const approvedPct = contractSum ? approved / contractSum : 0;
    const proc = E.procedureSummary(project);
    const contract = project.contract || {};
    const date = opts.date || new Date().toISOString().slice(0, 10);

    const allRows = registerRows(project);
    const REGISTER_CAP = 120;
    const regRows = allRows.slice(0, REGISTER_CAP);

    const stageCols = proc.rows.map((r, i) => ({ label: r.name, value: r.count, display: String(r.count), color: ['#0a56a0', '#3b7fc4', '#7aa9d8', '#b3cde8'][i % 4], sub: r.count === 1 ? 'change' : 'changes' }));

    const tiles = [
      { k: 'Contract sum', v: money(contractSum), s: cur + ' · ' + (project.packages || []).length + ' packages' },
      { k: 'Approved (committed)', v: money(approved), s: contractSum ? pct(approvedPct) + ' of the contract' : '', tone: approved < 0 ? 'neg' : '' },
      { k: 'Uncommitted', v: money(pending), s: 'in the cycle, not approved', tone: 'warn' },
      { k: 'Adjusted contract sum', v: money(adjusted), s: 'contract + approved + uncommitted', tone: 'accent' }
    ].map(t => `<div class="tile ${t.tone || ''}"><span class="tile-k">${esc(t.k)}</span><span class="tile-v">${esc(cur + ' ' + t.v)}</span><span class="tile-s">${esc(t.s)}</span></div>`).join('');

    return `<div class="report">
  <div class="rep-block" data-block>
  <header class="rep-top">
    <div class="rep-brand">Vari<span>Link</span><em>Variation and change management</em></div>
    <div class="rep-stamp"><span>Report date</span><strong>${esc(date)}</strong></div>
  </header>

  <section class="rep-head">
    <span class="rep-kicker">Variation and change report</span>
    <h1>${esc(project.name)}</h1>
    <p class="rep-sub">${esc(project.client || '')}${contract.no ? ' · Contract ' + esc(contract.no) : ''}${contract.preparedBy ? ' · Prepared by ' + esc(contract.preparedBy) : ''}</p>
    <p class="rep-proc">Procedure: ${cyc.stages.map(s => esc(s.name)).join(' &rarr; ')}</p>
  </section>

  <section class="rep-tiles">${tiles}</section>
  </div>

  <section class="rep-sec" data-block>
    <h2><span>1</span> Procedure summary</h2>
    <p class="rep-note">Where every change on this project stands today, by the stages this project runs.</p>
    <div class="rep-split">
      <table class="rep-table">
        <thead><tr><th>Stage</th><th class="num">Changes</th><th class="num">Uncommitted</th><th class="num">Approved (committed)</th></tr></thead>
        <tbody>
          ${proc.rows.map(r => `<tr><td><strong>${esc(r.name)}</strong></td><td class="num">${r.count}</td><td class="num ${r.pending < 0 ? 'neg' : ''}">${money(r.pending)}</td><td class="num ${r.approved < 0 ? 'neg' : ''}">${money(r.approved)}</td></tr>`).join('')}
          <tr class="total"><td>Total</td><td class="num">${allRows.filter(r => !r.closed).length}</td><td class="num">${money(pending)}</td><td class="num">${money(approved)}</td></tr>
        </tbody>
      </table>
      <div class="rep-chart">${colChart(stageCols, 210)}</div>
    </div>
  </section>

  <section class="rep-sec" data-block>
    <h2><span>2</span> Contract sum movement</h2>
    <p class="rep-note">Approved (committed) is only what reached the final approval stage and carries a variation order. Uncommitted is every change still in the cycle and not yet approved: DCR, CR, notice, cost assessment, negotiation. The adjusted contract sum is the contract sum plus approved plus uncommitted. A negative uncommitted figure means the changes still in the cycle are net omissions.</p>
    <div class="rep-chart wide">${colChart([
      { label: 'Contract sum', value: contractSum, display: short(contractSum), color: '#14212b' },
      { label: 'Approved (committed)', value: approved, display: (approved >= 0 ? '+' : '') + short(approved), color: '#17703c' },
      { label: 'Uncommitted', value: pending, display: (pending >= 0 ? '+' : '') + short(pending), color: '#b06f00' },
      { label: 'Adjusted contract sum', value: adjusted, display: short(adjusted), color: '#0a56a0' }
    ], 250)}</div>
    <table class="rep-table tight">
      <tbody>
        <tr><td>Original contract sum</td><td class="num">${esc(cur)} ${money(contractSum)}</td></tr>
        <tr><td>Approved (committed) variations to date</td><td class="num ${approved < 0 ? 'neg' : ''}">${esc(cur)} ${money(approved)}</td></tr>
        <tr><td>Uncommitted, still in the cycle</td><td class="num ${pending < 0 ? 'neg' : ''}">${esc(cur)} ${money(pending)}</td></tr>
        <tr class="total"><td>Adjusted contract sum</td><td class="num">${esc(cur)} ${money(adjusted)}</td></tr>
      </tbody>
    </table>
  </section>

  <section class="rep-sec" data-block>
    <h2><span>3</span> By package</h2>
    <div class="rep-chart wide">${stackedRows(sums.map(({ k, s }) => ({ label: k.code + ' ' + k.name, approved: s.approved, pending: s.pending, display: (s.approved + s.pending >= 0 ? '+' : '') + money(s.approved + s.pending) })))}
      <div class="legend"><span><i class="lg-a"></i>Approved (committed)</span><span><i class="lg-p"></i>Uncommitted</span><span><i class="lg-n"></i>Net omission</span></div>
    </div>
    <table class="rep-table">
      <thead><tr><th>Package</th><th>Contractor</th><th class="num">Contract sum</th><th class="num">Approved (committed)</th><th class="num">Uncommitted</th><th class="num">Adjusted</th><th class="num">% approved</th></tr></thead>
      <tbody>
        ${sums.map(({ k, s }) => `<tr><td><strong>${esc(k.code)}</strong> ${esc(k.name)}</td><td>${esc(k.contractor || '')}</td><td class="num">${money(s.contractSum)}</td><td class="num ${s.approved < 0 ? 'neg' : ''}">${money(s.approved)}</td><td class="num ${s.pending < 0 ? 'neg' : ''}">${money(s.pending)}</td><td class="num">${money(s.adjusted)}</td><td class="num">${pct(s.pct)}</td></tr>`).join('')}
        <tr class="total"><td colspan="2">Total</td><td class="num">${money(contractSum)}</td><td class="num">${money(approved)}</td><td class="num">${money(pending)}</td><td class="num">${money(adjusted)}</td><td class="num">${pct(approvedPct)}</td></tr>
      </tbody>
    </table>
  </section>

  <section class="rep-sec" data-block>
    <h2><span>4</span> Variation register</h2>
    <table class="rep-table">
      <thead><tr><th>Reference</th><th>Description</th><th>Package</th><th>Stage</th><th>Stage status</th><th>Variation</th><th class="num">Assessed, live</th><th class="num">Approved, VO</th></tr></thead>
      <tbody>
        ${regRows.map(r => `<tr class="${r.closed ? 'closed' : ''}"><td class="mono">${esc(r.id)}</td><td>${esc(r.title)}</td><td>${esc(r.pkg)}</td><td>${esc(r.stage)}</td><td>${esc(r.status)}</td><td>${r.state === 'approved' ? 'Approved (committed)' : r.state === 'closed' ? 'Cancelled' : 'Uncommitted'}</td><td class="num ${r.assessed < 0 ? 'neg' : ''}">${money(r.assessed)}</td><td class="num">${r.approved == null ? '&ndash;' : money(r.approved)}</td></tr>`).join('') || '<tr><td colspan="8">No variations recorded.</td></tr>'}
      </tbody>
    </table>
    ${allRows.length > REGISTER_CAP ? `<p class="rep-note">Showing the first ${REGISTER_CAP} of ${allRows.length} changes. The full register for this project is in the Excel download.</p>` : ''}
  </section>

  <section class="rep-sec" data-block>
    <h2><span>5</span> Contract data and milestones</h2>
    <div class="rep-split">
      <table class="rep-table tight">
        <tbody>
          <tr><td>Contract</td><td>${esc(contract.no || '&ndash;')}</td></tr>
          <tr><td>Client</td><td>${esc(project.client || '&ndash;')}</td></tr>
          <tr><td>Currency</td><td>${esc(cur || '&ndash;')}</td></tr>
          <tr><td>Contract sum</td><td>${esc(cur)} ${money(contractSum)}</td></tr>
          <tr><td>Contract start</td><td>${esc(contract.start || '&ndash;')}</td></tr>
          <tr><td>Contract completion</td><td>${esc(contract.completion || '&ndash;')}</td></tr>
          <tr><td>Retention</td><td>${esc(contract.retention || '&ndash;')}</td></tr>
          <tr><td>Prepared by</td><td>${esc(contract.preparedBy || '&ndash;')}</td></tr>
        </tbody>
      </table>
      <table class="rep-table tight">
        <thead><tr><th>Milestone</th><th>Date</th><th>Status</th></tr></thead>
        <tbody>
          ${(project.milestones || []).map(m => `<tr><td>${esc(m.name)}</td><td>${esc(m.date || '')}</td><td>${esc(m.status || '')}</td></tr>`).join('') || '<tr><td colspan="3">No milestones recorded.</td></tr>'}
        </tbody>
      </table>
    </div>
    ${contract.notes ? `<p class="rep-note">${esc(contract.notes)}</p>` : ''}
  </section>

  <footer class="rep-foot" data-block>
    <p>This report is read-only and is generated from the live project record. Amounts are exclusive of VAT unless the contract states otherwise. Approved (committed) is only what reached the final approval stage with a variation order. Uncommitted is the assessed value of every change still in the cycle and not yet approved, and may change.</p>
    <p>Generated ${esc(date)} · VariLink</p>
  </footer>
</div>`;
  }

  window.Report = { html, registerRows, downloadRegister, downloadPdf };
})();

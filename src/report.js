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
    const committedPct = contractSum ? (approved + pending) / contractSum : 0;
    const proc = E.procedureSummary(project);
    const contract = project.contract || {};
    const date = opts.date || new Date().toISOString().slice(0, 10);

    const regRows = [];
    (project.packages || []).forEach(k => (k.changes || []).forEach(c => {
      const v = E.changeValue(c, k, cyc);
      const latest = E.latestStage(c) || {};
      regRows.push({ id: c.id, title: c.title, pkg: k.code, stage: latest.kind || '-', status: latest.status || '-', assessed: v.assessed, approved: v.approved, closed: v.closed, date: (c.stages || []).slice(-1)[0] && (c.stages || []).slice(-1)[0].date || '' });
    }));

    const stageCols = proc.rows.map((r, i) => ({ label: r.name, value: r.count, display: String(r.count), color: ['#0a56a0', '#3b7fc4', '#7aa9d8', '#b3cde8'][i % 4], sub: r.count === 1 ? 'change' : 'changes' }));

    const tiles = [
      { k: 'Contract sum', v: money(contractSum), s: cur + ' · ' + (project.packages || []).length + ' packages' },
      { k: 'Approved variations', v: money(approved), s: contractSum ? pct(approved / contractSum) + ' of the contract' : '', tone: approved < 0 ? 'neg' : '' },
      { k: 'Committed, pending approval', v: money(pending), s: contractSum ? pct(pending / contractSum) + ' of the contract' : '', tone: 'warn' },
      { k: 'Adjusted contract sum', v: money(adjusted), s: pct(committedPct) + ' movement', tone: 'accent' }
    ].map(t => `<div class="tile ${t.tone || ''}"><span class="tile-k">${esc(t.k)}</span><span class="tile-v">${esc(cur + ' ' + t.v)}</span><span class="tile-s">${esc(t.s)}</span></div>`).join('');

    return `<div class="report">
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

  <section class="rep-sec">
    <h2><span>1</span> Procedure summary</h2>
    <p class="rep-note">Where every change on this project stands today, by the stages this project runs.</p>
    <div class="rep-split">
      <table class="rep-table">
        <thead><tr><th>Stage</th><th class="num">Changes</th><th class="num">Pending</th><th class="num">Approved</th></tr></thead>
        <tbody>
          ${proc.rows.map(r => `<tr><td><strong>${esc(r.name)}</strong></td><td class="num">${r.count}</td><td class="num ${r.pending < 0 ? 'neg' : ''}">${money(r.pending)}</td><td class="num ${r.approved < 0 ? 'neg' : ''}">${money(r.approved)}</td></tr>`).join('')}
          <tr class="total"><td>Total</td><td class="num">${regRows.filter(r => !r.closed).length}</td><td class="num">${money(pending)}</td><td class="num">${money(approved)}</td></tr>
        </tbody>
      </table>
      <div class="rep-chart">${colChart(stageCols, 210)}</div>
    </div>
  </section>

  <section class="rep-sec">
    <h2><span>2</span> Contract sum movement</h2>
    <p class="rep-note">The contract sum, the variations approved to date, the amount committed but still to be approved, and the resulting adjusted contract sum. A negative committed figure means the variations awaiting approval are net omissions.</p>
    <div class="rep-chart wide">${colChart([
      { label: 'Contract sum', value: contractSum, display: short(contractSum), color: '#14212b' },
      { label: 'Approved', value: approved, display: (approved >= 0 ? '+' : '') + short(approved), color: '#17703c' },
      { label: 'Committed', value: pending, display: (pending >= 0 ? '+' : '') + short(pending), color: '#b06f00' },
      { label: 'Adjusted sum', value: adjusted, display: short(adjusted), color: '#0a56a0' }
    ], 250)}</div>
    <table class="rep-table tight">
      <tbody>
        <tr><td>Original contract sum</td><td class="num">${esc(cur)} ${money(contractSum)}</td></tr>
        <tr><td>Approved variations to date</td><td class="num ${approved < 0 ? 'neg' : ''}">${esc(cur)} ${money(approved)}</td></tr>
        <tr><td>Committed, pending approval</td><td class="num ${pending < 0 ? 'neg' : ''}">${esc(cur)} ${money(pending)}</td></tr>
        <tr class="total"><td>Adjusted contract sum</td><td class="num">${esc(cur)} ${money(adjusted)}</td></tr>
      </tbody>
    </table>
  </section>

  <section class="rep-sec">
    <h2><span>3</span> By package</h2>
    <div class="rep-chart wide">${stackedRows(sums.map(({ k, s }) => ({ label: k.code + ' ' + k.name, approved: s.approved, pending: s.pending, display: (s.approved + s.pending >= 0 ? '+' : '') + money(s.approved + s.pending) })))}
      <div class="legend"><span><i class="lg-a"></i>Approved</span><span><i class="lg-p"></i>Committed, pending</span><span><i class="lg-n"></i>Net omission</span></div>
    </div>
    <table class="rep-table">
      <thead><tr><th>Package</th><th>Contractor</th><th class="num">Contract sum</th><th class="num">Approved</th><th class="num">Committed</th><th class="num">Adjusted</th><th class="num">% of contract</th></tr></thead>
      <tbody>
        ${sums.map(({ k, s }) => `<tr><td><strong>${esc(k.code)}</strong> ${esc(k.name)}</td><td>${esc(k.contractor || '')}</td><td class="num">${money(s.contractSum)}</td><td class="num ${s.approved < 0 ? 'neg' : ''}">${money(s.approved)}</td><td class="num ${s.pending < 0 ? 'neg' : ''}">${money(s.pending)}</td><td class="num">${money(s.adjusted)}</td><td class="num">${pct(s.pct)}</td></tr>`).join('')}
        <tr class="total"><td colspan="2">Total</td><td class="num">${money(contractSum)}</td><td class="num">${money(approved)}</td><td class="num">${money(pending)}</td><td class="num">${money(adjusted)}</td><td class="num">${pct(committedPct)}</td></tr>
      </tbody>
    </table>
  </section>

  <section class="rep-sec">
    <h2><span>4</span> Variation register</h2>
    <table class="rep-table">
      <thead><tr><th>Reference</th><th>Description</th><th>Package</th><th>Stage</th><th>Status</th><th class="num">Assessed</th><th class="num">Approved</th></tr></thead>
      <tbody>
        ${regRows.map(r => `<tr class="${r.closed ? 'closed' : ''}"><td class="mono">${esc(r.id)}</td><td>${esc(r.title)}</td><td>${esc(r.pkg)}</td><td>${esc(r.stage)}</td><td>${esc(r.status)}</td><td class="num ${r.assessed < 0 ? 'neg' : ''}">${money(r.assessed)}</td><td class="num">${r.approved == null ? '&ndash;' : money(r.approved)}</td></tr>`).join('') || '<tr><td colspan="7">No variations recorded.</td></tr>'}
      </tbody>
    </table>
  </section>

  <section class="rep-sec">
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

  <footer class="rep-foot">
    <p>This report is read-only and is generated from the live project record. Amounts are exclusive of VAT unless the contract states otherwise. Committed amounts are the assessed value of variations not yet approved and may change.</p>
    <p>Generated ${esc(date)} · VariLink</p>
  </footer>
</div>`;
  }

  window.Report = { html };
})();

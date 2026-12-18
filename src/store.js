// VariLink shared store.
// One record for the whole company, held in a hosted key/value endpoint, mirrored into this browser.
// Falls back to this browser alone when the endpoint cannot be reached, and says so in the header.
(function () {
  const CFG = window.VARILINK_CONFIG || {};
  const LOCAL_KEY = 'varilink-state-v4';
  const NAME_KEY = 'varilink-user-name';
  const S = {
    data: null, mode: 'connecting', offline: false, error: '', lastSync: null,
    syncing: false, queue: {}, saveTimer: null, pollTimer: null, listeners: [], adoptSkips: 0
  };

  const nowISO = () => new Date().toISOString();
  const clone = o => JSON.parse(JSON.stringify(o));
  const blank = () => ({ version: 2, rev: 0, updatedAt: '', updatedBy: '', projects: [] });

  function lsLoad() {
    try { const s = localStorage.getItem(LOCAL_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function lsSave() {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(S.data)); } catch (e) { /* quota: shared copy still holds it */ }
  }
  function name() {
    try { return localStorage.getItem(NAME_KEY) || 'Guest'; } catch (e) { return 'Guest'; }
  }
  function setName(n) {
    const v = String(n || '').trim().slice(0, 40) || 'Guest';
    try { localStorage.setItem(NAME_KEY, v); } catch (e) {}
    return v;
  }

  // Bring records written before project cycles existed into the current shape.
  function migrate(doc) {
    const E = window.Engine;
    (doc.projects || []).forEach(p => {
      p.cycle = E ? E.normalizeCycle(p.cycle) : (p.cycle || { stages: [], statuses: [], approvalStage: '' });
      p.contract = p.contract || {};
      p.milestones = p.milestones || [];
      (p.packages || []).forEach(k => {
        (k.changes || []).forEach(c => {
          (c.stages || []).forEach(s => {
            if (s.stageId) return;
            const hit = (p.cycle.stages || []).find(x => x.name === s.kind) || (p.cycle.stages || []).find(x => String(x.name).toLowerCase() === String(s.kind || '').toLowerCase());
            if (hit) s.stageId = hit.id;
            else if (s.kind) { const id = 'x-' + String(s.kind).toLowerCase().replace(/[^a-z0-9]+/g, '-'); p.cycle.stages.push({ id, name: String(s.kind) }); s.stageId = id; }
          });
        });
      });
    });
    return doc;
  }

  function emit() { S.listeners.forEach(f => { try { f(); } catch (e) { console.warn(e); } }); }

  async function remoteGet() {
    const url = CFG.shared && CFG.shared.url;
    if (!url) throw new Error('No shared store is configured.');
    const res = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Shared store answered ' + res.status);
    const txt = await res.text();
    if (!txt || !txt.trim()) return null;
    return JSON.parse(txt);
  }

  async function remotePut(doc) {
    const c = CFG.shared || {};
    if (!c.url) throw new Error('No shared store is configured.');
    const url = c.url + (c.url.includes('?') ? '&' : '?') + 'ttl=' + (c.ttl || '315360000');
    const res = await fetch(url, { method: 'PUT', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(doc) });
    if (!res.ok) throw new Error('Shared store refused the save (' + res.status + ')');
    return true;
  }

  function startPoll() {
    stopPoll();
    S.pollTimer = setInterval(poll, Math.max(4000, Number(CFG.pollMs) || 10000));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
    window.addEventListener('focus', () => poll());
  }
  function stopPoll() { if (S.pollTimer) clearInterval(S.pollTimer); S.pollTimer = null; }

  // Adopt a newer record from the shared store, unless the person is mid-edit in a field.
  function adopt(doc) {
    if (!doc || !Array.isArray(doc.projects)) return false;
    const a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { S.adoptSkips++; return false; }
    S.data = migrate(doc);
    lsSave();
    S.lastSync = nowISO();
    emit();
    return true;
  }

  async function poll() {
    if (S.mode !== 'shared' || S.syncing || Object.keys(S.queue).length) return;
    try {
      const r = await remoteGet();
      if (r && (r.rev || 0) !== (S.data.rev || 0)) adopt(r);
      S.offline = false; S.error = '';
    } catch (e) { S.offline = true; S.error = String(e.message || e); emit(); }
  }

  async function flush() {
    if (S.mode !== 'shared' || S.syncing) return;
    const ids = Object.keys(S.queue);
    if (!ids.length) return;
    S.syncing = true; S.queue = {};
    emit();
    try {
      const remote = (await remoteGet()) || blank();
      remote.projects = remote.projects || [];
      const byId = {}; (S.data.projects || []).forEach(p => { byId[p.id] = p; });
      const all = ids.includes('*');
      const touched = all ? Object.keys(byId) : ids;
      touched.forEach(id => {
        const p = byId[id];
        if (!p) return;
        p.rev = (p.rev || 0) + 1;
        p._lastEdit = { by: name(), at: nowISO() };
        const i = remote.projects.findIndex(x => x.id === id);
        if (i >= 0) remote.projects[i] = clone(p); else remote.projects.push(clone(p));
      });
      if (all) remote.projects = remote.projects.filter(p => byId[p.id]);
      remote.version = 2; remote.rev = (remote.rev || 0) + 1; remote.updatedAt = nowISO(); remote.updatedBy = name();
      await remotePut(remote);
      S.data = migrate(remote); lsSave();
      S.lastSync = nowISO(); S.offline = false; S.error = '';
    } catch (e) {
      S.offline = true; S.error = String(e.message || e);
      ids.forEach(id => { S.queue[id] = 1; });
      setTimeout(flush, 8000);
    }
    S.syncing = false; emit();
  }

  async function init() {
    const local = lsLoad();
    S.data = migrate(local || blank());
    try {
      const r = await remoteGet();
      if (r && Array.isArray(r.projects) && r.projects.length) {
        S.data = migrate(r); S.mode = 'shared'; S.lastSync = nowISO(); lsSave();
      } else {
        // Nothing shared yet: publish this browser's record, or the demo projects.
        const seed = (local && local.projects && local.projects.length) ? local : window.sampleState();
        seed.version = 2; seed.rev = 1; seed.updatedAt = nowISO(); seed.updatedBy = name();
        await remotePut(seed);
        S.data = migrate(seed); S.mode = 'shared'; S.lastSync = nowISO(); lsSave();
      }
    } catch (e) {
      S.mode = 'local'; S.error = String(e.message || e);
      if (!S.data.projects || !S.data.projects.length) { S.data = migrate(window.sampleState()); lsSave(); }
    }
    startPoll();
    emit();
    return S.mode;
  }

  function save(projectId) {
    if (!S.data) return;
    lsSave();
    if (S.mode !== 'shared') return;
    if (projectId) S.queue[projectId] = 1; else S.queue['*'] = 1;
    clearTimeout(S.saveTimer);
    S.saveTimer = setTimeout(flush, 700);
  }

  async function fetchProject(id) {
    if (S.mode === 'shared') {
      try {
        const r = await remoteGet();
        if (r && Array.isArray(r.projects)) {
          S.data = migrate(r); lsSave();
          const p = r.projects.find(x => x.id === id);
          if (p) return { project: p, mode: 'shared', updatedAt: r.updatedAt };
        }
      } catch (e) { /* fall through to the local copy */ }
    }
    const p = (S.data.projects || []).find(x => x.id === id);
    return p ? { project: p, mode: S.mode, updatedAt: S.data.updatedAt } : null;
  }

  function resetDemo() {
    const sample = window.sampleState();
    const have = new Set((S.data.projects || []).map(p => p.id));
    sample.projects.forEach(p => { if (!have.has(p.id)) (S.data.projects = S.data.projects || []).push(p); });
    save();
    emit();
  }

  S.data = migrate(lsLoad() || blank());

  const Store = {
    get data() { return S.data; },
    get mode() { return S.mode; },
    get offline() { return S.offline; },
    get error() { return S.error; },
    get lastSync() { return S.lastSync; },
    get syncing() { return S.syncing || Object.keys(S.queue).length > 0; },
    onChange(f) { S.listeners.push(f); },
    init, save, poll, fetchProject, resetDemo, setName,
    name,
    seed: () => window.sampleState()
  };
  window.Store = Store;
})();

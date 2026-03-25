/**
 * flux. — storage.js
 * Persistencia en localStorage. Sin datos de demo.
 */

const Storage = (() => {

  let _entries = [];

  function uid() {
    return Math.random().toString(36).slice(2, 10);
  }

  // ── Public API ──────────────────────────────
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      _entries  = raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn('[Storage] Error loading data.', e);
      _entries = [];
    }
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(_entries));
  }

  function getAll()     { return _entries; }
  function getById(id)  { return _entries.find(e => e.id === id) || null; }

  function add(entry) {
    _entries.push({ ...entry, id: uid() });
    persist();
  }

  function update(id, changes) {
    const idx = _entries.findIndex(e => e.id === id);
    if (idx === -1) return;
    _entries[idx] = { ..._entries[idx], ...changes };
    persist();
  }

  function remove(id) {
    _entries = _entries.filter(e => e.id !== id);
    persist();
  }

  function exportCSV() {
    const rows = [
      ['ID', 'Tipo', 'Nombre', 'Monto', 'Categoría', 'Fecha', 'Descripción'],
      ..._entries.map(e => [
        e.id, e.type, e.name, e.amount,
        CAT_LABELS[e.category] || '', e.date, e.desc || '',
      ]),
    ];
    const csv  = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `flux_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    UI.toast('CSV exportado');
  }

  return { load, persist, getAll, getById, add, update, remove, exportCSV };
})();

/**
 * flux. — ui.js
 * Utilidades de UI: formateo, toast, modales, entradas
 */

// ── Formatting ──────────────────────────────────
const Fmt = {
  currency(n) {
    if (n === 0) return '$0';
    return '$' + Math.round(n).toLocaleString('es-CL');
  },
  date(iso) {
    return new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' });
  },
};

// ── Date range helpers ──────────────────────────
const DateRange = {
  get(period) {
    const now  = new Date();
    let start  = new Date();
    if (period === 'week') {
      start = new Date(now);
      start.setDate(now.getDate() - now.getDay());
    } else if (period === 'month') {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (period === 'year') {
      start = new Date(now.getFullYear(), 0, 1);
    }
    start.setHours(0, 0, 0, 0);
    return { start, end: now };
  },

  filter(entries, period) {
    const { start, end } = DateRange.get(period);
    return entries.filter(e => { const d = new Date(e.date); return d >= start && d <= end; });
  },

  label(period) {
    return { week: 'Esta semana', month: 'Este mes', year: 'Este año' }[period] || '';
  },
};

// ── Toast ───────────────────────────────────────
const UI = {
  _toastTimer: null,

  toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  },

  /** Single transaction row HTML */
  txItemHTML(entry, compact = false) {
    const color    = entry.type === 'income' ? '#4ade80' : (CAT_COLORS[entry.category] || '#8a9bb0');
    const sign     = entry.type === 'income' ? '+' : '-';
    const dateStr  = Fmt.date(entry.date);
    const catLabel = CAT_LABELS[entry.category] || '';

    return `
      <div class="tx-item" id="tx-${entry.id}">
        <div class="tx-dot" style="background:${color}"></div>
        <div class="tx-info">
          <div class="tx-name">${_escape(entry.name)}</div>
          <div class="tx-meta">
            ${dateStr}
            ${entry.category ? ` · ${catLabel}` : ''}
            ${entry.desc     ? ` · ${_escape(entry.desc)}` : ''}
          </div>
        </div>
        ${!compact ? `<span class="badge badge-${entry.category || 'otro'}" style="margin-right:8px">${catLabel || 'Otro'}</span>` : ''}
        <div class="tx-amount ${entry.type}">${sign}${Fmt.currency(entry.amount)}</div>
        ${!compact ? `
          <div class="tx-actions">
            <button class="btn-icon btn-sm btn-edit"  onclick="Entries.openEdit('${entry.id}')" title="Editar">✎</button>
            <button class="btn-icon btn-sm btn-delete" onclick="Entries.confirmRemove('${entry.id}')" title="Eliminar">✕</button>
          </div>` : ''}
      </div>
    `;
  },

  statCardHTML({ label, value, sub, variant = '' }) {
    return `
      <div class="stat-card">
        <div class="stat-label">${label}</div>
        <div class="stat-value ${variant}">${value}</div>
        ${sub ? `<div class="stat-sub">${sub}</div>` : ''}
      </div>
    `;
  },

  emptyHTML(msg = 'Sin datos') {
    return `<div class="empty"><div class="empty-icon">📋</div><div>${msg}</div></div>`;
  },
};

// ── Add/Edit Modal ──────────────────────────────
const Modal = {
  _editId: null,

  open(type = 'expense') {
    this._editId = null;
    document.getElementById('modal-title').textContent = 'Agregar movimiento';
    document.getElementById('modal-save-btn').textContent = type === 'expense' ? 'Guardar gasto' : 'Guardar ingreso';
    document.getElementById('modal-add').classList.add('open');
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('exp-date').value = today;
    document.getElementById('inc-date').value = today;
    this.switchTab(type, document.getElementById(`tab-${type}`));
  },

  openEdit(entry) {
    this._editId = entry.id;
    const type   = entry.type;
    document.getElementById('modal-title').textContent    = 'Editar movimiento';
    document.getElementById('modal-add').classList.add('open');
    this.switchTab(type, document.getElementById(`tab-${type}`));

    if (type === 'expense') {
      document.getElementById('exp-name').value   = entry.name;
      document.getElementById('exp-amount').value = entry.amount;
      document.getElementById('exp-cat').value    = entry.category || 'otro';
      document.getElementById('exp-date').value   = entry.date;
      document.getElementById('exp-desc').value   = entry.desc || '';
      document.getElementById('modal-save-btn').textContent = 'Guardar cambios';
    } else {
      document.getElementById('inc-name').value   = entry.name;
      document.getElementById('inc-amount').value = entry.amount;
      document.getElementById('inc-date').value   = entry.date;
      document.getElementById('inc-desc').value   = entry.desc || '';
      document.getElementById('modal-save-btn').textContent = 'Guardar cambios';
    }
  },

  close() {
    this._editId = null;
    document.getElementById('modal-add').classList.remove('open');
    ['exp-name','exp-amount','exp-desc','inc-name','inc-amount','inc-desc']
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  },

  switchTab(type, btn) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    if (btn) btn.classList.add('active');
    document.getElementById(`panel-${type}`).classList.add('active');
  },

  getEditId() { return this._editId; },
};

// ── Confirm Delete Modal ────────────────────────
const ConfirmModal = {
  _pendingId: null,

  open(id, name) {
    this._pendingId = id;
    document.getElementById('confirm-name').textContent = name;
    document.getElementById('modal-confirm').classList.add('open');
  },

  close() {
    this._pendingId = null;
    document.getElementById('modal-confirm').classList.remove('open');
  },

  confirm() {
    if (!this._pendingId) return;
    Storage.remove(this._pendingId);
    this.close();
    App.renderCurrent();
    UI.toast('Eliminado');
  },
};

// ── Entries (save / edit / remove) ─────────────
const Entries = {
  save(type) {
    const prefix = type === 'expense' ? 'exp' : 'inc';
    const name   = document.getElementById(`${prefix}-name`).value.trim();
    const amount = parseFloat(document.getElementById(`${prefix}-amount`).value);
    const date   = document.getElementById(`${prefix}-date`).value;
    const desc   = document.getElementById(`${prefix}-desc`).value.trim();
    const cat    = type === 'expense' ? document.getElementById('exp-cat').value : '';

    if (!name || !amount || amount <= 0 || !date) {
      UI.toast('Completa los campos obligatorios');
      return;
    }

    const editId = Modal.getEditId();

    if (editId) {
      Storage.update(editId, { name, amount, category: cat, date, desc });
      UI.toast('Cambios guardados ✓');
    } else {
      Storage.add({ type, name, amount, category: cat, date, desc });
      UI.toast(type === 'expense' ? 'Gasto guardado ✓' : 'Ingreso guardado ✓');
    }

    Modal.close();
    App.renderCurrent();
  },

  openEdit(id) {
    const entry = Storage.getById(id);
    if (!entry) return;
    Modal.openEdit(entry);
  },

  confirmRemove(id) {
    const entry = Storage.getById(id);
    if (!entry) return;
    ConfirmModal.open(id, entry.name);
  },
};

// ── DOM listeners ───────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('modal-add').addEventListener('click', function (e) {
    if (e.target === this) Modal.close();
  });
  document.getElementById('modal-confirm').addEventListener('click', function (e) {
    if (e.target === this) ConfirmModal.close();
  });
});

// ── Internal ─────────────────────────────────────
function _escape(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

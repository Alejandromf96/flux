/**
 * flux. — charts.js
 * Toda la lógica de Chart.js. Cada función recibe datos y destruye/crea el chart.
 */

const ChartManager = (() => {

  const _instances = {};

  function _destroy(key) {
    if (_instances[key]) {
      _instances[key].destroy();
      delete _instances[key];
    }
  }

  function _baseScales() {
    return {
      x: {
        grid:   { color: 'rgba(255,255,255,0.04)' },
        ticks:  { color: '#4d5a6b', font: { size: 11 } },
        border: { color: 'rgba(255,255,255,0.06)' },
      },
      y: {
        grid:   { color: 'rgba(255,255,255,0.04)' },
        ticks:  { color: '#4d5a6b', font: { size: 11 }, callback: v => Fmt.currency(v) },
        border: { color: 'rgba(255,255,255,0.06)' },
      },
    };
  }

  // ── Dashboard bar chart ──────────────────────
  function dashBar(canvasId, expenses, period) {
    _destroy('dash');
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const now = new Date();
    let labels = [], data = [];

    if (period === 'week') {
      labels = DAY_NAMES;
      data   = Array(7).fill(0);
      expenses.forEach(e => { data[new Date(e.date).getDay()] += e.amount; });

    } else if (period === 'month') {
      const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      labels    = Array.from({ length: dim }, (_, i) => String(i + 1));
      data      = Array(dim).fill(0);
      expenses.forEach(e => { data[new Date(e.date).getDate() - 1] += e.amount; });

    } else {
      labels = MONTH_NAMES;
      data   = Array(12).fill(0);
      expenses.forEach(e => { data[new Date(e.date).getMonth()] += e.amount; });
    }

    _instances.dash = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor:      'rgba(108,143,255,0.25)',
          borderColor:          '#6c8fff',
          borderWidth:          1.5,
          borderRadius:         4,
          hoverBackgroundColor: 'rgba(108,143,255,0.45)',
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => Fmt.currency(ctx.raw) } },
        },
        scales: {
          ..._baseScales(),
          x: { ..._baseScales().x, ticks: { ..._baseScales().x.ticks, autoSkip: true, maxTicksLimit: 15 } },
        },
      },
    });
  }

  // ── Donut (by category) ──────────────────────
  function donut(canvasId, legendId, expenses) {
    _destroy('pie');
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const totals = _catTotals(expenses);
    const cats   = Object.keys(totals).sort((a, b) => totals[b] - totals[a]);
    const total  = cats.reduce((s, c) => s + totals[c], 0);

    _instances.pie = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels:   cats.map(c => CAT_LABELS[c] || c),
        datasets: [{
          data:            cats.map(c => totals[c]),
          backgroundColor: cats.map(c => CAT_COLORS[c] || '#8a9bb0'),
          borderWidth:     0,
          hoverOffset:     6,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '65%',
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => Fmt.currency(ctx.raw) } },
        },
      },
    });

    const legendEl = document.getElementById(legendId);
    if (legendEl) {
      legendEl.innerHTML = cats.map(c => `
        <span class="legend-item">
          <span class="legend-dot" style="background:${CAT_COLORS[c] || '#8a9bb0'}"></span>
          ${CAT_LABELS[c] || c}
          ${total > 0 ? Math.round(totals[c] / total * 100) + '%' : ''}
        </span>
      `).join('');
    }
  }

  // ── Grouped bar: income vs expense ──────────
  function incomeVsExpense(canvasId, entries, period) {
    _destroy('ie');
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const now = new Date();
    let labels = [], expData = [], incData = [];

    if (period === 'year') {
      labels  = MONTH_NAMES;
      expData = Array(12).fill(0);
      incData = Array(12).fill(0);
      entries.filter(e => new Date(e.date).getFullYear() === now.getFullYear()).forEach(e => {
        const m = new Date(e.date).getMonth();
        if (e.type === 'expense') expData[m] += e.amount;
        else                      incData[m] += e.amount;
      });

    } else if (period === 'month') {
      labels  = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5'];
      expData = Array(5).fill(0);
      incData = Array(5).fill(0);
      DateRange.filter(entries, 'month').forEach(e => {
        const w = Math.min(Math.floor((new Date(e.date).getDate() - 1) / 7), 4);
        if (e.type === 'expense') expData[w] += e.amount;
        else                      incData[w] += e.amount;
      });

    } else {
      labels  = DAY_NAMES;
      expData = Array(7).fill(0);
      incData = Array(7).fill(0);
      DateRange.filter(entries, 'week').forEach(e => {
        const day = new Date(e.date).getDay();
        if (e.type === 'expense') expData[day] += e.amount;
        else                      incData[day] += e.amount;
      });
    }

    _instances.ie = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Ingresos', data: incData, backgroundColor: 'rgba(74,222,128,0.3)',  borderColor: '#4ade80', borderWidth: 1.5, borderRadius: 4 },
          { label: 'Gastos',   data: expData, backgroundColor: 'rgba(248,113,113,0.3)', borderColor: '#f87171', borderWidth: 1.5, borderRadius: 4 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ctx.dataset.label + ': ' + Fmt.currency(ctx.raw) } },
        },
        scales: _baseScales(),
      },
    });
  }

  // ── Line: 6-month timeline ───────────────────
  function timeline(canvasId, allEntries) {
    _destroy('tl');
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const now     = new Date();
    const labels  = [];
    const expData = [];
    const incData = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(MONTH_NAMES[d.getMonth()]);
      const monthEntries = allEntries.filter(e => {
        const ed = new Date(e.date);
        return ed.getFullYear() === d.getFullYear() && ed.getMonth() === d.getMonth();
      });
      expData.push(monthEntries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0));
      incData.push(monthEntries.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0));
    }

    _instances.tl = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: 'Gastos',   data: expData, borderColor: '#f87171', backgroundColor: 'rgba(248,113,113,0.08)', fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#f87171' },
          { label: 'Ingresos', data: incData, borderColor: '#4ade80', backgroundColor: 'rgba(74,222,128,0.08)',  fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#4ade80' },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ctx.dataset.label + ': ' + Fmt.currency(ctx.raw) } },
        },
        scales: _baseScales(),
      },
    });
  }

  // ── Horizontal bar: by category ─────────────
  function categoryBar(wrapId, canvasId, expenses) {
    _destroy('catBar');
    const wrap = document.getElementById(wrapId);
    const ctx  = document.getElementById(canvasId);
    if (!ctx || !wrap) return;

    const totals = _catTotals(expenses);
    const cats   = Object.keys(totals).sort((a, b) => totals[b] - totals[a]);

    if (cats.length === 0) {
      wrap.style.height = '120px';
      wrap.innerHTML = UI.emptyHTML('Sin datos para el período');
      return;
    }

    wrap.style.height = Math.max(240, cats.length * 44 + 60) + 'px';
    // Restore canvas if it was replaced by empty state
    if (!wrap.querySelector('canvas')) {
      wrap.innerHTML = `<canvas id="${canvasId}"></canvas>`;
    }

    _instances.catBar = new Chart(document.getElementById(canvasId), {
      type: 'bar',
      data: {
        labels:   cats.map(c => CAT_LABELS[c] || c),
        datasets: [{
          data:            cats.map(c => totals[c]),
          backgroundColor: cats.map(c => (CAT_COLORS[c] || '#8a9bb0') + '55'),
          borderColor:     cats.map(c => CAT_COLORS[c] || '#8a9bb0'),
          borderWidth:     1.5,
          borderRadius:    4,
        }],
      },
      options: {
        indexAxis: 'y',
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => Fmt.currency(ctx.raw) } },
        },
        scales: {
          x: _baseScales().x,
          y: { grid: { display: false }, ticks: { color: '#8a9bb0', font: { size: 12 } }, border: { color: 'rgba(255,255,255,0.06)' } },
        },
      },
    });
  }

  // ── Stacked bar: monthly balance ────────────
  function balanceBar(canvasId, allEntries) {
    _destroy('balance');
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const now     = new Date();
    const labels  = [];
    const incData = [];
    const expData = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(MONTH_NAMES[d.getMonth()]);
      const me = allEntries.filter(e => {
        const ed = new Date(e.date);
        return ed.getFullYear() === d.getFullYear() && ed.getMonth() === d.getMonth();
      });
      incData.push(me.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0));
      expData.push(me.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0));
    }

    _instances.balance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Ingresos', data: incData,          backgroundColor: 'rgba(74,222,128,0.25)',  borderColor: '#4ade80', borderWidth: 1.5, borderRadius: 4, stack: 'a' },
          { label: 'Gastos',   data: expData.map(v=>-v), backgroundColor: 'rgba(248,113,113,0.25)', borderColor: '#f87171', borderWidth: 1.5, borderRadius: 4, stack: 'a' },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ctx.dataset.label + ': ' + Fmt.currency(Math.abs(ctx.raw)) } },
        },
        scales: {
          x: { ..._baseScales().x, stacked: true },
          y: { ..._baseScales().y, stacked: true, ticks: { ..._baseScales().y.ticks, callback: v => Fmt.currency(Math.abs(v)) } },
        },
      },
    });
  }

  // ── Internal helper ──────────────────────────
  function _catTotals(expenses) {
    const totals = {};
    expenses.forEach(e => {
      const c = e.category || 'otro';
      totals[c] = (totals[c] || 0) + e.amount;
    });
    return totals;
  }

  return { dashBar, donut, incomeVsExpense, timeline, categoryBar, balanceBar };
})();

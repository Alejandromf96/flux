/**
 * flux. — views.js
 * Renderizado de cada vista: Dashboard, Transactions, Charts, Budget
 */

// ── Dashboard ────────────────────────────────────
const Dashboard = (() => {
  let _period = 'month';

  function setPeriod(p, btn) {
    _period = p;
    btn.closest('.period-filter').querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  }

  function render() {
    const entries  = Storage.getAll();
    const filtered = DateRange.filter(entries, _period);
    const expenses = filtered.filter(e => e.type === 'expense');
    const incomes  = filtered.filter(e => e.type === 'income');

    const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
    const totalInc = incomes.reduce((s, e)  => s + e.amount, 0);
    const balance  = totalInc - totalExp;

    // Period label
    document.getElementById('dash-period-label').textContent = DateRange.label(_period);

    // Stats
    document.getElementById('dash-stats').innerHTML = [
      UI.statCardHTML({ label: 'Total gastos',   value: Fmt.currency(totalExp), sub: `${expenses.length} movimiento${expenses.length !== 1 ? 's' : ''}`, variant: 'stat-down' }),
      UI.statCardHTML({ label: 'Total ingresos', value: Fmt.currency(totalInc), sub: `${incomes.length} movimiento${incomes.length !== 1 ? 's' : ''}`,  variant: 'stat-up' }),
      UI.statCardHTML({ label: 'Balance',        value: Fmt.currency(balance),  sub: balance >= 0 ? 'Superávit' : 'Déficit', variant: balance >= 0 ? 'stat-up' : 'stat-down' }),
      UI.statCardHTML({ label: 'Gasto promedio', value: expenses.length > 0 ? Fmt.currency(totalExp / expenses.length) : '$0', sub: 'por movimiento' }),
    ].join('');

    // Recent transactions (last 5 of all time)
    const recent  = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    const txEl    = document.getElementById('dash-tx-list');
    txEl.innerHTML = recent.length
      ? recent.map(e => UI.txItemHTML(e, true)).join('')
      : UI.emptyHTML('Sin movimientos');

    // Category breakdown
    const catTotals = {};
    expenses.forEach(e => { const c = e.category || 'otro'; catTotals[c] = (catTotals[c] || 0) + e.amount; });
    const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const max    = sorted[0]?.[1] || 1;
    const catEl  = document.getElementById('dash-categories');
    catEl.innerHTML = sorted.length
      ? sorted.map(([cat, amt]) => `
          <div class="progress-row">
            <span class="progress-label">${CAT_LABELS[cat] || cat}</span>
            <div class="progress-bar-bg">
              <div class="progress-bar-fill" style="width:${Math.round(amt / max * 100)}%;background:${CAT_COLORS[cat] || '#8a9bb0'}"></div>
            </div>
            <span class="progress-val">${Fmt.currency(amt)}</span>
          </div>`).join('')
      : '<div class="empty"><div>Sin datos</div></div>';

    // Chart
    ChartManager.dashBar('dashChart', expenses, _period);
  }

  return { render, setPeriod };
})();

// ── Transactions ──────────────────────────────────
const Transactions = (() => {
  function render() {
    const search      = document.getElementById('tx-search')?.value.toLowerCase() || '';
    const filterCat   = document.getElementById('tx-filter-cat')?.value  || '';
    const filterType  = document.getElementById('tx-filter-type')?.value || '';

    let entries = [...Storage.getAll()].sort((a, b) => b.date.localeCompare(a.date));

    if (search)     entries = entries.filter(e => e.name.toLowerCase().includes(search) || (e.desc || '').toLowerCase().includes(search));
    if (filterCat)  entries = entries.filter(e => e.category === filterCat);
    if (filterType) entries = entries.filter(e => e.type === filterType);

    const list = document.getElementById('tx-list-full');
    if (!list) return;
    list.innerHTML = entries.length
      ? entries.map(e => UI.txItemHTML(e, false)).join('')
      : UI.emptyHTML('Sin resultados');
  }

  return { render };
})();

// ── Charts view ────────────────────────────────────
const Charts = (() => {
  let _period = 'month';

  function setPeriod(p, btn) {
    _period = p;
    btn.closest('.period-filter').querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  }

  function render() {
    const all      = Storage.getAll();
    const filtered = DateRange.filter(all, _period);
    const expenses = filtered.filter(e => e.type === 'expense');

    ChartManager.donut('pieChart', 'pie-legend', expenses);
    ChartManager.incomeVsExpense('incomeExpenseChart', all, _period);
    ChartManager.timeline('timelineChart', all);
    ChartManager.categoryBar('cat-bar-wrap', 'catBarChart', expenses);
  }

  return { render, setPeriod };
})();

// ── Budget / Income view ───────────────────────────
const Budget = (() => {
  function render() {
    const now         = new Date();
    const allEntries  = Storage.getAll();

    const isThisMonth = e => {
      const d = new Date(e.date);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    };

    const monthInc  = allEntries.filter(e => e.type === 'income'  && isThisMonth(e));
    const monthExp  = allEntries.filter(e => e.type === 'expense' && isThisMonth(e));
    const totalInc  = monthInc.reduce((s, e) => s + e.amount, 0);
    const totalExp  = monthExp.reduce((s, e) => s + e.amount, 0);
    const balance   = totalInc - totalExp;
    const savingRate = totalInc > 0 ? Math.round((balance / totalInc) * 100) : 0;

    document.getElementById('budget-stats').innerHTML = [
      UI.statCardHTML({ label: 'Ingresos mes',  value: Fmt.currency(totalInc), variant: 'stat-up' }),
      UI.statCardHTML({ label: 'Gastos mes',    value: Fmt.currency(totalExp), variant: 'stat-down' }),
      UI.statCardHTML({ label: 'Balance neto',  value: Fmt.currency(balance),  variant: balance >= 0 ? 'stat-up' : 'stat-down' }),
      UI.statCardHTML({ label: 'Tasa de ahorro',value: savingRate + '%',        variant: savingRate >= 0 ? 'stat-up' : 'stat-down', sub: 'del ingreso mensual' }),
    ].join('');

    // Income list
    const incomes  = allEntries.filter(e => e.type === 'income').sort((a, b) => b.date.localeCompare(a.date));
    const incList  = document.getElementById('income-list');
    if (incList) {
      incList.innerHTML = incomes.length
        ? incomes.map(e => UI.txItemHTML(e, false)).join('')
        : UI.emptyHTML('Sin ingresos registrados');
    }

    // Balance chart
    ChartManager.balanceBar('balanceChart', allEntries);
  }

  return { render };
})();

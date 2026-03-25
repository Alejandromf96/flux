/**
 * flux. — app.js
 * Orquestador principal: navegación, sincronización desktop/mobile.
 */

const App = (() => {

  let _currentView = 'dashboard';

  function navigate(view, btn) {
    _currentView = view;

    // Hide all views
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

    // Deactivate all nav buttons (sidebar + mobile nav)
    document.querySelectorAll('.nav-btn, .mobile-nav-btn').forEach(b => b.classList.remove('active'));

    // Show target view
    const viewEl = document.getElementById(`view-${view}`);
    if (viewEl) viewEl.classList.add('active');

    // Activate the clicked button
    if (btn) btn.classList.add('active');

    // Sync the other nav (desktop ↔ mobile)
    document.querySelectorAll(`[data-view="${view}"]`).forEach(b => b.classList.add('active'));

    renderCurrent();
  }

  function renderCurrent() {
    switch (_currentView) {
      case 'dashboard':    Dashboard.render();    break;
      case 'transactions': Transactions.render(); break;
      case 'charts':       Charts.render();       break;
      case 'budget':       Budget.render();       break;
      case 'settings':     /* static view */      break;
    }
  }

  function init() {
    Storage.load();
    renderCurrent();
  }

  document.addEventListener('DOMContentLoaded', init);

  return { navigate, renderCurrent };
})();

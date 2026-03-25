/**
 * flux. — config.js
 * Constantes y configuración global de la aplicación
 */

const STORAGE_KEY = 'flux_data_v1';

const CAT_COLORS = {
  arriendo:       '#6c8fff',
  servicios:      '#fbbf24',
  compras:        '#c084fc',
  supermercado:   '#4ade80',
  cajero:         '#f87171',
  restaurante:    '#2dd4bf',
  transporte:     '#fb923c',
  salud:          '#f472b6',
  entretenimiento:'#818cf8',
  otro:           '#8a9bb0',
};

const CAT_LABELS = {
  arriendo:       'Arriendo',
  servicios:      'Servicios',
  compras:        'Compras',
  supermercado:   'Supermercado',
  cajero:         'Cajero',
  restaurante:    'Restaurante',
  transporte:     'Transporte',
  salud:          'Salud',
  entretenimiento:'Entretenimiento',
  otro:           'Otro',
};

const MONTH_NAMES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const DAY_NAMES   = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];

/** Opciones base para todos los gráficos Chart.js */
const CHART_DEFAULTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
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
  },
};

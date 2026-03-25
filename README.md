# flux. — Control de Gastos

App minimalista para controlar gastos personales. Corre 100% en el navegador sin backend ni configuración.

## Estructura del proyecto

```
flux/
├── index.html          ← Punto de entrada, estructura HTML
├── css/
│   └── styles.css      ← Todos los estilos (variables CSS, layout, componentes)
├── js/
│   ├── config.js       ← Constantes: colores, etiquetas, nombres de meses
│   ├── storage.js      ← Persistencia en localStorage + exportación CSV
│   ├── ui.js           ← Utilidades UI: formateo, modal, toast, helpers HTML
│   ├── charts.js       ← Todos los gráficos Chart.js
│   ├── views.js        ← Lógica de renderizado por vista
│   └── app.js          ← Orquestador: navegación e inicialización
└── README.md
```

## Cómo usar

### Opción 1 — Abrir directo en el navegador
Doble clic en `index.html`. Funciona sin servidor.

> **Nota:** Si los gráficos no cargan (error CORS con fuentes), usa la opción 2.

### Opción 2 — Servidor local (recomendado)

Con Node.js:
```bash
npx serve .
```

Con Python:
```bash
python3 -m http.server 3000
```

Abre `http://localhost:3000` en tu navegador.

### Opción 3 — Despliegue en la web

Sube la carpeta completa a cualquier hosting estático:
- **Netlify**: Arrastra la carpeta a [netlify.com/drop](https://netlify.com/drop)
- **Vercel**: `npx vercel --prod`
- **GitHub Pages**: Sube al repositorio y activa Pages desde la raíz

## Características

- **Dashboard** — Stats clave, últimos movimientos, breakdown por categoría, gráfico del período
- **Movimientos** — Historial completo con búsqueda y filtros por categoría/tipo
- **Gráficas** — Donut de distribución, barras comparativas, línea de evolución 6 meses, barras por categoría
- **Ingresos** — Registro de entradas, tasa de ahorro, balance mensual histórico
- **Exportar CSV** — Descarga todos los movimientos en formato CSV

## Categorías disponibles

Arriendo · Servicios · Compras · Supermercado · Cajero · Restaurante · Transporte · Salud · Entretenimiento · Otro

## Datos

Todo se guarda en `localStorage` del navegador bajo la clave `flux_data_v1`.
Al primera vez se cargan datos de demo para que veas la app con información real.

Para limpiar todos los datos:
```javascript
localStorage.removeItem('flux_data_v1');
```

## Dependencias externas (CDN)

- [Chart.js 4.4.1](https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js)
- [DM Sans + DM Mono](https://fonts.google.com) (Google Fonts)

Ambas se cargan desde CDN. Para uso offline, descárgalas y reemplaza los links en `index.html`.

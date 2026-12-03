# Calculadora Avanzada
## Quinta actividad de ADSO

> Suite matemática y algorítmica interactiva que integra lógica computacional, álgebra cuadrática y precisión numérica. Cuatro módulos funcionales con pruebas automatizadas y visualizaciones en tiempo real, diseñada para evaluación técnica de fundamentos matemáticos en desarrollo de software.

---

## 📸 Vista Previa

---

![Vista previa de Johan7074](./assets/preview.png)

### Características

- **Módulo A — Simulador BairesDev:** Cuatro retos lógicos (probabilidad de dados, torneo round-robin, divisibilidad O(1), logística de transporte) con validación robusta de entrada y manejo de casos borde.
- **Módulo B — Motor Cuadrático & Gráfica:** Resolución numéricamente estable de ecuaciones *ax² + bx + c = 0* usando fórmula de **Citardauq/Muller** para evitar cancelación catastrófica; caso degenerado *a=0* como ecuación lineal; gráfica interactiva en **Canvas** con zoom, pan, tooltip de coordenadas, vértice y raíces destacadas en estética neón.
- **Módulo C — Detector de Secuencias:** Identificación automática de progresiones aritméticas, geométricas, cuadráticas (2º orden), **Fibonacci**, triangulares y diferencias progresivas; visualización de tablas de diferencias (Δ₁, Δ₂) y predicción del siguiente término; 10 presets cargados dinámicamente.
- **Módulo D — Suite de Pruebas Unitarias:** 15 pruebas automatizadas (7 funcionales + 8 **cascaritas numéricas**: overflow, underflow, *0.1+0.2*, no asociatividad, redondeo bancario, cancelación catastrófica, ecuación degenerada, comparación IEEE-754); reporte exportable a **HTML** con resumen y detalle por prueba.
- **Interfaz unificada:** Navegación por pestañas, atajos globales (`1-4`, `H`, `Enter`, `Esc`, `R`, `±`, `F`, flechas), *toast* visual de confirmación, tema fijo **negro profundo + rojo neón**, accesibilidad (*focus-visible*, *prefers-reduced-motion*).
- **Arquitectura modular:** **ES Modules** sin *build step*, separación clara de responsabilidades (`app.js` coordinador, `modules/` lógica pura), datos y estilos desacoplados.

---

## Estructura del proyecto

```text
5-Calculadora_Avanzada/
├── assets/
│   └── preview.png
├── css/
│   └── style.css          # Estética negro profundo + rojo neón, animaciones, grid, toast
├── js/
│   ├── app.js             # Coordinador principal: tabs, atajos, canvas, módulos A/B/C/D
│   └── modules/
│       ├── bairesdev.js   # Módulo A: 4 retos + validarEnteroPositivo (formato {ok,valor,error})
│       ├── cuadratica.js  # Módulo B: resolverCuadratica (Citardauq/Muller, a=0, tolerancia 1e-14)
│       ├── secuencias.js  # Módulo C: analizarSecuencia + PRESETS_SECUENCIAS (10 tipos)
│       └── test-suite.js  # Módulo D: 15 tests + generarReporteHTML exportable
├── index.html             # Estructura semántica, 4 tab-panes, formularios, canvas
├── README.md              # Esta documentación
├── .github/
│   └── workflows/
│       └── pages.yml      # Deploy automático a GitHub Pages
└── .gitignore
```

---

## Ejecución local

```bash
# Opción 1: Python 3
python -m http.server 8000

# Opción 2: Node.js (npx)
npx serve

# Opción 3: PHP
php -S localhost:8000
```

Abrir `http://localhost:8000` en el navegador.

---

## Atajos de teclado

| Tecla | Acción |
|-------|--------|
| `1` `2` `3` `4` | Cambiar a Módulo A / B / C / D |
| `H` | Abrir/cerrar ayuda |
| `Enter` | Ejecutar acción principal del módulo activo |
| `Esc` | Limpiar formularios y cerrar modales |
| `R` | Resetear vista canvas (Módulo B) |
| `+` / `-` | Zoom *in* / *out* canvas (Módulo B) |
| `F` | Pantalla completa canvas (Módulo B) |
| `↑ ↓ ← →` | Pan canvas (Módulo B) |
| `Tab` | Navegación accesible entre campos |

---

## Cascaritas numéricas cubiertas

1. **Cancelación catastrófica** — Fórmula Citardauq/Muller en `cuadratica.js` (test #8)
2. **Caso degenerado a=0** — Detección y resolución lineal sin división por cero (test #9)
3. **Comparación IEEE-754** — Tolerancia `Number.EPSILON` para porcentajes (test #10)
4. **Overflow/Underflow** — Detección de `Infinity` y subdesbordamiento a 0 (tests #11, #12)
5. **Precisión decimal** — `0.1 + 0.2 !== 0.3` resuelto con tolerancia relativa (test #13)
6. **No asociatividad** — Demostración `(1e20+1)-1e20 ≠ 1e20+(1-1e20)` (test #14)
7. **Redondeo bancario** — Comportamiento `toFixed` redondeo al par (test #15)

---

## Complejidad algorítmica

| Módulo | Operación | Complejidad | Notas |
|--------|-----------|-------------|-------|
| A | Probabilidad dados | O(1) | 36 iteraciones fijas |
| A | Torneo round-robin | O(1) | Fórmula cerrada *n(n-1)/2* |
| A | Divisibilidad | O(1) | `Math.floor((lim-1)/div)` |
| A | Logística viajes | O(1) | `Math.ceil(total/cap)` |
| B | Resolver cuadrática | O(1) | Citardauq, 1 *sqrt* |
| B | Dibujar parábola | O(n) | *n*=400 pasos fijos |
| C | Detectar secuencia | O(n) | Diferencias 1ª y 2ª |
| D | Suite completa | O(1) | 15 tests fijos |

---

## Despliegue

El proyecto está configurado para **deploy automático a GitHub Pages** vía GitHub Actions (`.github/workflows/pages.yml`). Cada push a `main` publica en:

**https://johan7074.github.io/5-Calculadora_Avanzada/**

---

## Autor

* **Johan7074** — [Perfil de GitHub](https://github.com/Johan7074)
/**
 * Aplicacion Principal - Integracion de Modulos y UI
 * Estética: Negro Profundo + Rojo Neón
 */

import { calcularProbabilidadDados, calcularPartidosTorneo, contarMultiplosMenores, calcularViajesMinimos } from "./modules/bairesdev.js";
import { resolverCuadratica, evaluarPolinomio } from "./modules/cuadratica.js";
import { analizarSecuencia, PRESETS_SECUENCIAS } from "./modules/secuencias.js";
import { ejecutarSuiteCompleta, generarReporteHTML } from "./modules/test-suite.js";

document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  initModuloA();
  initModuloB();
  initModuloC();
  initModuloD();
  initAtajos();
});

/* -------------------------------------------------------------
   NAVEGACION POR PESTAÑAS
------------------------------------------------------------- */
function initTabs() {
  const tabs = document.querySelectorAll(".nav-tab");
  const panes = document.querySelectorAll(".tab-pane");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      panes.forEach(p => p.classList.remove("active"));

      tab.classList.add("active");
      const targetId = tab.getAttribute("data-tab");
      const targetPane = document.getElementById(targetId);
      if (targetPane) {
        targetPane.classList.add("active");
      }
    });
  });
}

/* -------------------------------------------------------------
   ATAJOS DE TECLADO GLOBALES
   1-4: pestañas | H: ayuda | Enter: ejecutar | Esc: limpiar
   T: tema | R: reset canvas | +/-: zoom | F: fullscreen
   Flechas: pan canvas | Tab: navegación accesible
------------------------------------------------------------- */
function initAtajos() {
  // Toast visual para feedback de atajos
  function mostrarToast(mensaje) {
    const existing = document.querySelector(".atajo-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = "atajo-toast";
    toast.textContent = mensaje;
    toast.style.cssText = `
      position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%);
      background: var(--bg-card); border: 1px solid var(--neon-red);
      color: var(--neon-red); padding: 0.5rem 1rem; border-radius: 6px;
      font-family: var(--font-mono); font-size: 0.75rem;
      box-shadow: 0 0 16px rgba(255,0,51,0.3); z-index: 1000;
      animation: fade-in-up 0.2s ease-out;
    `;
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.opacity = "0"; setTimeout(() => toast.remove(), 200); }, 1200);
  }

  function getCanvasState() {
    const canvas = document.getElementById("parabola-canvas");
    if (!canvas) return null;
    // Acceder al viewState via closure en initModuloB
    return canvas.__viewState || null;
  }

  // Verifica si el usuario está editando un campo (input, textarea, select, contenteditable)
  // Usa tanto e.target como document.activeElement para máxima compatibilidad
  function estaEnCampoEditable(e) {
    const target = e.target;
    const active = document.activeElement;

    // Verificar target del evento
    if (target) {
      const tag = target.tagName?.toLowerCase();
      if (["input", "textarea", "select"].includes(tag)) return true;
      if (target.isContentEditable) return true;
    }

    // Verificar elemento activo (foco actual) - más confiable para edición
    if (active && active !== document.body && active !== document.documentElement) {
      const tag = active.tagName?.toLowerCase();
      if (["input", "textarea", "select"].includes(tag)) return true;
      if (active.isContentEditable) return true;
    }

    return false;
  }

  document.addEventListener("keydown", (e) => {
    const activePane = document.querySelector(".tab-pane.active");
    const isModuloB = activePane?.id === "tab-modulo-b";
    const canvas = document.getElementById("parabola-canvas");
    const viewState = canvas?.__viewState;

    // Si está en un campo editable, SIEMPRE permitir entrada normal (no interceptar teclas)
    // Esto evita que atajos como flechas, Enter, Escape, etc. bloqueen la edición en inputs
    const enInput = estaEnCampoEditable(e);
    if (enInput) {
      return; // Deja que el browser maneje la tecla normalmente
    }

    // Navegación por pestañas (1-4) - solo cuando NO está en input
    if (["1","2","3","4"].includes(e.key) && !enInput) {
      const tabs = ["tab-modulo-a","tab-modulo-b","tab-modulo-c","tab-modulo-d"];
      activarTab(tabs[parseInt(e.key)-1]);
      mostrarToast(`Pestaña ${e.key}: ${document.querySelector(`.nav-tab[data-tab="${tabs[parseInt(e.key)-1]}"]`)?.textContent}`);
      e.preventDefault();
      return;
    }

    switch (e.key.toLowerCase()) {
      case "enter":
        clickBotonActivo();
        mostrarToast("Ejecutar acción principal");
        break;

      case "escape":
        limpiarFormularios();
        mostrarToast("Formularios limpiados");
        break;

      // Atajos específicos Módulo B (Canvas)
      case "r":
        if (isModuloB && viewState) {
          viewState.scale = 1; viewState.offsetX = 0; viewState.offsetY = 0;
          const a = parseFloat(document.getElementById("coef-a").value);
          const b = parseFloat(document.getElementById("coef-b").value);
          const c = parseFloat(document.getElementById("coef-c").value);
          const res = resolverCuadratica(a, b, c);
          dibujarParabola(canvas, a, b, c, res, viewState);
          mostrarToast("Vista canvas reiniciada");
        }
        break;

      case "+":
      case "=":
        if (isModuloB && viewState) {
          viewState.scale = Math.min(5, viewState.scale * 1.2);
          const a = parseFloat(document.getElementById("coef-a").value);
          const b = parseFloat(document.getElementById("coef-b").value);
          const c = parseFloat(document.getElementById("coef-c").value);
          const res = resolverCuadratica(a, b, c);
          dibujarParabola(canvas, a, b, c, res, viewState);
          mostrarToast(`Zoom: ${(viewState.scale*100).toFixed(0)}%`);
        }
        break;

      case "-":
      case "_":
        if (isModuloB && viewState) {
          viewState.scale = Math.max(0.3, viewState.scale / 1.2);
          const a = parseFloat(document.getElementById("coef-a").value);
          const b = parseFloat(document.getElementById("coef-b").value);
          const c = parseFloat(document.getElementById("coef-c").value);
          const res = resolverCuadratica(a, b, c);
          dibujarParabola(canvas, a, b, c, res, viewState);
          mostrarToast(`Zoom: ${(viewState.scale*100).toFixed(0)}%`);
        }
        break;

      case "f":
        if (isModuloB && canvas) {
          if (document.fullscreenElement === canvas) {
            document.exitFullscreen();
            mostrarToast("Pantalla completa: desactivada");
          } else {
            canvas.requestFullscreen();
            mostrarToast("Pantalla completa: activada");
          }
        }
        break;

      // Pan con flechas en Módulo B
      case "arrowup":
      case "arrowdown":
      case "arrowleft":
      case "arrowright":
        if (isModuloB && viewState) {
          const step = 20 / viewState.scale;
          switch(e.key) {
            case "ArrowUp": viewState.offsetY += step; break;
            case "ArrowDown": viewState.offsetY -= step; break;
            case "ArrowLeft": viewState.offsetX += step; break;
            case "ArrowRight": viewState.offsetX -= step; break;
          }
          const a = parseFloat(document.getElementById("coef-a").value);
          const b = parseFloat(document.getElementById("coef-b").value);
          const c = parseFloat(document.getElementById("coef-c").value);
          const res = resolverCuadratica(a, b, c);
          dibujarParabola(canvas, a, b, c, res, viewState);
          e.preventDefault();
        }
        break;
    }
  });
}

function activarTab(tabId) {
  const tab = document.querySelector(`.nav-tab[data-tab="${tabId}"]`);
  if (tab) tab.click();
}

function clickBotonActivo() {
  const activePane = document.querySelector(".tab-pane.active");
  if (!activePane) return;

  const btn = activePane.querySelector("button.btn-primary, button.btn-success");
  if (btn) btn.click();
}

function limpiarFormularios() {
  const activePane = document.querySelector(".tab-pane.active");
  if (!activePane) return;

  // Limpiar result boxes
  activePane.querySelectorAll(".result-box, .solver-output").forEach(el => {
    if (el.classList.contains("result-box")) {
      el.innerHTML = "Esperando cálculo...";
    }
  });

  // Limpiar inputs de error
  activePane.querySelectorAll("input.error").forEach(el => el.classList.remove("error"));
}

/* -------------------------------------------------------------
   MODULO A: SIMULADOR BAIRESDEV
------------------------------------------------------------- */
function initModuloA() {
  // Helper: limpia error al escribir
  function limpiarErrorAlEscribir(input, resultBox) {
    input.addEventListener("input", () => {
      input.classList.remove("error");
      if (resultBox.innerHTML.includes("⚠")) {
        resultBox.innerHTML = "Esperando cálculo...";
      }
    });
  }

  // Helper: renderiza resultado o error
  function renderResultado(resultBox, input, ok, valor, error) {
    if (ok) {
      resultBox.innerHTML = valor;
      input.classList.remove("error");
    } else {
      resultBox.innerHTML = `<span style="color: var(--neon-red);">⚠ ${error}</span>`;
      input.classList.add("error");
    }
  }

  // ---------- Reto 1: Dados ----------
  const btnDados = document.getElementById("btn-calc-dados");
  const inputDados = document.getElementById("input-dados-suma");
  const resDados = document.getElementById("res-dados");
  limpiarErrorAlEscribir(inputDados, resDados);

  btnDados?.addEventListener("click", () => {
    const suma = parseInt(inputDados.value, 10);
    const res = calcularProbabilidadDados(suma);
    if (res.ok) {
      const v = res.valor;
      renderResultado(resDados, inputDados, true,
        `Suma Objetivo: <strong>${suma}</strong><br>` +
        `Casos Favorables: <strong>${v.casosFavorables} / ${v.casosTotales}</strong><br>` +
        `Probabilidad Decimal: <strong>${v.probabilidad.toFixed(4)}</strong><br>` +
        `Porcentaje: <strong>${v.porcentaje}</strong>`
      );
    } else {
      renderResultado(resDados, inputDados, false, null, res.error);
    }
  });

  // ---------- Reto 2: Torneo ----------
  const btnTorneo = document.getElementById("btn-calc-torneo");
  const inputTorneo = document.getElementById("input-torneo-equipos");
  const resTorneo = document.getElementById("res-torneo");
  limpiarErrorAlEscribir(inputTorneo, resTorneo);

  btnTorneo?.addEventListener("click", () => {
    const n = parseInt(inputTorneo.value, 10);
    const res = calcularPartidosTorneo(n);
    if (res.ok) {
      renderResultado(resTorneo, inputTorneo, true,
        `Equipos participantes: <strong>${n}</strong><br>` +
        `Partidos Totales C(${n}, 2): <strong>${res.valor} partidos</strong>`
      );
    } else {
      renderResultado(resTorneo, inputTorneo, false, null, res.error);
    }
  });

  // ---------- Reto 3: Divisores ----------
  const btnDiv = document.getElementById("btn-calc-div");
  const inputLimite = document.getElementById("input-div-limite");
  const inputDivisor = document.getElementById("input-div-divisor");
  const resDiv = document.getElementById("res-div");
  limpiarErrorAlEscribir(inputLimite, resDiv);
  limpiarErrorAlEscribir(inputDivisor, resDiv);

  btnDiv?.addEventListener("click", () => {
    const lim = parseInt(inputLimite.value, 10);
    const div = parseInt(inputDivisor.value, 10);
    const res = contarMultiplosMenores(lim, div);
    if (res.ok) {
      renderResultado(resDiv, inputLimite, true,
        `Enteros en el rango [1, ${lim - 1}] divisibles por ${div}:<br>` +
        `Total: <strong>${res.valor} números</strong> (Calculado en tiempo O(1))`
      );
      inputDivisor.classList.remove("error");
    } else {
      renderResultado(resDiv, inputLimite, false, null, res.error);
      // Marcar ambos inputs si hay error
      inputLimite.classList.add("error");
      inputDivisor.classList.add("error");
    }
  });

  // ---------- Reto 4: Botellas ----------
  const btnBotellas = document.getElementById("btn-calc-botellas");
  const inputTotal = document.getElementById("input-botellas-total");
  const inputCap = document.getElementById("input-botellas-cap");
  const resBotellas = document.getElementById("res-botellas");
  limpiarErrorAlEscribir(inputTotal, resBotellas);
  limpiarErrorAlEscribir(inputCap, resBotellas);

  btnBotellas?.addEventListener("click", () => {
    const tot = parseInt(inputTotal.value, 10);
    const cap = parseInt(inputCap.value, 10);
    const res = calcularViajesMinimos(tot, cap);
    if (res.ok) {
      renderResultado(resBotellas, inputTotal, true,
        `Botellas totales: <strong>${tot}</strong> (Capacidad por viaje: ${cap})<br>` +
        `Viajes requeridos: <strong>${res.valor} viajes</strong> (Función techo / ceil)`
      );
      inputCap.classList.remove("error");
    } else {
      renderResultado(resBotellas, inputTotal, false, null, res.error);
      inputTotal.classList.add("error");
      inputCap.classList.add("error");
    }
  });
}

/* -------------------------------------------------------------
   MODULO B: MOTOR CUADRATICO & CANVAS (ESTÉTICA NEÓN)
------------------------------------------------------------- */
function initModuloB() {
  const btnResolver = document.getElementById("btn-resolver-cuadratica");
  const inputA = document.getElementById("coef-a");
  const inputB = document.getElementById("coef-b");
  const inputC = document.getElementById("coef-c");

  const outEq = document.getElementById("out-eq");
  const outDelta = document.getElementById("out-delta");
  const outTipo = document.getElementById("out-tipo");
  const outVertice = document.getElementById("out-vertice");
  const outRaices = document.getElementById("out-raices");

  const canvas = document.getElementById("parabola-canvas");
  const wrapper = canvas.parentElement;

  // Estado del canvas interactivo
  let viewState = {
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    isDragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    hoverX: null,
    hoverY: null,
    showTooltip: false
  };
  // Exponer para atajos globales
  canvas.__viewState = viewState;

  // Tooltip element
  const tooltip = document.createElement("div");
  tooltip.className = "canvas-tooltip";
  tooltip.style.cssText = `
    position: absolute;
    pointer-events: none;
    background: rgba(3, 3, 3, 0.95);
    border: 1px solid var(--neon-red);
    border-radius: 6px;
    padding: 0.4rem 0.6rem;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    color: var(--neon-red);
    box-shadow: 0 0 12px rgba(255, 0, 51, 0.4);
    opacity: 0;
    transition: opacity 0.15s ease;
    z-index: 10;
    white-space: nowrap;
  `;
  wrapper.style.position = "relative";
  wrapper.appendChild(tooltip);

  function resolverYDibujar() {
    const a = parseFloat(inputA.value);
    const b = parseFloat(inputB.value);
    const c = parseFloat(inputC.value);

    // Validación básica
    if ([inputA, inputB, inputC].some(i => isNaN(parseFloat(i.value)))) {
      [inputA, inputB, inputC].forEach(i => { if (isNaN(parseFloat(i.value))) i.classList.add("error"); else i.classList.remove("error"); });
      return;
    }
    [inputA, inputB, inputC].forEach(i => i.classList.remove("error"));

    // Representación textual
    const signoB = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    const signoC = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
    outEq.textContent = `${a}x² ${signoB}x ${signoC} = 0`;

    const res = resolverCuadratica(a, b, c);

    outDelta.textContent = res.discriminante !== null && res.discriminante !== undefined
      ? res.discriminante.toExponential(4)
      : "N/A";
    outTipo.textContent = res.descripcion;

    if (res.vertice) {
      outVertice.textContent = `(${res.vertice.h.toFixed(2)}, ${res.vertice.k.toFixed(2)})`;
    } else {
      outVertice.textContent = "N/A (Línea o degenerada)";
    }

    if (res.tipo === "REALES_DISTINTAS") {
      outRaices.textContent = `x₁ = ${res.raices[0].toFixed(4)}, x₂ = ${res.raices[1].toFixed(4)}`;
    } else if (res.tipo === "RAIZ_DOBLE") {
      outRaices.textContent = `x = ${res.raices[0].toFixed(4)} (Doble)`;
    } else if (res.tipo === "COMPLEJAS_CONJUGADAS") {
      outRaices.textContent = `${res.raices[0].texto}, ${res.raices[1].texto}`;
    } else if (res.tipo === "LINEAL_DEGENERADA") {
      outRaices.textContent = `x = ${res.raices[0].toFixed(4)} (Solución única lineal)`;
    } else {
      outRaices.textContent = res.descripcion;
    }

    // Reset view on new equation
    viewState.scale = 1;
    viewState.offsetX = 0;
    viewState.offsetY = 0;

    dibujarParabola(canvas, a, b, c, res, viewState);
  }

  btnResolver?.addEventListener("click", resolverYDibujar);

  // --- Interactividad Canvas ---
  function getCanvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  function screenToMath(screenX, screenY, a, b, c, res, state) {
    const W = canvas.width;
    const H = canvas.height;

    // Base transform (same as dibujarParabola)
    const centroX = res.vertice ? res.vertice.h : 0;
    const centroY = res.vertice ? res.vertice.k : 0;
    const spanX = Math.max(Math.abs(centroX) * 2, 8);
    const minX = centroX - spanX;
    const maxX = centroX + spanX;
    const scaleX = W / (maxX - minX);
    const originCanvasX = (0 - minX) * scaleX;
    const originCanvasY = H / 2;
    const scaleY = H / 20;

    // Apply view state
    const effScaleX = scaleX * state.scale;
    const effScaleY = scaleY * 0.4 * state.scale;
    const effOriginX = originCanvasX + state.offsetX;
    const effOriginY = originCanvasY + state.offsetY;

    // Inverse transform
    const mathX = minX + (screenX - effOriginX) / effScaleX;
    const mathY = centroY - (screenY - effOriginY) / effScaleY;

    return { x: mathX, y: mathY };
  }

  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    viewState.scale = Math.max(0.3, Math.min(5, viewState.scale * zoomFactor));
    const res = resolverCuadratica(
      parseFloat(inputA.value),
      parseFloat(inputB.value),
      parseFloat(inputC.value)
    );
    dibujarParabola(canvas, parseFloat(inputA.value), parseFloat(inputB.value), parseFloat(inputC.value), res, viewState);
  }, { passive: false });

  canvas.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    const pt = getCanvasPoint(e);
    viewState.isDragging = true;
    viewState.lastMouseX = pt.x;
    viewState.lastMouseY = pt.y;
    canvas.style.cursor = "grabbing";
  });

  window.addEventListener("mousemove", (e) => {
    if (!viewState.isDragging) return;
    const pt = getCanvasPoint(e);
    const dx = pt.x - viewState.lastMouseX;
    const dy = pt.y - viewState.lastMouseY;
    viewState.offsetX += dx;
    viewState.offsetY += dy;
    viewState.lastMouseX = pt.x;
    viewState.lastMouseY = pt.y;

    const a = parseFloat(inputA.value);
    const b = parseFloat(inputB.value);
    const c = parseFloat(inputC.value);
    const res = resolverCuadratica(a, b, c);
    dibujarParabola(canvas, a, b, c, res, viewState);
  });

  window.addEventListener("mouseup", () => {
    if (viewState.isDragging) {
      viewState.isDragging = false;
      canvas.style.cursor = "crosshair";
    }
  });

  canvas.addEventListener("mousemove", (e) => {
    if (viewState.isDragging) return;
    const pt = getCanvasPoint(e);
    const a = parseFloat(inputA.value);
    const b = parseFloat(inputB.value);
    const c = parseFloat(inputC.value);
    const res = resolverCuadratica(a, b, c);
    const math = screenToMath(pt.x, pt.y, a, b, c, res, viewState);
    const fx = evaluarPolinomio(a, b, c, math.x);

    viewState.hoverX = math.x;
    viewState.hoverY = fx;
    viewState.showTooltip = true;

    tooltip.style.opacity = "1";
    tooltip.style.left = `${pt.x + 12}px`;
    tooltip.style.top = `${pt.y - 28}px`;
    tooltip.textContent = `x: ${math.x.toFixed(3)}  f(x): ${fx.toFixed(3)}`;
  });

  canvas.addEventListener("mouseleave", () => {
    viewState.showTooltip = false;
    tooltip.style.opacity = "0";
  });

  // Doble click para resetear vista
  canvas.addEventListener("dblclick", () => {
    viewState.scale = 1;
    viewState.offsetX = 0;
    viewState.offsetY = 0;
    const a = parseFloat(inputA.value);
    const b = parseFloat(inputB.value);
    const c = parseFloat(inputC.value);
    const res = resolverCuadratica(a, b, c);
    dibujarParabola(canvas, a, b, c, res, viewState);
  });

  // Chips de presets
  const chips = document.querySelectorAll(".presets-row .btn-chip[data-a]");
  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      inputA.value = chip.getAttribute("data-a");
      inputB.value = chip.getAttribute("data-b");
      inputC.value = chip.getAttribute("data-c");
      resolverYDibujar();
    });
  });

  // Ejecución inicial
  resolverYDibujar();
}

/**
 * Renderizado de ejes cartesianos y gráfica de f(x) = ax² + bx + c en Canvas
 * Estética: Solo negro, blanco y rojo neón
 * Con soporte para zoom, pan y tooltip
 */
function dibujarParabola(canvas, a, b, c, res, viewState = { scale: 1, offsetX: 0, offsetY: 0 }) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  // Colores: Solo negro, blanco, rojo neón
  const NEON_RED = "#ff0033";
  const NEON_RED_DIM = "rgba(255, 0, 51, 0.1)";
  const NEON_RED_GLOW = "rgba(255, 0, 51, 0.6)";
  const NEON_GREEN = "#00ff88";
  const WHITE = "#ffffff";
  const BG_DEEP = "#030303";

  // Limpiar fondo
  ctx.fillStyle = BG_DEEP;
  ctx.fillRect(0, 0, W, H);

  // Rango visible centrado en vértice h o 0
  const centroX = res.vertice ? res.vertice.h : 0;
  const centroY = res.vertice ? res.vertice.k : 0;
  const spanX = Math.max(Math.abs(centroX) * 2, 8);
  const minX = centroX - spanX;
  const maxX = centroX + spanX;

  // Escala base
  const scaleX = W / (maxX - minX);
  const originCanvasX = (0 - minX) * scaleX;
  const originCanvasY = H / 2;
  const scaleY = H / 20;

  // Aplicar view state (zoom/pan)
  const effScaleX = scaleX * viewState.scale;
  const effScaleY = scaleY * 0.4 * viewState.scale;
  const effOriginX = originCanvasX + viewState.offsetX;
  const effOriginY = originCanvasY + viewState.offsetY;

  function toScreen(x, y) {
    return {
      sx: (x - minX) * effScaleX + viewState.offsetX + (originCanvasX - (0 - minX) * scaleX),
      sy: effOriginY - (y - centroY) * effScaleY
    };
  }

  // Calcular límites visibles en coordenadas matemáticas (inverso de toScreen)
  // toScreen: sy = effOriginY - (y - centroY) * effScaleY
  // => y = centroY - (sy - effOriginY) / effScaleY
  // effOriginY = originCanvasY + viewState.offsetY = H/2 + viewState.offsetY
  const visibleMinX = minX + (-viewState.offsetX) / effScaleX;
  const visibleMaxX = minX + (W - viewState.offsetX) / effScaleX;
  const visibleMaxY = centroY + effOriginY / effScaleY;      // sy=0 (arriba pantalla)
  const visibleMinY = centroY - (H - effOriginY) / effScaleY; // sy=H (abajo pantalla)

  // Grid cartesiano blanco visible - adaptado al zoom
  const GRID_COLOR = "rgba(255, 255, 255, 0.12)";
  const GRID_COLOR_STRONG = "rgba(255, 255, 255, 0.25)";
  ctx.lineWidth = 0.5 / viewState.scale;

  // Espaciado del grid dinámico según zoom
  const baseGridStep = 1;
  const gridStepX = baseGridStep * Math.max(1, Math.pow(2, Math.floor(Math.log2(1 / viewState.scale))));

  // Para Y: el escalado visual es 0.4x (effScaleY = effScaleX * 0.4 aprox)
  // Para que el espaciado VISUAL coincida con X: gridStepY * 0.4 = gridStepX
  // => gridStepY = gridStepX / 0.4 = gridStepX * 2.5
  // Pero queremos pasos "bonitos" (1, 2, 5, 10...) para las etiquetas
  const idealStepY = gridStepX * 2.5;
  const niceSteps = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
  const gridStepY = niceSteps.find(s => s >= idealStepY) || niceSteps[niceSteps.length - 1];

  // Líneas verticales del grid
  const startX = Math.floor(visibleMinX / gridStepX) * gridStepX;
  for (let x = startX; x <= visibleMaxX; x += gridStepX) {
    const pt = toScreen(x, 0);
    // Línea más fuerte en x=0 (eje Y)
    if (x === 0) {
      ctx.strokeStyle = GRID_COLOR_STRONG;
      ctx.lineWidth = 1 / viewState.scale;
    } else {
      ctx.strokeStyle = GRID_COLOR;
      ctx.lineWidth = 0.5 / viewState.scale;
    }
    ctx.beginPath();
    ctx.moveTo(pt.sx, 0);
    ctx.lineTo(pt.sx, H);
    ctx.stroke();
  }

  // Líneas horizontales del grid
  const startY = Math.floor(visibleMinY / gridStepY) * gridStepY;
  for (let y = startY; y <= visibleMaxY; y += gridStepY) {
    const pt = toScreen(0, y);
    // Línea más fuerte en y=0 (eje X)
    if (y === 0) {
      ctx.strokeStyle = GRID_COLOR_STRONG;
      ctx.lineWidth = 1 / viewState.scale;
    } else {
      ctx.strokeStyle = GRID_COLOR;
      ctx.lineWidth = 0.5 / viewState.scale;
    }
    ctx.beginPath();
    ctx.moveTo(0, pt.sy);
    ctx.lineTo(W, pt.sy);
    ctx.stroke();
  }

  // Ejes X e Y - Blanco puro (más visible)
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 6;

  // Eje X (y=0)
  const yZero = toScreen(0, 0).sy;
  if (yZero >= 0 && yZero <= H) {
    ctx.beginPath();
    ctx.moveTo(0, yZero);
    ctx.lineTo(W, yZero);
    ctx.stroke();
  }
  // Eje Y (x=0)
  const xZero = toScreen(0, 0).sx;
  if (xZero >= 0 && xZero <= W) {
    ctx.beginPath();
    ctx.moveTo(xZero, 0);
    ctx.lineTo(xZero, H);
    ctx.stroke();
  }

  ctx.shadowBlur = 0;

  // Etiquetas de ejes - Blancas
  ctx.fillStyle = "#ffffff";
  ctx.font = "10px var(--font-mono)";
  ctx.textBaseline = "middle";

  // Marcas en eje X (abajo del eje)
  ctx.textAlign = "center";
  for (let x = startX; x <= visibleMaxX; x += gridStepX) {
    if (x === 0) continue;
    const pt = toScreen(x, 0);
    if (pt.sx >= 0 && pt.sx <= W) {
      // Posición Y: un poco abajo del eje X
      const labelY = (yZero >= 0 && yZero <= H) ? yZero + 16 : H - 8;
      ctx.fillText(x.toString(), pt.sx, labelY);
    }
  }

  // Marcas en eje Y - Junto a la línea del eje Y (x=0 en coordenadas matemáticas)
  // xZero es la posición en pantalla del eje Y
  const yAxisVisible = xZero >= 0 && xZero <= W;

  if (yAxisVisible) {
    // Eje Y visible: etiquetas a la izquierda de la línea del eje
    ctx.textAlign = "right";
    const yLabelX = xZero - 8; // 8px a la izquierda del eje Y

    for (let y = startY; y <= visibleMaxY; y += gridStepY) {
      if (y === 0) continue;
      const pt = toScreen(0, y);
      if (pt.sy >= 10 && pt.sy <= H - 10) {
        ctx.fillText(y.toString(), yLabelX, pt.sy);
      }
    }
  } else {
    // Eje Y fuera de pantalla: etiquetas en el borde más cercano (izquierdo o derecho)
    ctx.textAlign = xZero < 0 ? "left" : "right";
    const yLabelX = xZero < 0 ? 18 : W - 18;

    for (let y = startY; y <= visibleMaxY; y += gridStepY) {
      if (y === 0) continue;
      const pt = toScreen(0, y);
      if (pt.sy >= 10 && pt.sy <= H - 10) {
        ctx.fillText(y.toString(), yLabelX, pt.sy);
      }
    }
  }

  // Curva de la Parábola - Blanco con glow rojo
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = NEON_RED;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  let first = true;

  const steps = 400;
  const dx = (visibleMaxX - visibleMinX) / steps;
  for (let x = visibleMinX; x <= visibleMaxX; x += dx) {
    const y = evaluarPolinomio(a, b, c, x);
    // Clip extreme values
    if (!Number.isFinite(y) || Math.abs(y) > 1e6) {
      if (!first) { first = true; continue; }
    }
    const pt = toScreen(x, y);
    if (first) {
      ctx.moveTo(pt.sx, pt.sy);
      first = false;
    } else {
      ctx.lineTo(pt.sx, pt.sy);
    }
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Marcar Vértice - Verde neón con pulso
  if (res.vertice) {
    const ptV = toScreen(res.vertice.h, res.vertice.k);
    if (ptV.sx >= -20 && ptV.sx <= W + 20 && ptV.sy >= -20 && ptV.sy <= H + 20) {
      const pulse = (Math.sin(Date.now() / 300) + 1) / 2; // 0 a 1
      const r = Math.max(4, (5 + pulse * 3) * viewState.scale);
      ctx.fillStyle = NEON_GREEN;
      ctx.shadowColor = NEON_GREEN;
      ctx.shadowBlur = 12 + pulse * 8;
      ctx.beginPath();
      ctx.arc(ptV.sx, ptV.sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Label vértice
      ctx.fillStyle = NEON_GREEN;
      ctx.font = "11px var(--font-mono)";
      ctx.textAlign = "left";
      ctx.fillText(`V(${res.vertice.h.toFixed(2)}, ${res.vertice.k.toFixed(2)})`, ptV.sx + r + 4, ptV.sy + 4);
    }
  }

  // Marcar Raíces Reales - Rojo neón
  if (res.tipo === "REALES_DISTINTAS" || res.tipo === "RAIZ_DOBLE") {
    res.raices.forEach((r, i) => {
      const ptR = toScreen(r, 0);
      if (ptR.sx >= -20 && ptR.sx <= W + 20 && ptR.sy >= -20 && ptR.sy <= H + 20) {
        const rSize = Math.max(4, 6 * viewState.scale);
        ctx.fillStyle = NEON_RED;
        ctx.shadowColor = NEON_RED;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(ptR.sx, ptR.sy, rSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Label raíz
        ctx.fillStyle = NEON_RED;
        ctx.font = "11px var(--font-mono)";
        ctx.textAlign = "left";
        ctx.fillText(`x${res.tipo === "RAIZ_DOBLE" ? "" : i + 1}=${r.toFixed(3)}`, ptR.sx + rSize + 4, ptR.sy - 4);
      }
    });
  }

  // Tooltip hover point
  if (viewState.showTooltip && viewState.hoverX !== null) {
    const ptH = toScreen(viewState.hoverX, viewState.hoverY);
    if (ptH.sx >= 0 && ptH.sx <= W && ptH.sy >= 0 && ptH.sy <= H) {
      ctx.fillStyle = NEON_RED;
      ctx.shadowColor = NEON_RED;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(ptH.sx, ptH.sy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
}

/* -------------------------------------------------------------
   MODULO C: DETECTOR DE SECUENCIAS (con visualizador diferencias)
------------------------------------------------------------- */
function initModuloC() {
  const btnSecuencia = document.getElementById("btn-analizar-secuencia");
  const inputSec = document.getElementById("input-secuencia");
  const resSec = document.getElementById("res-secuencia");

  // Poblar presets desde modulo
  const presetsRow = document.querySelector("#tab-modulo-c .presets-row");
  if (presetsRow) {
    presetsRow.innerHTML = `<span>Presets:</span>`;
    PRESETS_SECUENCIAS.forEach(p => {
      const btn = document.createElement("button");
      btn.className = "btn-chip";
      btn.setAttribute("data-seq", p.seq);
      btn.textContent = p.nombre;
      presetsRow.appendChild(btn);
    });
  }

  function renderDiferencias(d1, d2) {
    if (!d1 || d1.length === 0) return "";
    let html = `<div style="margin-top:0.75rem;font-size:0.8rem;font-family:var(--font-mono);">
      <div style="color:var(--neon-cyan);margin-bottom:0.25rem;">Diferencias 1ª (Δ₁):</div>
      <div style="color:var(--text-main);margin-bottom:0.5rem;">[${d1.map(v => v.toFixed(2)).join(", ")}]</div>`;
    if (d2 && d2.length > 0) {
      html += `<div style="color:var(--neon-green);margin-bottom:0.25rem;">Diferencias 2ª (Δ₂):</div>
        <div style="color:var(--text-main);">[${d2.map(v => v.toFixed(2)).join(", ")}]</div>`;
    }
    html += `</div>`;
    return html;
  }

  function analizar() {
    try {
      const raw = inputSec.value.split(",").map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
      if (raw.length < 3) {
        throw new Error("Por favor introduce al menos 3 números válidos separados por comas.");
      }
      const res = analizarSecuencia(raw);
      const diffHtml = renderDiferencias(res.d1, res.d2);
      resSec.innerHTML = `Secuencia ingresada: <strong>[${raw.join(", ")}]</strong><br>` +
                         `Patrón detectado: <strong style="color: var(--neon-cyan);">${res.tipo}</strong><br>` +
                         `Descripción: <strong>${res.descripcion}</strong><br>` +
                         diffHtml +
                         (res.siguienteTermino !== null
                           ? `Próximo Número: <strong style="color: var(--neon-green); font-size: 1.15rem;">${res.siguienteTermino}</strong>`
                           : `<span style="color: var(--neon-red);">No fue posible predecir con reglas elementales.</span>`);
      inputSec.classList.remove("error");
    } catch (e) {
      resSec.innerHTML = `<span style="color: var(--neon-red);">${e.message}</span>`;
      inputSec.classList.add("error");
    }
  }

  btnSecuencia?.addEventListener("click", analizar);

  const chips = document.querySelectorAll("#tab-modulo-c .presets-row .btn-chip[data-seq]");
  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      inputSec.value = chip.getAttribute("data-seq");
      analizar();
    });
  });
}

/* -------------------------------------------------------------
   MODULO D: SUITE DE PRUEBAS UNITARIAS (15 tests + exportar HTML)
------------------------------------------------------------- */
function initModuloD() {
  const btnRun = document.getElementById("btn-run-all-tests");
  const btnExport = document.getElementById("btn-export-report");
  const tableBody = document.getElementById("test-results-body");
  const summaryBadges = document.getElementById("test-summary-badges");

  // Crear boton exportar si no existe
  if (!btnExport && btnRun) {
    const btnExp = document.createElement("button");
    btnExp.id = "btn-export-report";
    btnExp.className = "btn btn-primary";
    btnExp.style.width = "auto";
    btnExp.style.marginLeft = "1rem";
    btnExp.textContent = "Exportar Reporte HTML";
    btnRun.parentElement.appendChild(btnExp);
  }

  btnRun?.addEventListener("click", () => {
    const suite = ejecutarSuiteCompleta();

    tableBody.innerHTML = "";
    suite.resultados.forEach(r => {
      const tr = document.createElement("tr");

      const catBadge = r.esCascarita
        ? `<span class="tag-cat trap">${r.categoria}</span>`
        : `<span class="tag-cat">${r.categoria}</span>`;

      const statusBadge = r.pass
        ? `<span class="badge-pass">✔ PASS</span>`
        : `<span class="badge-fail">✖ FAIL</span>`;

      tr.innerHTML = `
        <td style="font-family: var(--font-mono); font-weight: bold;">#${r.id}</td>
        <td><strong>${r.nombre}</strong></td>
        <td>${catBadge}</td>
        <td>${statusBadge}</td>
        <td style="font-family: var(--font-mono); font-size: 0.82rem; color: var(--text-muted);">${r.detalle}</td>
      `;
      tableBody.appendChild(tr);
    });

    const cascaritaText = suite.cascaritas > 0
      ? ` • Cascaritas: ${suite.cascaritasOk}/${suite.cascaritas}`
      : "";

    if (suite.todosAprobados) {
      summaryBadges.innerHTML = `<span class="badge-status pass">✔ ${suite.pasados}/${suite.total} PRUEBAS SUPERADAS${cascaritaText}</span>`;
    } else {
      summaryBadges.innerHTML = `<span class="badge-status fail">✖ ${suite.fallados} FALLADA(S) • ${suite.pasados}/${suite.total} PASS${cascaritaText}</span>`;
    }
  });

  const btnExp = document.getElementById("btn-export-report");
  btnExp?.addEventListener("click", () => {
    const suite = ejecutarSuiteCompleta();
    const html = generarReporteHTML(suite);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reporte-pruebas-${new Date().toISOString().slice(0,10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
  });
}
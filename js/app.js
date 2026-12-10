/**
 * Aplicacion Principal - Integracion de Modulos y UI
 * Estética: Negro Profundo + Rojo Neón
 */

import {
  calcularProbabilidadDados,
  calcularPartidosTorneo,
  contarMultiplosMenores,
  calcularViajesMinimos,
  calcularEdadFuturaPablo,
  calcularPesoRecipienteVacio,
  calcularDiferenciaIngresoDolares,
  calcularPorcentajeAumento,
  calcularAhorroAlContado,
  detectarElementoIntruso,
  calcularDimensionesRectangulo,
  calcularMCDyMCM
} from "./modules/bairesdev.js";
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

    // Navegación entre módulos con flechas IZQUIERDA/DERECHA (global, excepto en inputs)
    if (["ArrowLeft", "ArrowRight"].includes(e.key) && !enInput) {
      const tabs = ["tab-modulo-a","tab-modulo-b","tab-modulo-c","tab-modulo-d"];
      const activeIdx = tabs.indexOf(activePane?.id);
      if (activeIdx !== -1) {
        let newIdx = activeIdx;
        if (e.key === "ArrowLeft") newIdx = (activeIdx - 1 + tabs.length) % tabs.length;
        if (e.key === "ArrowRight") newIdx = (activeIdx + 1) % tabs.length;
        activarTab(tabs[newIdx]);
        const tabName = document.querySelector(`.nav-tab[data-tab="${tabs[newIdx]}"]`)?.textContent;
        mostrarToast(`Módulo: ${tabName}`);
        e.preventDefault();
        return;
      }
    }

    switch (e.key.toLowerCase()) {
      case "enter":
        clickBotonActivo();
        mostrarToast("Ejecutar acción principal");
        break;

      case "escape":
        // ESC: volver al Módulo A (inicio)
        activarTab("tab-modulo-a");
        mostrarToast("Inicio: Módulo A - Retos Lógicos BairesDev");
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

  // ---------- Reto 5: Edades Relativas ----------
  const btnEdad = document.getElementById("btn-calc-edad");
  const inputEdadPablo = document.getElementById("input-edad-pablo");
  const inputEdadK = document.getElementById("input-edad-k");
  const inputEdadM = document.getElementById("input-edad-m");
  const resEdad = document.getElementById("res-edad");
  limpiarErrorAlEscribir(inputEdadPablo, resEdad);
  limpiarErrorAlEscribir(inputEdadK, resEdad);
  limpiarErrorAlEscribir(inputEdadM, resEdad);

  btnEdad?.addEventListener("click", () => {
    const edad = parseInt(inputEdadPablo.value, 10);
    const k = parseInt(inputEdadK.value, 10);
    const m = parseInt(inputEdadM.value, 10);
    const res = calcularEdadFuturaPablo(edad, k, m);
    if (res.ok) {
      const edadHermana = edad / k;
      const t = res.valor - edad;
      renderResultado(resEdad, inputEdadPablo, true,
        `Edad actual Pablo: <strong>${edad}</strong> (Hermana: ${edadHermana})<br>` +
        `Razón actual: <strong>${k}x</strong> → Razón objetivo: <strong>${m}x</strong><br>` +
        `En <strong>${t} años</strong>, Pablo tendrá <strong>${res.valor} años</strong> (Hermana: ${edadHermana + t})`
      );
      inputEdadK.classList.remove("error");
      inputEdadM.classList.remove("error");
    } else {
      renderResultado(resEdad, inputEdadPablo, false, null, res.error);
      inputEdadPablo.classList.add("error");
      inputEdadK.classList.add("error");
      inputEdadM.classList.add("error");
    }
  });

  // ---------- Reto 6: Recipiente y Contenido ----------
  const btnRecipiente = document.getElementById("btn-calc-recipiente");
  const inputRecLleno = document.getElementById("input-rec-lleno");
  const inputRecParcial = document.getElementById("input-rec-parcial");
  const inputRecFraccion = document.getElementById("input-rec-fraccion");
  const resRecipiente = document.getElementById("res-recipiente");
  limpiarErrorAlEscribir(inputRecLleno, resRecipiente);
  limpiarErrorAlEscribir(inputRecParcial, resRecipiente);
  limpiarErrorAlEscribir(inputRecFraccion, resRecipiente);

  btnRecipiente?.addEventListener("click", () => {
    const lleno = parseFloat(inputRecLleno.value);
    const parcial = parseFloat(inputRecParcial.value);
    const frac = parseFloat(inputRecFraccion.value);
    const res = calcularPesoRecipienteVacio(lleno, parcial, frac);
    if (res.ok) {
      const contenido = lleno - res.valor;
      renderResultado(resRecipiente, inputRecLleno, true,
        `Peso lleno: <strong>${lleno}g</strong> | Peso al ${(frac*100).toFixed(0)}%: <strong>${parcial}g</strong><br>` +
        `Contenido total: <strong>${contenido.toFixed(2)}g</strong><br>` +
        `Peso recipiente vacío: <strong>${res.valor}g</strong>`
      );
      inputRecParcial.classList.remove("error");
      inputRecFraccion.classList.remove("error");
    } else {
      renderResultado(resRecipiente, inputRecLleno, false, null, res.error);
      inputRecLleno.classList.add("error");
      inputRecParcial.classList.add("error");
      inputRecFraccion.classList.add("error");
    }
  });

  // ---------- Reto 7: Ingreso por Elasticidad ----------
  const btnIngreso = document.getElementById("btn-calc-ingreso");
  const inputIngQ1 = document.getElementById("input-ing-q1");
  const inputIngP1 = document.getElementById("input-ing-p1");
  const inputIngQ2 = document.getElementById("input-ing-q2");
  const inputIngP2 = document.getElementById("input-ing-p2");
  const resIngreso = document.getElementById("res-ingreso");
  limpiarErrorAlEscribir(inputIngQ1, resIngreso);
  limpiarErrorAlEscribir(inputIngP1, resIngreso);
  limpiarErrorAlEscribir(inputIngQ2, resIngreso);
  limpiarErrorAlEscribir(inputIngP2, resIngreso);

  btnIngreso?.addEventListener("click", () => {
    const q1 = parseInt(inputIngQ1.value, 10);
    const p1 = parseInt(inputIngP1.value, 10);
    const q2 = parseInt(inputIngQ2.value, 10);
    const p2 = parseInt(inputIngP2.value, 10);
    const res = calcularDiferenciaIngresoDolares(q1, p1, q2, p2);
    if (res.ok) {
      const v = res.valor;
      const signo = v.diferenciaDolares >= 0 ? "+" : "";
      renderResultado(resIngreso, inputIngQ1, true,
        `Periodo 1: <strong>${q1}</strong> uds × <strong>${p1}¢</strong> = <strong>${v.ingreso1Centavos}¢</strong> ($${(v.ingreso1Centavos/100).toFixed(2)})<br>` +
        `Periodo 2: <strong>${q2}</strong> uds × <strong>${p2}¢</strong> = <strong>${v.ingreso2Centavos}¢</strong> ($${(v.ingreso2Centavos/100).toFixed(2)})<br>` +
        `Diferencia neta: <strong style="color: ${v.diferenciaDolares >= 0 ? 'var(--neon-green)' : 'var(--neon-red)'}">${signo}$${v.diferenciaDolares.toFixed(2)}</strong> (${signo}${v.diferenciaCentavos}¢)`
      );
      inputIngP1.classList.remove("error");
      inputIngQ2.classList.remove("error");
      inputIngP2.classList.remove("error");
    } else {
      renderResultado(resIngreso, inputIngQ1, false, null, res.error);
      inputIngQ1.classList.add("error");
      inputIngP1.classList.add("error");
      inputIngQ2.classList.add("error");
      inputIngP2.classList.add("error");
    }
  });

  // ---------- Reto 8: Porcentaje de Aumento ----------
  const btnPorcentaje = document.getElementById("btn-calc-porcentaje");
  const inputPctV1 = document.getElementById("input-pct-v1");
  const inputPctV2 = document.getElementById("input-pct-v2");
  const resPorcentaje = document.getElementById("res-porcentaje");
  limpiarErrorAlEscribir(inputPctV1, resPorcentaje);
  limpiarErrorAlEscribir(inputPctV2, resPorcentaje);

  btnPorcentaje?.addEventListener("click", () => {
    const v1 = parseFloat(inputPctV1.value);
    const v2 = parseFloat(inputPctV2.value);
    const res = calcularPorcentajeAumento(v1, v2);
    if (res.ok) {
      const tipo = res.valor >= 0 ? "Aumento" : "Disminución";
      const color = res.valor >= 0 ? "var(--neon-green)" : "var(--neon-red)";
      renderResultado(resPorcentaje, inputPctV1, true,
        `Valor inicial: <strong>${v1}</strong> → Valor final: <strong>${v2}</strong><br>` +
        `${tipo}: <strong style="color: ${color}">${res.valor >= 0 ? '+' : ''}${res.valor.toFixed(2)}%</strong>`
      );
      inputPctV2.classList.remove("error");
    } else {
      renderResultado(resPorcentaje, inputPctV1, false, null, res.error);
      inputPctV1.classList.add("error");
      inputPctV2.classList.add("error");
    }
  });

  // ---------- Reto 9: Cuotas vs Contado ----------
  const btnCuotas = document.getElementById("btn-calc-cuotas");
  const inputCuotasN = document.getElementById("input-cuotas-n");
  const inputCuotasMonto = document.getElementById("input-cuotas-monto");
  const inputCuotasContado = document.getElementById("input-cuotas-contado");
  const resCuotas = document.getElementById("res-cuotas");
  limpiarErrorAlEscribir(inputCuotasN, resCuotas);
  limpiarErrorAlEscribir(inputCuotasMonto, resCuotas);
  limpiarErrorAlEscribir(inputCuotasContado, resCuotas);

  btnCuotas?.addEventListener("click", () => {
    const n = parseInt(inputCuotasN.value, 10);
    const monto = parseFloat(inputCuotasMonto.value);
    const contado = parseFloat(inputCuotasContado.value);
    const res = calcularAhorroAlContado(n, monto, contado);
    if (res.ok) {
      const v = res.valor;
      const conviene = v.ahorro > 0 ? "Conviene CONTADO" : (v.ahorro < 0 ? "Conviene CUOTAS" : "DA IGUAL");
      const color = v.ahorro > 0 ? "var(--neon-green)" : (v.ahorro < 0 ? "var(--neon-red)" : "var(--neon-cyan)");
      renderResultado(resCuotas, inputCuotasN, true,
        `Total financiado: <strong>${n}</strong> cuotas × <strong>${monto}</strong> = <strong>${v.totalFinanciado}</strong><br>` +
        `Precio contado: <strong>${v.precioContado}</strong><br>` +
        `Ahorro al contado: <strong style="color: ${color}">${v.ahorro >= 0 ? '+' : ''}${v.ahorro.toFixed(2)}</strong> → <strong style="color: ${color}">${conviene}</strong>`
      );
      inputCuotasMonto.classList.remove("error");
      inputCuotasContado.classList.remove("error");
    } else {
      renderResultado(resCuotas, inputCuotasN, false, null, res.error);
      inputCuotasN.classList.add("error");
      inputCuotasMonto.classList.add("error");
      inputCuotasContado.classList.add("error");
    }
  });

  // ---------- Reto 10: Elemento Intruso ----------
  const btnIntruso = document.getElementById("btn-calc-intruso");
  const inputIntrusoLista = document.getElementById("input-intruso-lista");
  const inputIntrusoDiv = document.getElementById("input-intruso-div");
  const resIntruso = document.getElementById("res-intruso");
  limpiarErrorAlEscribir(inputIntrusoLista, resIntruso);
  limpiarErrorAlEscribir(inputIntrusoDiv, resIntruso);

  btnIntruso?.addEventListener("click", () => {
    const listaStr = inputIntrusoLista.value.trim();
    const divisor = parseInt(inputIntrusoDiv.value, 10);
    const numeros = listaStr.split(",").map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
    if (numeros.length === 0) {
      renderResultado(resIntruso, inputIntrusoLista, false, null, "Ingresa al menos un número válido");
      inputIntrusoLista.classList.add("error");
      return;
    }
    const res = detectarElementoIntruso(numeros, divisor);
    if (res.ok) {
      renderResultado(resIntruso, inputIntrusoLista, true,
        `Lista: <strong>[${numeros.join(", ")}]</strong> | Divisor: <strong>${divisor}</strong><br>` +
        `Elemento intruso (no divisible): <strong style="color: var(--neon-red)">${res.valor}</strong>`
      );
      inputIntrusoDiv.classList.remove("error");
    } else {
      renderResultado(resIntruso, inputIntrusoLista, false, null, res.error);
      inputIntrusoLista.classList.add("error");
      inputIntrusoDiv.classList.add("error");
    }
  });

  // ---------- Reto 11: Dimensiones Rectangulares ----------
  const btnRect = document.getElementById("btn-calc-rect");
  const inputRectPer = document.getElementById("input-rect-per");
  const inputRectArea = document.getElementById("input-rect-area");
  const resRect = document.getElementById("res-rect");
  limpiarErrorAlEscribir(inputRectPer, resRect);
  limpiarErrorAlEscribir(inputRectArea, resRect);

  btnRect?.addEventListener("click", () => {
    const per = parseFloat(inputRectPer.value);
    const area = parseFloat(inputRectArea.value);
    const res = calcularDimensionesRectangulo(per, area);
    if (res.ok) {
      const v = res.valor;
      renderResultado(resRect, inputRectPer, true,
        `Perímetro: <strong>${per}</strong> → Semiperímetro: <strong>${per/2}</strong><br>` +
        `Área: <strong>${area}</strong><br>` +
        `Largo: <strong>${v.largo}</strong> | Ancho: <strong>${v.ancho}</strong><br>` +
        `Verificación: 2×(${v.largo}+${v.ancho})=${2*(v.largo+v.ancho)} ✓ | ${v.largo}×${v.ancho}=${(v.largo*v.ancho).toFixed(2)} ✓`
      );
      inputRectArea.classList.remove("error");
    } else {
      renderResultado(resRect, inputRectPer, false, null, res.error);
      inputRectPer.classList.add("error");
      inputRectArea.classList.add("error");
    }
  });

  // ---------- Reto 12: MCD y MCM ----------
  const btnMCD = document.getElementById("btn-calc-mcd");
  const inputMCDa = document.getElementById("input-mcd-a");
  const inputMCDb = document.getElementById("input-mcd-b");
  const resMCD = document.getElementById("res-mcd");
  limpiarErrorAlEscribir(inputMCDa, resMCD);
  limpiarErrorAlEscribir(inputMCDb, resMCD);

  btnMCD?.addEventListener("click", () => {
    const a = parseInt(inputMCDa.value, 10);
    const b = parseInt(inputMCDb.value, 10);
    const res = calcularMCDyMCM(a, b);
    if (res.ok) {
      const v = res.valor;
      renderResultado(resMCD, inputMCDa, true,
        `Números: <strong>${a}</strong> y <strong>${b}</strong><br>` +
        `MCD (Euclides): <strong>${v.mcd}</strong><br>` +
        `MCM = |a×b|/MCD: <strong>${v.mcm}</strong><br>` +
        `Verificación: ${v.mcd} × ${v.mcm} = ${v.mcd * v.mcm} = ${a} × ${b} = ${a*b} ✓`
      );
      inputMCDb.classList.remove("error");
    } else {
      renderResultado(resMCD, inputMCDa, false, null, res.error);
      inputMCDa.classList.add("error");
      inputMCDb.classList.add("error");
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

      const catClass = r.esCascarita ? "tag-cat trap" : "tag-cat";
      const catStyle = 'style="display:block;width:100%;max-width:100%;text-align:center;box-sizing:border-box;margin:0 auto;"';
      const catBadge = `<span class="${catClass}" ${catStyle}>${r.categoria}</span>`;

      const statusBadge = r.pass
        ? `<span class="badge-pass">✔ PASS</span>`
        : `<span class="badge-fail">✖ FAIL</span>`;

      tr.innerHTML = `
        <td style="font-family: var(--font-mono); font-weight: bold;">#${r.id}</td>
        <td><strong>${r.nombre}</strong></td>
        <td style="width:140px;min-width:140px;max-width:140px;text-align:center;padding:0.5rem 0.25rem;background:var(--bg-input);">${catBadge}</td>
        <td style="width:90px;min-width:90px;max-width:90px;text-align:center;padding:0.5rem;">${statusBadge}</td>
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
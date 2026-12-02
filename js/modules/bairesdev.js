/**
 * Modulo A: Retos Logicos BairesDev
 * Funciones para simulacion de problemas de combinatoria, divisibilidad y logistica.
 * Nuevo formato: {ok: boolean, valor?: any, error?: string}
 */

/**
 * Valida que un valor sea entero positivo finito
 * @returns {string|null} Mensaje de error o null si es válido
 */
function validarEnteroPositivo(valor, nombreCampo, { permiteCero = false, minimo, maximo } = {}) {
  // Tipos inválidos
  if (typeof valor !== "number" || !Number.isFinite(valor)) {
    return `${nombreCampo}: debe ser un número finito (recibido: ${typeof valor === "number" ? valor : typeof valor})`;
  }
  // NaN check
  if (Number.isNaN(valor)) {
    return `${nombreCampo}: no puede ser NaN`;
  }
  // Entero estricto
  if (!Number.isInteger(valor)) {
    return `${nombreCampo}: debe ser un entero (recibido: ${valor})`;
  }
  // Rango
  if (!permiteCero && valor <= 0) {
    return `${nombreCampo}: debe ser mayor a 0`;
  }
  if (permiteCero && valor < 0) {
    return `${nombreCampo}: no puede ser negativo`;
  }
  if (minimo !== undefined && valor < minimo) {
    return `${nombreCampo}: mínimo permitido es ${minimo}`;
  }
  if (maximo !== undefined && valor > maximo) {
    return `${nombreCampo}: máximo permitido es ${maximo}`;
  }
  return null;
}

/**
 * Reto 1: Probabilidad de suma de 2 dados
 * @param {number} sumaObjetivo - Suma a evaluar (2 a 12)
 * @returns {{ok: boolean, valor?: {casosFavorables, casosTotales, probabilidad, porcentaje}, error?: string}}
 */
export function calcularProbabilidadDados(sumaObjetivo) {
  const err = validarEnteroPositivo(sumaObjetivo, "Suma objetivo", { minimo: 2, maximo: 12 });
  if (err) return { ok: false, error: err };

  let casosFavorables = 0;
  const casosTotales = 36; // 6 * 6

  for (let d1 = 1; d1 <= 6; d1++) {
    for (let d2 = 1; d2 <= 6; d2++) {
      if (d1 + d2 === sumaObjetivo) {
        casosFavorables++;
      }
    }
  }

  const probabilidad = casosFavorables / casosTotales;
  const porcentaje = (probabilidad * 100).toFixed(2) + "%";

  return {
    ok: true,
    valor: {
      casosFavorables,
      casosTotales,
      probabilidad,
      porcentaje
    }
  };
}

/**
 * Reto 2: Total de partidos de un torneo round-robin
 * Formula: C(n, 2) = n * (n - 1) / 2
 * @param {number} n - Cantidad de equipos (n >= 2)
 * @returns {{ok: boolean, valor?: number, error?: string}}
 */
export function calcularPartidosTorneo(n) {
  const err = validarEnteroPositivo(n, "Equipos", { minimo: 2 });
  if (err) return { ok: false, error: err };

  return { ok: true, valor: (n * (n - 1)) / 2 };
}

/**
 * Reto 3: Multiplos estrictamente menores a un limite en tiempo O(1)
 * @param {number} limite - Limite superior (ej: 904)
 * @param {number} divisor - Divisor entero positivo (ej: 3)
 * @returns {{ok: boolean, valor?: number, error?: string}}
 */
export function contarMultiplosMenores(limite, divisor) {
  const errLimite = validarEnteroPositivo(limite, "Límite superior", { minimo: 2 });
  if (errLimite) return { ok: false, error: errLimite };

  const errDivisor = validarEnteroPositivo(divisor, "Divisor", { minimo: 1 });
  if (errDivisor) return { ok: false, error: errDivisor };

  // Menores estrictos: [1, limite - 1]
  return { ok: true, valor: Math.floor((limite - 1) / divisor) };
}

/**
 * Reto 4: Minimo de viajes segun capacidad (Funcion Techo / Ceil)
 * @param {number} totalItems - Cantidad total de elementos a trasladar
 * @param {number} capacidadPorViaje - Capacidad maxima por viaje
 * @returns {{ok: boolean, valor?: number, error?: string}}
 */
export function calcularViajesMinimos(totalItems, capacidadPorViaje) {
  const errTotal = validarEnteroPositivo(totalItems, "Total botellas", { minimo: 1 });
  if (errTotal) return { ok: false, error: errTotal };

  const errCap = validarEnteroPositivo(capacidadPorViaje, "Capacidad por viaje", { minimo: 1 });
  if (errCap) return { ok: false, error: errCap };

  return { ok: true, valor: Math.ceil(totalItems / capacidadPorViaje) };
}

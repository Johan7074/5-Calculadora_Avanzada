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

/**
 * Reto 5: Problema de Edades Relativas
 * Pablo tiene edad_pablo años y su edad es k veces la de su hermana.
 * Cuantos años tendra Pablo cuando su edad sea m veces la de su hermana?
 * @param {number} edadPablo - Edad actual de Pablo
 * @param {number} k - Razon actual (edad_Pablo = k * edad_hermana)
 * @param {number} m - Razon futura objetivo (default 2 = doble)
 * @returns {{ok: boolean, valor?: number, error?: string}}
 */
export function calcularEdadFuturaPablo(edadPablo, k, m = 2) {
  const errEdad = validarEnteroPositivo(edadPablo, "Edad de Pablo", { minimo: 1 });
  if (errEdad) return { ok: false, error: errEdad };

  const errK = validarEnteroPositivo(k, "Razón actual (k)", { minimo: 2 });
  if (errK) return { ok: false, error: errK };

  const errM = validarEnteroPositivo(m, "Razón futura (m)", { minimo: 2 });
  if (errM) return { ok: false, error: errM };

  if (m >= k) {
    return { ok: false, error: "La razón futura (m) debe ser menor que la actual (k) para que exista solución futura" };
  }

  // edad_hermana = edad_pablo / k
  // edad_pablo + t = m * (edad_hermana + t)
  // t = (edad_pablo - m * edad_hermana) / (m - 1)
  const edadHermana = edadPablo / k;
  const t = (edadPablo - m * edadHermana) / (m - 1);

  if (t < 0) {
    return { ok: false, error: "No hay solución futura válida (tiempo negativo)" };
  }

  const edadFutura = edadPablo + t;
  return { ok: true, valor: Math.round(edadFutura) };
}

/**
 * Reto 6: Masa de Recipiente y Contenido Parcial (Sistema lineal 2x2)
 * Recipiente lleno: V + C = peso_lleno
 * Recipiente fracción f: V + f*C = peso_parcial
 * Despejar V (peso recipiente vacío)
 * @param {number} pesoLleno - Peso total lleno
 * @param {number} pesoParcial - Peso con fracción f de contenido
 * @param {number} fraccion - Fracción de llenado (0 < f < 1)
 * @returns {{ok: boolean, valor?: number, error?: string}}
 */
export function calcularPesoRecipienteVacio(pesoLleno, pesoParcial, fraccion = 0.5) {
  const errLleno = validarEnteroPositivo(pesoLleno, "Peso lleno", { minimo: 1, permiteCero: false });
  if (errLleno) return { ok: false, error: errLleno };

  const errParcial = validarEnteroPositivo(pesoParcial, "Peso parcial", { minimo: 0, permiteCero: true });
  if (errParcial) return { ok: false, error: errParcial };

  if (fraccion <= 0 || fraccion >= 1) {
    return { ok: false, error: "La fracción debe estar entre 0 y 1 (excluidos)" };
  }

  if (pesoParcial >= pesoLleno) {
    return { ok: false, error: "El peso parcial no puede ser mayor o igual al peso lleno" };
  }

  // V + C = peso_lleno
  // V + f*C = peso_parcial
  // Restando: C - f*C = peso_lleno - peso_parcial
  // C(1-f) = peso_lleno - peso_parcial
  // C = (peso_lleno - peso_parcial) / (1-f)
  // V = peso_lleno - C
  const contenido = (pesoLleno - pesoParcial) / (1 - fraccion);
  const recipiente = pesoLleno - contenido;

  return { ok: true, valor: Math.round(recipiente * 100) / 100 };
}

/**
 * Reto 7: Diferencial de Ingreso por Elasticidad (Ingresos: I = q * p)
 * Diferencia neta: (q2 * p2 - q1 * p1) / 100 (a dólares)
 * @param {number} q1 - Cantidad vendida período 1
 * @param {number} p1 - Precio unidad período 1 (centavos)
 * @param {number} q2 - Cantidad vendida período 2
 * @param {number} p2 - Precio unidad período 2 (centavos)
 * @returns {{ok: boolean, valor?: number, error?: string}}
 */
export function calcularDiferenciaIngresoDolares(q1, p1, q2, p2) {
  const errQ1 = validarEnteroPositivo(q1, "Cantidad período 1", { minimo: 0, permiteCero: true });
  if (errQ1) return { ok: false, error: errQ1 };

  const errP1 = validarEnteroPositivo(p1, "Precio período 1 (centavos)", { minimo: 1 });
  if (errP1) return { ok: false, error: errP1 };

  const errQ2 = validarEnteroPositivo(q2, "Cantidad período 2", { minimo: 0, permiteCero: true });
  if (errQ2) return { ok: false, error: errQ2 };

  const errP2 = validarEnteroPositivo(p2, "Precio período 2 (centavos)", { minimo: 1 });
  if (errP2) return { ok: false, error: errP2 };

  const ingreso1 = q1 * p1;
  const ingreso2 = q2 * p2;
  const diferenciaCentavos = ingreso2 - ingreso1;
  const diferenciaDolares = diferenciaCentavos / 100.0;

  return {
    ok: true,
    valor: {
      ingreso1Centavos: ingreso1,
      ingreso2Centavos: ingreso2,
      diferenciaCentavos,
      diferenciaDolares: Math.round(diferenciaDolares * 100) / 100
    }
  };
}

/**
 * Reto 10: Cálculo de Porcentaje de Aumento
 * Porcentaje = ((v2 - v1) / v1) * 100
 * @param {number} v1 - Valor inicial (base)
 * @param {number} v2 - Valor final
 * @returns {{ok: boolean, valor?: number, error?: string}}
 */
export function calcularPorcentajeAumento(v1, v2) {
  const errV1 = validarEnteroPositivo(v1, "Valor inicial", { minimo: 1 });
  if (errV1) return { ok: false, error: errV1 };

  if (typeof v2 !== "number" || !Number.isFinite(v2)) {
    return { ok: false, error: "Valor final: debe ser un número finito" };
  }

  const porcentaje = ((v2 - v1) / v1) * 100;
  return { ok: true, valor: Math.round(porcentaje * 100) / 100 };
}

/**
 * Reto 11: Análisis Financiero - Cuotas vs Contado
 * Ahorro = (n_cuotas * monto_cuota) - precio_contado
 * @param {number} nCuotas - Número de cuotas
 * @param {number} montoCuota - Monto por cuota
 * @param {number} precioContado - Precio al contado
 * @returns {{ok: boolean, valor?: number, error?: string}}
 */
export function calcularAhorroAlContado(nCuotas, montoCuota, precioContado) {
  const errN = validarEnteroPositivo(nCuotas, "Número de cuotas", { minimo: 1 });
  if (errN) return { ok: false, error: errN };

  const errMonto = validarEnteroPositivo(montoCuota, "Monto por cuota", { minimo: 1, permiteCero: true });
  if (errMonto) return { ok: false, error: errMonto };

  const errContado = validarEnteroPositivo(precioContado, "Precio contado", { minimo: 1 });
  if (errContado) return { ok: false, error: errContado };

  const totalFinanciado = nCuotas * montoCuota;
  const ahorro = totalFinanciado - precioContado;

  return {
    ok: true,
    valor: {
      totalFinanciado: Math.round(totalFinanciado * 100) / 100,
      precioContado,
      ahorro: Math.round(ahorro * 100) / 100
    }
  };
}

/**
 * Reto 12: Detección de Elemento Intruso por Patrón de Divisibilidad
 * Encuentra el único número que NO es divisible por el divisor dado
 * @param {number[]} numeros - Array de números
 * @param {number} divisor - Divisor para probar la propiedad
 * @returns {{ok: boolean, valor?: number, error?: string}}
 */
export function detectarElementoIntruso(numeros, divisor) {
  if (!Array.isArray(numeros) || numeros.length === 0) {
    return { ok: false, error: "La lista de números no puede estar vacía" };
  }

  const errDiv = validarEnteroPositivo(divisor, "Divisor", { minimo: 2 });
  if (errDiv) return { ok: false, error: errDiv };

  const noDivisibles = numeros.filter(n => n % divisor !== 0);

  if (noDivisibles.length === 0) {
    return { ok: false, error: "Todos los números son divisibles por el divisor (no hay intruso)" };
  }

  if (noDivisibles.length > 1) {
    return { ok: false, error: `Hay ${noDivisibles.length} números que no cumplen la propiedad (se espera exactamente 1)` };
  }

  return { ok: true, valor: noDivisibles[0] };
}

/**
 * Reto 19: Dimensiones de Terreno Rectangular (Sistema cuadrático)
 * Perímetro P = 2(L + W)  ->  W = P/2 - L
 * Área A = L * W = L * (P/2 - L) = -L² + (P/2)L
 * L² - (P/2)L + A = 0
 * @param {number} perimetro - Perímetro total
 * @param {number} area - Área total
 * @returns {{ok: boolean, valor?: {largo: number, ancho: number}, error?: string}}
 */
export function calcularDimensionesRectangulo(perimetro, area) {
  const errP = validarEnteroPositivo(perimetro, "Perímetro", { minimo: 1 });
  if (errP) return { ok: false, error: errP };

  const errA = validarEnteroPositivo(area, "Área", { minimo: 1 });
  if (errA) return { ok: false, error: errA };

  const semi = perimetro / 2.0;
  const discriminante = semi * semi - 4 * area;

  if (discriminante < 0) {
    return { ok: false, error: "No existe rectángulo con ese perímetro y área (discriminante negativo)" };
  }

  const sqrtD = Math.sqrt(discriminante);
  const l1 = (semi + sqrtD) / 2;
  const l2 = (semi - sqrtD) / 2;

  const largo = Math.max(l1, l2);
  const ancho = Math.min(l1, l2);

  return {
    ok: true,
    valor: {
      largo: Math.round(largo * 100) / 100,
      ancho: Math.round(ancho * 100) / 100
    }
  };
}

/**
 * Reto 21: Máximo Común Divisor y Mínimo Común Múltiplo (Algoritmo de Euclides)
 * MCD por Euclides, MCM = |a*b| / MCD
 * @param {number} a - Primer número
 * @param {number} b - Segundo número
 * @returns {{ok: boolean, valor?: {mcd: number, mcm: number}, error?: string}}
 */
export function calcularMCDyMCM(a, b) {
  const errA = validarEnteroPositivo(a, "Número a", { minimo: 1 });
  if (errA) return { ok: false, error: errA };

  const errB = validarEnteroPositivo(b, "Número b", { minimo: 1 });
  if (errB) return { ok: false, error: errB };

  let x = Math.abs(a);
  let y = Math.abs(b);

  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }

  const mcd = x;
  const mcm = (Math.abs(a * b) / mcd);

  return { ok: true, valor: { mcd, mcm } };
}
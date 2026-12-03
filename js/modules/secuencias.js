/**
 * Modulo C: Detector y Analizador de Secuencias Numericas
 * Con visualizador de diferencias (1ra, 2da) y deteccion Fibonacci
 */

/**
 * Analiza un arreglo numerico y predice el siguiente termino
 * @param {number[]} arr - Lista de al menos 3 numeros
 * @returns {object} Informacion del patron, diferencias y siguiente valor
 */
export function analizarSecuencia(arr) {
  if (!Array.isArray(arr) || arr.length < 3) {
    throw new Error("Se requieren al menos 3 terminos para detectar un patron.");
  }

  const n = arr.length;

  // Calcular diferencias una sola vez
  const d1 = [];
  for (let i = 0; i < n - 1; i++) {
    d1.push(arr[i + 1] - arr[i]);
  }

  const d2 = [];
  for (let i = 0; i < d1.length - 1; i++) {
    d2.push(d1[i + 1] - d1[i]);
  }

  // 1. Verificar Progresion Geometrica: ratio constante
  let esGeometrica = true;
  const r0 = arr[0] !== 0 ? arr[1] / arr[0] : null;

  if (r0 !== null && Number.isFinite(r0)) {
    for (let i = 1; i < n - 1; i++) {
      if (arr[i] === 0 || Math.abs((arr[i + 1] / arr[i]) - r0) > 1e-6) {
        esGeometrica = false;
        break;
      }
    }
  } else {
    esGeometrica = false;
  }

  if (esGeometrica) {
    const siguiente = arr[n - 1] * r0;
    return {
      tipo: "GEOMETRICA",
      descripcion: `Progresion Geometrica con razon constante r = ${r0}`,
      razon: r0,
      d1, d2,
      siguienteTermino: siguiente
    };
  }

  // 2. Verificar Fibonacci: arr[i+2] = arr[i+1] + arr[i]
  let esFibonacci = true;
  for (let i = 0; i < n - 2; i++) {
    if (Math.abs(arr[i + 2] - (arr[i + 1] + arr[i])) > 1e-6) {
      esFibonacci = false;
      break;
    }
  }
  if (esFibonacci) {
    const siguiente = arr[n - 1] + arr[n - 2];
    return {
      tipo: "FIBONACCI",
      descripcion: `Sucesion de Fibonacci (cada termino = suma de los dos anteriores)`,
      d1, d2,
      siguienteTermino: siguiente
    };
  }

  // 3. Primeras Diferencias constantes (Progresion Aritmetica)
  const d1Constante = d1.every(val => Math.abs(val - d1[0]) < 1e-6);
  if (d1Constante) {
    const siguiente = arr[n - 1] + d1[0];
    return {
      tipo: "ARITMETICA",
      descripcion: `Progresion Aritmetica de 1er orden con diferencia d = ${d1[0]}`,
      diferencia: d1[0],
      d1, d2,
      siguienteTermino: siguiente
    };
  }

  // 4. Segundas Diferencias constantes (Secuencia Cuadratica 2do Orden)
  const d2Constante = d2.length > 0 && d2.every(val => Math.abs(val - d2[0]) < 1e-6);
  if (d2Constante) {
    const delta2 = d2[0];
    const siguienteD1 = d1[d1.length - 1] + delta2;
    const siguiente = arr[n - 1] + siguienteD1;
    return {
      tipo: "CUADRATICA_2DO_ORDEN",
      descripcion: `Secuencia de 2do Orden (Diferencias crecientes con paso constante +${delta2})`,
      segundaDiferencia: delta2,
      siguienteDiferencia: siguienteD1,
      d1, d2,
      siguienteTermino: siguiente
    };
  }

  // 5. Diferencias en progresion aritmetica (3er orden o superior)
  if (d1.length >= 3) {
    const pasoDiferencias = d1[1] - d1[0];
    let diferenciasEnProgresion = true;
    for (let i = 1; i < d1.length - 1; i++) {
      if (Math.abs((d1[i + 1] - d1[i]) - pasoDiferencias) > 1e-6) {
        diferenciasEnProgresion = false;
        break;
      }
    }
    if (diferenciasEnProgresion) {
      const siguienteD1 = d1[d1.length - 1] + pasoDiferencias;
      const siguiente = arr[n - 1] + siguienteD1;
      return {
        tipo: "DIFERENCIAS_PROGRESIVAS",
        descripcion: `Diferencias sucesivas en progresion aritmetica (variacion ${pasoDiferencias})`,
        d1, d2,
        siguienteTermino: siguiente
      };
    }
  }

  // 6. Triangulares: 1, 3, 6, 10, 15... (n*(n+1)/2)
  let esTriangular = true;
  for (let i = 0; i < n; i++) {
    const esperado = (i + 1) * (i + 2) / 2;
    if (Math.abs(arr[i] - esperado) > 1e-6) {
      esTriangular = false;
      break;
    }
  }
  if (esTriangular) {
    const siguiente = (n + 1) * (n + 2) / 2;
    return {
      tipo: "TRIANGULARES",
      descripcion: `Numeros triangulares T_n = n(n+1)/2`,
      d1, d2,
      siguienteTermino: siguiente
    };
  }

  return {
    tipo: "PATRON_COMPLEJO",
    descripcion: "Patron no elemental o serie combinada",
    d1, d2,
    siguienteTermino: null
  };
}

/**
 * Genera presets de secuencias con nombre y valores
 */
export const PRESETS_SECUENCIAS = [
  { nombre: "Aritmetica (+4)", seq: "3, 7, 11, 15, 19" },
  { nombre: "Geometrica (*3)", seq: "2, 6, 18, 54, 162" },
  { nombre: "Cuadratica (n^2)", seq: "1, 4, 9, 16, 25" },
  { nombre: "Fibonacci", seq: "0, 1, 1, 2, 3, 5, 8, 13" },
  { nombre: "Triangulares", seq: "1, 3, 6, 10, 15, 21" },
  { nombre: "Factoriales", seq: "1, 2, 6, 24, 120" },
  { nombre: "Potencias de 2", seq: "1, 2, 4, 8, 16, 32" },
  { nombre: "Alternada (+/-)", seq: "5, -10, 20, -40, 80" },
  { nombre: "Recursiva mixta", seq: "2, 5, 11, 23, 47" },
  { nombre: "Decreciente 2do orden", seq: "100, 93, 84, 73, 60" }
];
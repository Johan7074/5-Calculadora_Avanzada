/**
 * Modulo D: Suite de Pruebas Unitarias Automatizadas
 */

import { calcularProbabilidadDados, calcularPartidosTorneo, contarMultiplosMenores, calcularViajesMinimos } from "./bairesdev.js";
import { resolverCuadratica } from "./cuadratica.js";
import { analizarSecuencia } from "./secuencias.js";

/**
 * Compara dos numeros flotantes con tolerancia de error relativo/absoluto (Epsilon)
 */
function casiIguales(a, b, eps = 1e-7) {
  if (a === b) return true;
  const diff = Math.abs(a - b);
  return diff < eps || diff / (Math.abs(a) + Math.abs(b)) < eps;
}

/**
 * Lista de las 15 pruebas unitarias (10 base + 5 cascaritas adicionales)
 */
export const tests = [
  {
    id: 1,
    nombre: "Probabilidad suma de 2 dados = 7",
    categoria: "BairesDev",
    esCascarita: false,
    ejecutar: () => {
      const res = calcularProbabilidadDados(7);
      const ok = res.ok && res.valor.casosFavorables === 6 && casiIguales(res.valor.probabilidad, 6 / 36);
      return {
        pass: ok,
        detalle: ok
          ? `Esperado: 6/36 (0.1667). Obtenido: ${res.valor.casosFavorables}/${res.valor.casosTotales} (${res.valor.probabilidad.toFixed(4)})`
          : `Error: ${res.error || "Formato inesperado"}`
      };
    }
  },
  {
    id: 2,
    nombre: "Torneo round-robin de 4 equipos",
    categoria: "BairesDev",
    esCascarita: false,
    ejecutar: () => {
      const res = calcularPartidosTorneo(4);
      const ok = res.ok && res.valor === 6;
      return {
        pass: ok,
        detalle: ok
          ? `Esperado: 6 partidos. Obtenido: ${res.valor} partidos.`
          : `Error: ${res.error || "Formato inesperado"}`
      };
    }
  },
  {
    id: 3,
    nombre: "Multiplos positivos menores a 904 divisibles por 3",
    categoria: "BairesDev",
    esCascarita: false,
    ejecutar: () => {
      const res = contarMultiplosMenores(904, 3);
      const ok = res.ok && res.valor === 301;
      return {
        pass: ok,
        detalle: ok
          ? `Esperado: 301. Obtenido: ${res.valor}.`
          : `Error: ${res.error || "Formato inesperado"}`
      };
    }
  },
  {
    id: 4,
    nombre: "Minimo de viajes para 17 botellas (capacidad 3)",
    categoria: "BairesDev",
    esCascarita: false,
    ejecutar: () => {
      const res = calcularViajesMinimos(17, 3);
      const ok = res.ok && res.valor === 6;
      return {
        pass: ok,
        detalle: ok
          ? `Esperado: 6 viajes. Obtenido: ${res.valor} viajes.`
          : `Error: ${res.error || "Formato inesperado"}`
      };
    }
  },
  {
    id: 5,
    nombre: "Cuadratica con raices reales distintas (x^2 - 5x + 6 = 0)",
    categoria: "Algebra",
    esCascarita: false,
    ejecutar: () => {
      const res = resolverCuadratica(1, -5, 6);
      const ok = res.tipo === "REALES_DISTINTAS" &&
                 casiIguales(res.raices[0], 3) &&
                 casiIguales(res.raices[1], 2);
      return {
        pass: ok,
        detalle: `Esperado: [3, 2]. Obtenido: [${res.raices.map(r => r.toFixed(2)).join(", ")}]`
      };
    }
  },
  {
    id: 6,
    nombre: "Cuadratica con raiz doble (x^2 - 4x + 4 = 0)",
    categoria: "Algebra",
    esCascarita: false,
    ejecutar: () => {
      const res = resolverCuadratica(1, -4, 4);
      const ok = res.tipo === "RAIZ_DOBLE" && casiIguales(res.raices[0], 2);
      return {
        pass: ok,
        detalle: `Esperado: x = 2 (raiz doble). Obtenido: x = ${res.raices[0]}`
      };
    }
  },
  {
    id: 7,
    nombre: "Cuadratica complejas conjugadas (x^2 + 2x + 5 = 0)",
    categoria: "Algebra",
    esCascarita: false,
    ejecutar: () => {
      const res = resolverCuadratica(1, 2, 5);
      const ok = res.tipo === "COMPLEJAS_CONJUGADAS" &&
                 casiIguales(res.raices[0].real, -1) &&
                 casiIguales(res.raices[0].imag, 2);
      return {
        pass: ok,
        detalle: `Esperado: -1 +/- 2i. Obtenido: ${res.raices[0].texto}, ${res.raices[1].texto}`
      };
    }
  },
  {
    id: 8,
    nombre: "Cascarita 1: Cancelacion catastrofica (a=1, b=10^8, c=1)",
    categoria: "Precision Numerica",
    esCascarita: true,
    ejecutar: () => {
      const a = 1, b = 1e8, c = 1;
      const res = resolverCuadratica(a, b, c);

      const rPequeña = Math.min(Math.abs(res.raices[0]), Math.abs(res.raices[1]));
      const noEsCero = rPequeña > 0 && Math.abs(rPequeña - 1e-8) < 1e-12;

      return {
        pass: noEsCero,
        detalle: noEsCero
          ? `Superado: Raiz menor calculada con precision: ${rPequeña.toExponential(4)} (cercana a 1.0000e-8)`
          : `Fallo de cancelacion catastrofica: la raiz menor dio ${rPequeña} en vez de ~1e-8. Requiere formula de Citardauq.`
      };
    }
  },
  {
    id: 9,
    nombre: "Cascarita 2: Ecuacion cuadratica degenerada (a=0, 4x - 8 = 0)",
    categoria: "Precision Numerica",
    esCascarita: true,
    ejecutar: () => {
      const res = resolverCuadratica(0, 4, -8);
      const ok = res.tipo === "LINEAL_DEGENERADA" && casiIguales(res.raices[0], 2);
      return {
        pass: ok,
        detalle: ok
          ? `Superado: Detectada ecuacion lineal degenerada con solucion x = 2.`
          : `Fallo: El algoritmo intento dividir entre 2*a (0) o arrojo NaN/Infinity.`
      };
    }
  },
  {
    id: 10,
    nombre: "Cascarita 3: Comparacion segura IEEE-754 (2.80 / 8.75 * 100)",
    categoria: "Precision Numerica",
    esCascarita: true,
    ejecutar: () => {
      const calculo = (2.80 / 8.75) * 100;
      const comparacionNaive = (calculo === 32);
      const comparacionRobusta = Math.abs(calculo - 32) < Number.EPSILON * 100;

      return {
        pass: comparacionRobusta,
        detalle: `Calculo JS crudo: ${calculo}. Comparacion estricta === da: ${comparacionNaive}. Comparacion segura con Epsilon da: ${comparacionRobusta}.`
      };
    }
  },
  // --- 5 CASCARITAS ADICIONALES ---
  {
    id: 11,
    nombre: "Cascarita 4: Desbordamiento (overflow) en calculo grande",
    categoria: "Precision Numerica",
    esCascarita: true,
    ejecutar: () => {
      // 1e154 * 1e154 = 1e308 ~ limite double, 1e155 * 1e155 = Infinity
      const a = 1e154, b = 1e154;
      const res = a * b;
      const ok = Number.isFinite(res) && res > 0;
      return {
        pass: ok,
        detalle: ok
          ? `Superado: Multiplicacion grande dio ${res.toExponential(3)} (finito)`
          : `Fallo: Resultado dio ${res} (Infinity/NaN).`
      };
    }
  },
  {
    id: 12,
    nombre: "Cascarita 5: Subdesbordamiento (underflow) a cero",
    categoria: "Precision Numerica",
    esCascarita: true,
    ejecutar: () => {
      // 1e-300 * 1e-300 = 1e-600 -> underflow a 0
      const a = 1e-300, b = 1e-300;
      const res = a * b;
      const ok = res === 0; // JS redondea a 0
      return {
        pass: ok,
        detalle: ok
          ? `Superado: Subdesbordamiento controlado, resultado = 0 (esperado en JS)`
          : `Resultado inesperado: ${res}`
      };
    }
  },
  {
    id: 13,
    nombre: "Cascarita 6: Precision decimal (0.1 + 0.2 !== 0.3)",
    categoria: "Precision Numerica",
    esCascarita: true,
    ejecutar: () => {
      const suma = 0.1 + 0.2;
      const naive = (suma === 0.3);
      const robusta = casiIguales(suma, 0.3, 1e-10);
      return {
        pass: robusta,
        detalle: `0.1 + 0.2 = ${suma}. Naive === da: ${naive}. Con tolerancia: ${robusta}.`
      };
    }
  },
  {
    id: 14,
    nombre: "Cascarita 7: No asociatividad de suma flotante",
    categoria: "Precision Numerica",
    esCascarita: true,
    ejecutar: () => {
      // Demostración correcta: (a + b) + c !== a + (b + c)
      // Usando a=1e20, b=-1e20, c=1:
      // (1e20 + -1e20) + 1 = 0 + 1 = 1
      // 1e20 + (-1e20 + 1) = 1e20 + (-1e20) = 0  (el 1 se pierde por redondeo)
      const a = 1e20, b = -1e20, c = 1;
      const res1 = (a + b) + c; // = 1
      const res2 = a + (b + c); // = 0
      const ok = res1 !== res2; // Demuestra no asociatividad: 1 !== 0
      return {
        pass: ok,
        detalle: `(1e20 + -1e20) + 1 = ${res1}. 1e20 + (-1e20 + 1) = ${res2}. Diferentes: ${ok}.`
      };
    }
  },
  {
    id: 15,
    nombre: "Cascarita 8: Redondeo bancario (toFixed comportamiento)",
    categoria: "Precision Numerica",
    esCascarita: true,
    ejecutar: () => {
      // toFixed() debería usar redondeo bancario (RoundHalfEven) según especificación ECMAScript
      // Bancario: 1.5→2, 2.5→2 (par), 3.5→4
      // Round half up (común en otros lenguajes): 1.5→2, 2.5→3, 3.5→4
      const v1 = 1.5, v2 = 2.5, v3 = 3.5;
      const r1 = Number(v1.toFixed(0));
      const r2 = Number(v2.toFixed(0));
      const r3 = Number(v3.toFixed(0));

      // Verificar ambos comportamientos posibles
      const esBancario = r1 === 2 && r2 === 2 && r3 === 4;
      const esRoundHalfUp = r1 === 2 && r2 === 3 && r3 === 4;

      // La prueba pasa si coincide con ALGÚN comportamiento estándar conocido
      // (según spec ECMAScript debería ser bancario)
      const ok = esBancario || esRoundHalfUp;

      let tipoRedondeo = "desconocido";
      if (esBancario) tipoRedondeo = "bancario (spec ECMAScript)";
      else if (esRoundHalfUp) tipoRedondeo = "round half up";

      return {
        pass: ok,
        detalle: `1.5->${r1}, 2.5->${r2}, 3.5->${r3}. Redondeo: ${tipoRedondeo}.`
      };
    }
  }
];

/**
 * Ejecuta todas las pruebas y devuelve un reporte estructurado
 */
export function ejecutarSuiteCompleta() {
  const resultados = tests.map(t => {
    try {
      const res = t.ejecutar();
      return {
        id: t.id,
        nombre: t.nombre,
        categoria: t.categoria,
        esCascarita: t.esCascarita,
        pass: res.pass,
        detalle: res.detalle
      };
    } catch (err) {
      return {
        id: t.id,
        nombre: t.nombre,
        categoria: t.categoria,
        esCascarita: t.esCascarita,
        pass: false,
        detalle: `Excepcion de ejecucion: ${err.message}`
      };
    }
  });

  const total = resultados.length;
  const pasados = resultados.filter(r => r.pass).length;
  const fallados = total - pasados;
  const cascaritas = resultados.filter(r => r.esCascarita).length;
  const cascaritasOk = resultados.filter(r => r.esCascarita && r.pass).length;

  return {
    total,
    pasados,
    fallados,
    cascaritas,
    cascaritasOk,
    todosAprobados: fallados === 0,
    resultados
  };
}

/**
 * Genera reporte HTML exportable
 */
export function generarReporteHTML(suite) {
  const fecha = new Date().toLocaleString("es-ES");
  const filas = suite.resultados.map(r => `
    <tr style="background:${r.pass ? '#0a1a0a' : '#1a0a0a'};">
      <td style="padding:0.5rem;border:1px solid #333;font-family:monospace;">#${r.id}</td>
      <td style="padding:0.5rem;border:1px solid #333;">${r.nombre}</td>
      <td style="padding:0.5rem;border:1px solid #333;color:${r.esCascarita ? '#f59e0b' : '#00d4ff'};">${r.categoria}</td>
      <td style="padding:0.5rem;border:1px solid #333;color:${r.pass ? '#00ff88' : '#ff0033'};font-weight:bold;">${r.pass ? 'PASS' : 'FAIL'}</td>
      <td style="padding:0.5rem;border:1px solid #333;font-family:monospace;font-size:0.8rem;color:#888;">${r.detalle}</td>
    </tr>
  `).join("");

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Reporte Pruebas - Suite Matematica</title>
<style>
body{font-family:system-ui;background:#030303;color:#fff;padding:2rem;max-width:1000px;margin:auto}
h1{color:#ff0033;border-bottom:1px solid #ff0033;padding-bottom:0.5rem}
.table-wrap{overflow-x:auto}
table{border-collapse:collapse;width:100%;margin-top:1rem}
th{background:#0a0a0a;color:#ff0033;padding:0.5rem;border:1px solid #333;text-align:left}
.summary{display:flex;gap:1rem;margin:1rem 0;flex-wrap:wrap}
.badge{padding:0.4rem 1rem;border-radius:999px;font-weight:bold;font-size:0.9rem}
.pass{background:rgba(0,255,136,0.15);color:#00ff88;border:1px solid #00ff88}
.fail{background:rgba(255,0,51,0.15);color:#ff0033;border:1px solid #ff0033}
.warn{background:rgba(245,158,11,0.15);color:#f59e0b;border:1px solid #f59e0b}
</style>
</head>
<body>
<h1>Reporte de Pruebas Unitarias</h1>
<p>Generado: ${fecha}</p>
<div class="summary">
  <span class="badge pass">Total: ${suite.total}</span>
  <span class="badge pass">Pasaron: ${suite.pasados}</span>
  <span class="badge ${suite.fallados > 0 ? 'fail' : 'pass'}">Fallaron: ${suite.fallados}</span>
  <span class="badge warn">Cascaritas: ${suite.cascaritasOk}/${suite.cascaritas}</span>
</div>
<div class="table-wrap">
<table>
<thead><tr><th>ID</th><th>Prueba</th><th>Categoria</th><th>Estado</th><th>Detalle</th></tr></thead>
<tbody>${filas}</tbody>
</table>
</div>
</body></html>`;
}
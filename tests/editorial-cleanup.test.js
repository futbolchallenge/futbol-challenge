const fs = require('fs');
const assert = require('assert');
const html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
const dbMatch = html.match(/const DB=(\{.*?\});\n/s);
assert(dbMatch, 'No se encontró el banco de preguntas');
const db = JSON.parse(dbMatch[1]);
const cleanStatsOptionLabel = value => String(value)
  .replace(/\s+[—–-]\s*\d[\d.,]*(?:\s*%|\s*(?:goles?|partidos?|títulos?|copas?))?\s*$/i, '')
  .trim();
const statOptions = db.stats.flatMap(q => q[2]);
assert(statOptions.length > 0, 'El banco de estadísticas está vacío');
assert(statOptions.some(x => cleanStatsOptionLabel(x) !== x), 'No se detectaron valores estadísticos para ocultar');
assert(statOptions.every(x => !/\s+[—–-]\s*\d/.test(cleanStatsOptionLabel(x))), 'Quedó un valor numérico visible en una opción');
assert(html.includes('label:cleanStatsOptionLabel(v),correct:i===raw[3]'), 'El renderizado no usa el texto limpio');
assert(!html.includes('Banco de datos:</b> 16.031'), 'Sigue visible el texto del banco de datos');
assert(!html.includes('<b>Dificultad:</b> Fácil y Normal priorizan'), 'Sigue visible la explicación de dificultad');
assert(!html.includes('No hay pistas ni ayudas.'), 'Sigue visible el texto redundante de ayudas');
assert(html.includes("else { notice.textContent=''; notice.classList.add('hidden'); }"), 'El aviso rutinario de dificultad no se ocultó');
console.log(`OK: ${statOptions.length} opciones de estadísticas revisadas; valores ocultos en pantalla sin alterar la respuesta correcta.`);
console.log('OK: textos redundantes eliminados y aviso rutinario de dificultad oculto.');

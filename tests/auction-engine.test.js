const fs = require('fs');
const path = require('path');
const engine = require('../auction-engine.js');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'football-challenge-13-auction-data.json'), 'utf8'));
let checks = 0;
for (const participants of [2, 3, 4]) {
  for (const formation of Object.keys(engine.FORMATIONS)) {
    const category = { id: 'all', label: 'Sin restricción', test: () => true };
    const plan = engine.createMatchPlan(data.players, formation, participants, category);
    const ids = plan.slots.flatMap(slot => slot.options.map(option => String(option.player.id)));
    if (plan.slots.length !== 11) throw new Error(`${formation}: no generó 11 puestos`);
    if (plan.slots.some(slot => slot.options.length !== participants + 1)) throw new Error(`${formation}: candidatos incorrectos`);
    if (new Set(ids).size !== ids.length) throw new Error(`${formation}: futbolista repetido entre rondas`);
    checks++;
  }
}
for (const participants of [2, 3, 4]) {
  const categories = engine.viableCategories(data.players, data.coaches, '4-3-3', participants);
  if (!categories.some(category => category.id === 'all')) throw new Error(`4-3-3: falta categoría general para ${participants} participantes`);
  checks++;
}
if (data.coaches.length < 5) throw new Error('No hay suficientes entrenadores para 4 participantes.');
console.log(`OK: ${checks} comprobaciones. 20 formaciones × 3 tamaños de sala; 11 puestos; ${'participantes + 1'} candidatos por puesto; sin futbolistas duplicados entre rondas.`);

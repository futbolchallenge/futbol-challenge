'use strict';
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'auction-live.js'), 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

// The room event listener must be inside the IIFE where connect() is defined.
const listenerAt = src.indexOf("window.addEventListener('fc-auction-room'");
const closureEnd = src.lastIndexOf('})();');
assert(listenerAt >= 0 && listenerAt < closureEnd,
  'El listener fc-auction-room debe estar dentro del módulo que define connect().');

const listener = src.slice(listenerAt, closureEnd);
assert(/session\?\.role\s*===\s*'guest'/.test(listener),
  'El invitado debe conectarse al recibir cualquier actualización de la sala.');
assert(/connect\(\)/.test(listener),
  'El evento de sala debe iniciar la suscripción al estado de la partida.');
assert(/auctionRooms\/\$\{code\}\/game/.test(src),
  'El cliente debe escuchar el nodo compartido de la partida.');
assert(/connectedCode===code&&gameRef/.test(src),
  'La conexión debe evitar suscripciones duplicadas para la misma sala.');

console.log('OK: el invitado se suscribe a /game desde la sala y el listener está dentro del módulo.');

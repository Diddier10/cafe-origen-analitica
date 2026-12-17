
const assert = require('node:assert/strict');

const {
    mejorSemanaBruta,
    mejorSemana
} = require('./analitica.js');

const dias = Array.from(
    { length: 100000 },
    () => Math.floor(Math.random() * 901) + 100
);

const k = 7;

console.log('\n--- MEDICIÓN CON 100.000 DÍAS ---');

console.time('Fuerza bruta');
const resultadoBruto = mejorSemanaBruta(dias, k);
console.timeEnd('Fuerza bruta');

console.time('Ventana deslizante');
const resultadoOptimizado = mejorSemana(dias, k);
console.timeEnd('Ventana deslizante');

assert.deepEqual(resultadoOptimizado, resultadoBruto);

console.log('Resultado:', resultadoOptimizado);
console.log('Ambas versiones producen el mismo resultado.');

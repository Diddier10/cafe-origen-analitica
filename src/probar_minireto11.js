
const assert = require('node:assert/strict');

const { catalogo } = require('./catalogo.js');

const {
    mejorSemanaBruta,
    mejorSemana,
    parMasCercano
} = require('./analitica.js');

const ventasDiarias = [
    320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
    480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
    710, 380, 360, 440, 500, 590, 650, 720, 400, 370
];

console.log('\n--- MEJOR SEMANA DE SEPTIEMBRE ---');

const semanaBruta = mejorSemanaBruta(ventasDiarias, 7);
const semanaOptimizada = mejorSemana(ventasDiarias, 7);

console.log('Fuerza bruta:', semanaBruta);
console.log('Ventana deslizante:', semanaOptimizada);

assert.deepEqual(semanaOptimizada, semanaBruta);
assert.deepEqual(semanaOptimizada, {
    total: 3670,
    diaInicio: 24
});

console.log('Las dos versiones coinciden.');

console.log('\n--- CASOS BORDE ---');

assert.equal(mejorSemana([100, 200], 3), null);
assert.equal(mejorSemana([], 1), null);
assert.equal(mejorSemana([100, 200], 0), null);

console.log('Casos borde superados.');

console.log('\n--- DOS PUNTEROS ---');

for (const presupuesto of [100000, 140000, 40000]) {
    const resultado = parMasCercano(catalogo, presupuesto);

    console.log(`Presupuesto: ${presupuesto}`);
    console.log('Resultado:', resultado);

    if (resultado !== null) {
        const suma = resultado[0].precio + resultado[1].precio;

        assert.ok(suma <= presupuesto);
        assert.notEqual(
            resultado[0].producto,
            resultado[1].producto
        );

        console.log('Suma:', suma);
    }
}

assert.equal(parMasCercano(catalogo, 40000), null);
assert.equal(parMasCercano([], 100000), null);

console.log('\nTodas las pruebas fueron superadas.');

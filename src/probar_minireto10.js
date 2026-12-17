
const assert = require('node:assert/strict');

const { ventas } = require('./datos.js');
const { catalogo } = require('./catalogo.js');

const {
    comboRegaloFuerzaBruta,
    comboRegalo,
    productoEstrellaPorCiudad,
    primerClienteUnico
} = require('./analitica.js');

function comprobarCombo(valor, esperado) {
    const fuerzaBruta = comboRegaloFuerzaBruta(catalogo, valor);
    const optimizado = comboRegalo(catalogo, valor);

    assert.deepEqual(optimizado, fuerzaBruta);

    if (esperado === null) {
        assert.equal(optimizado, null);
    } else {
        assert.ok(optimizado !== null);
        assert.equal(
            optimizado[0].precio + optimizado[1].precio,
            valor
        );
        assert.notEqual(
            optimizado[0].producto,
            optimizado[1].producto
        );
    }

    console.log(`Combo de ${valor}:`, optimizado);
}

console.log('\n--- PRUEBAS DE COMBOS ---');

comprobarCombo(87000, true);
comprobarCombo(61000, true);
comprobarCombo(50000, null);

assert.equal(comboRegalo([], 87000), null);
console.log('Catálogo vacío: prueba superada.');

console.log('\n--- PRODUCTO ESTRELLA ---');

const estrellas = productoEstrellaPorCiudad(ventas);
console.table(estrellas);

assert.equal(
    productoEstrellaPorCiudad([]).length,
    0
);

console.log('\n--- PRIMER CLIENTE ÚNICO ---');

const cliente = primerClienteUnico(ventas);

console.log('Primer cliente único:', cliente);

assert.equal(cliente, 'C04');
assert.equal(primerClienteUnico([]), null);

console.log('\nTodas las pruebas fueron superadas.');

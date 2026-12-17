
const assert = require('node:assert/strict');

const { ventas } = require('./datos.js');
const { generarVentas } = require('./generador.js');

const {
    clientesRecurrentes,
    clientesRecurrentesSet,
    clientesRecurrentesMap
} = require('./analitica.js');

function compararResultados(datos, nombre) {
    const original = clientesRecurrentes(datos).sort();
    const resultadoSet = clientesRecurrentesSet(datos).sort();
    const resultadoMap = clientesRecurrentesMap(datos).sort();

    assert.deepEqual(resultadoSet, original);
    assert.deepEqual(resultadoMap, original);

    console.log(`\n${nombre}:`);
    console.log('Clientes recurrentes encontrados:', original.length);
    console.log('Original, Set y Map: resultados iguales.');
}

compararResultados(ventas, 'Datos del Día 1');

const ventasGeneradas = generarVentas(5000);
compararResultados(ventasGeneradas, '5.000 ventas generadas');

console.log('\nTodas las pruebas fueron superadas.');

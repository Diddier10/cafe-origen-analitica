
const { generarVentas } = require('./generador.js');

const {
    totalCiudadCadena,
    totalCiudadUnaPasada
} = require('./analitica.js');

// Generar 10.000 ventas
const ventas = generarVentas(10000);

// Ciudad que vamos a consultar
const ciudad = 'Medellín';

// Ejecutar ambas implementaciones
const resultadoCadena = totalCiudadCadena(ventas, ciudad);
const resultadoUnaPasada = totalCiudadUnaPasada(ventas, ciudad);

// Mostrar resultados
console.log('PRUEBA DE COMPLEJIDAD ESPACIAL');
console.log('Cantidad de ventas:', ventas.length);
console.log('Ciudad consultada:', ciudad);

console.log('\nResultado con métodos encadenados:', resultadoCadena);
console.log('Resultado con una sola pasada:', resultadoUnaPasada);

console.log(
    '\n¿Los resultados coinciden?',
    resultadoCadena === resultadoUnaPasada
);

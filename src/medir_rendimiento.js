
const { performance } = require('node:perf_hooks');
const { generarVentas } = require('./generador.js');
const analitica = require('./analitica.js');

const N = 10000;
const ventas = generarVentas(N);

const ciudad = 'Medellín';
const fecha = '2026-09-15';

const funciones = [
    {
        nombre: 'valorVenta',
        ejecutar: () => {
            for (const venta of ventas) {
                analitica.valorVenta(venta);
            }
        }
    },
    { nombre: 'totalVendido', ejecutar: () => analitica.totalVendido(ventas) },
    { nombre: 'unidadesVendidas', ejecutar: () => analitica.unidadesVendidas(ventas) },
    { nombre: 'ventaMayor', ejecutar: () => analitica.ventaMayor(ventas) },
    { nombre: 'ticketPromedio', ejecutar: () => analitica.ticketPromedio(ventas) },
    { nombre: 'ventasPorCiudad', ejecutar: () => analitica.ventasPorCiudad(ventas, ciudad) },
    { nombre: 'totalVendidoM', ejecutar: () => analitica.totalVendidoM(ventas) },
    { nombre: 'unidadesVendidasM', ejecutar: () => analitica.unidadesVendidasM(ventas) },
    { nombre: 'ventasPorCiudadM', ejecutar: () => analitica.ventasPorCiudadM(ventas, ciudad) },
    { nombre: 'ventaMayorM', ejecutar: () => analitica.ventaMayorM(ventas) },
    { nombre: 'ticketPromedioM', ejecutar: () => analitica.ticketPromedioM(ventas) },
    { nombre: 'totalPorCiudad', ejecutar: () => analitica.totalPorCiudad(ventas) },
    { nombre: 'unidadesPorProducto', ejecutar: () => analitica.unidadesPorProducto(ventas) },
    { nombre: 'topProductosPorValor', ejecutar: () => analitica.topProductosPorValor(ventas, 3) },
    { nombre: 'ventasDelDia', ejecutar: () => analitica.ventasDelDia(ventas, fecha) },
    { nombre: 'clientesRecurrentes', ejecutar: () => analitica.clientesRecurrentes(ventas), repeticiones: 1 }
];

// Agregar las versiones del MiniReto 7 si están exportadas.
for (const nombre of ['totalCiudadCadena', 'totalCiudadUnaPasada']) {
    if (typeof analitica[nombre] === 'function') {
        funciones.push({
            nombre,
            ejecutar: () => analitica[nombre](ventas, ciudad)
        });
    }
}

const resultados = [];

for (const item of funciones) {
    const repeticiones = item.repeticiones || 5;
    const tiempos = [];

    for (let i = 0; i < repeticiones; i++) {
        const inicio = performance.now();
        item.ejecutar();
        const fin = performance.now();

        tiempos.push(fin - inicio);
    }

    const promedio = tiempos.reduce((a, b) => a + b, 0) / repeticiones;

    resultados.push({
        funcion: item.nombre,
        ventas: N,
        ejecuciones: repeticiones,
        tiempoPromedioMs: Number(promedio.toFixed(3))
    });
}

console.log('\nMEDICIÓN DE RENDIMIENTO - 10.000 VENTAS');
console.table(resultados);

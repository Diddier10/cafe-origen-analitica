
const { generarVentas } = require('./generador.js');

const {
    clientesRecurrentes,
    clientesRecurrentesSet,
    clientesRecurrentesMap
} = require('./analitica.js');

const tamanos = [1000, 10000, 100000];

for (const n of tamanos) {
    console.log(`\n========== ${n.toLocaleString('es-CO')} VENTAS ==========`);

    const ventas = generarVentas(n);

    // La versión original solo se mide hasta 10.000 ventas.
    if (n <= 10000) {
        console.time(`Original - ${n}`);
        const resultadoOriginal = clientesRecurrentes(ventas);
        console.timeEnd(`Original - ${n}`);
        console.log('Clientes encontrados:', resultadoOriginal.length);
    } else {
        console.log('Original: omitida por su alto coste computacional.');
    }

    console.time(`Set - ${n}`);
    const resultadoSet = clientesRecurrentesSet(ventas);
    console.timeEnd(`Set - ${n}`);

    console.time(`Map - ${n}`);
    const resultadoMap = clientesRecurrentesMap(ventas);
    console.timeEnd(`Map - ${n}`);

    console.log('Clientes con Set:', resultadoSet.length);
    console.log('Clientes con Map:', resultadoMap.length);
}


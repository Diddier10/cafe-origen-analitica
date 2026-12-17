
const { generarVentas } = require('./generador.js');
const { clientesRecurrentes } = require('./analitica.js');

const tamanos = [1000, 2000, 4000, 8000, 16000, 100000];

for (const n of tamanos) {
    const ventas = generarVentas(n);

    console.log(`\nMedición para ${n} ventas`);

    console.time(`Tiempo con ${n} ventas`);
    const resultado = clientesRecurrentes(ventas);
    console.timeEnd(`Tiempo con ${n} ventas`);

    console.log(`Clientes recurrentes encontrados: ${resultado.length}`);
}

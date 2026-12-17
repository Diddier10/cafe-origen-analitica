
const {
    generarVentas,
    totalVendidoContado,
    ventaMayorContado,
    totalPorCiudadContado,
    primeraVentaContada
} = require('./generador.js');

const TAMANOS = [100, 1000, 10000, 100000];

const FUNCIONES = [
    { nombre: 'totalVendido', funcion: totalVendidoContado },
    { nombre: 'ventaMayor', funcion: ventaMayorContado },
    { nombre: 'totalPorCiudad', funcion: totalPorCiudadContado },
    { nombre: 'primeraVenta', funcion: primeraVentaContada }
];

function conMiles(numero) {
    return numero.toLocaleString('de-DE');
}

function comoMultiplicador(razon) {
    return 'x' + razon.toLocaleString('de-DE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function contarOperaciones(funcion, ventas) {
    const contador = { operaciones: 0 };
    funcion(ventas, contador);
    return contador.operaciones;
}

const mediciones = [];

for (const n of TAMANOS) {
    const ventas = generarVentas(n);
    const operaciones = [];

    for (const item of FUNCIONES) {
        operaciones.push(contarOperaciones(item.funcion, ventas));
    }

    mediciones.push({ n, operaciones });
}

console.log('\nOPERACIONES POR FUNCIÓN SEGÚN EL TAMAÑO DE LOS DATOS');

const tablaOperaciones = mediciones.map(medicion => ({
    n: conMiles(medicion.n),
    totalVendido: conMiles(medicion.operaciones[0]),
    ventaMayor: conMiles(medicion.operaciones[1]),
    totalPorCiudad: conMiles(medicion.operaciones[2]),
    primeraVenta: conMiles(medicion.operaciones[3])
}));

console.table(tablaOperaciones);

console.log('\nCRECIMIENTO DE LAS OPERACIONES');

const tablaCrecimiento = [];

for (let i = 1; i < mediciones.length; i++) {
    const anterior = mediciones[i - 1];
    const actual = mediciones[i];

    tablaCrecimiento.push({
        tamaño: `${conMiles(anterior.n)} -> ${conMiles(actual.n)}`,
        totalVendido: comoMultiplicador(actual.operaciones[0] / anterior.operaciones[0]),
        ventaMayor: comoMultiplicador(actual.operaciones[1] / anterior.operaciones[1]),
        totalPorCiudad: comoMultiplicador(actual.operaciones[2] / anterior.operaciones[2]),
        primeraVenta: comoMultiplicador(actual.operaciones[3] / anterior.operaciones[3])
    });
}

console.table(tablaCrecimiento);

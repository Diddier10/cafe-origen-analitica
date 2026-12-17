
const { ventas: ventasReales } = require('./datos.js');
const { generarVentas } = require('./generador.js');
const { catalogo } = require('./catalogo.js');

const {
    valorVenta,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    ticketPromedio,
    totalPorCiudad,
    unidadesPorProducto,
    topProductosPorValor,
    clientesRecurrentesSet,
    productoEstrellaPorCiudad,
    primerClienteUnico,
    parMasCercano,
    mejorSemana
} = require('./analitica.js');

const PRESUPUESTO_COMBO = 100000;
const TAMANO_SEMANA = 7;

function pesos(numero) {
    return '$' + Math.round(numero).toLocaleString('es-CO');
}

function obtenerVentas() {
    const argumento = process.argv[2];

    if (argumento === undefined) {
        return ventasReales;
    }

    const cantidad = Number(argumento);

    if (!Number.isInteger(cantidad) || cantidad < 0) {
        throw new Error(
            'Uso: node src/reporte.js [cantidad de ventas entera y no negativa]'
        );
    }

    return generarVentas(cantidad);
}

function obtenerTotalesDiarios(registros) {
    const totales = new Map();

    for (const venta of registros) {
        const fecha = venta.fecha;

        if (!totales.has(fecha)) {
            totales.set(fecha, 0);
        }

        if (venta.cantidad !== 0) {
            totales.set(
                fecha,
                totales.get(fecha) + valorVenta(venta)
            );
        }
    }

    if (totales.size === 0) {
        return { fechas: [], valores: [] };
    }

    const fechasOrdenadas = [...totales.keys()].sort();
    const fechaInicio = new Date(
        fechasOrdenadas[0] + 'T00:00:00Z'
    );
    const fechaFin = new Date(
        fechasOrdenadas[fechasOrdenadas.length - 1] + 'T00:00:00Z'
    );

    const fechas = [];
    const valores = [];

    for (
        const fecha = new Date(fechaInicio);
        fecha <= fechaFin;
        fecha.setUTCDate(fecha.getUTCDate() + 1)
    ) {
        const fechaTexto = fecha.toISOString().slice(0, 10);

        fechas.push(fechaTexto);
        valores.push(totales.get(fechaTexto) || 0);
    }

    return { fechas, valores };
}

function mostrarReporte(registros) {
    console.log('\n======================================');
    console.log('       CAFÉ ORIGEN - REPORTE v1.0');
    console.log('======================================');

    console.log('\nRESUMEN GENERAL');

    console.log(`Ventas registradas: ${registros.length}`);
    console.log(`Total vendido: ${pesos(totalVendido(registros))}`);
    console.log(`Unidades vendidas: ${unidadesVendidas(registros)}`);
    console.log(
        `Ticket promedio por compra: ${pesos(ticketPromedio(registros))}`
    );

    const mayor = ventaMayor(registros);

    if (mayor === null) {
        console.log('Venta más grande: sin ventas registradas');
    } else {
        console.log(
            `Venta más grande: ${pesos(valorVenta(mayor))} ` +
            `(ID ${mayor.id}, ${mayor.producto}, ${mayor.ciudad})`
        );
    }

    console.log('\nVENTAS POR CIUDAD');

    const ciudades = totalPorCiudad(registros);

    if (Object.keys(ciudades).length === 0) {
        console.log('Sin ventas registradas.');
    } else {
        for (const [ciudad, total] of Object.entries(ciudades)) {
            console.log(`${ciudad}: ${pesos(total)}`);
        }
    }

    console.log('\nUNIDADES POR PRODUCTO');

    const unidades = unidadesPorProducto(registros);

    if (Object.keys(unidades).length === 0) {
        console.log('Sin ventas registradas.');
    } else {
        for (const [producto, cantidad] of Object.entries(unidades)) {
            console.log(`${producto}: ${cantidad}`);
        }
    }

    console.log('\nTOP 3 DE PRODUCTOS POR VALOR');

    const top = topProductosPorValor(registros, 3);

    if (top.length === 0) {
        console.log('Sin ventas registradas.');
    } else {
        top.forEach((producto, indice) => {
            console.log(
                `${indice + 1}. ${producto.producto}: ${pesos(producto.valor)}`
            );
        });
    }

    console.log('\nCLIENTES RECURRENTES');

    const recurrentes = clientesRecurrentesSet(registros);

    console.log(`Clientes recurrentes encontrados: ${recurrentes.length}`);

    if (recurrentes.length === 0) {
        console.log('No hay clientes recurrentes.');
    } else {
        console.log(
            `Primeros clientes: ${recurrentes.slice(0, 10).join(', ')}`
        );
    }

    console.log('\nPRODUCTO ESTRELLA POR CIUDAD');

    const estrellas = productoEstrellaPorCiudad(registros);

    if (estrellas.length === 0) {
        console.log('Sin ventas registradas.');
    } else {
        for (const resultado of estrellas) {
            console.log(
                `${resultado.ciudad}: ${resultado.producto} ` +
                `(${resultado.apariciones} apariciones)`
            );
        }
    }

    console.log('\nCOMBO REGALO SUGERIDO');

    const combo = parMasCercano(catalogo, PRESUPUESTO_COMBO);

    console.log(`Presupuesto: ${pesos(PRESUPUESTO_COMBO)}`);

    if (combo === null) {
        console.log('No existe una combinación válida.');
    } else {
        const totalCombo = combo[0].precio + combo[1].precio;

        console.log(`${combo[0].producto}: ${pesos(combo[0].precio)}`);
        console.log(`${combo[1].producto}: ${pesos(combo[1].precio)}`);
        console.log(`Total del combo: ${pesos(totalCombo)}`);
        console.log(
            `Dinero restante: ${pesos(PRESUPUESTO_COMBO - totalCombo)}`
        );
    }

    console.log('\nCLIENTE PARA CUPÓN');

    const clienteUnico = primerClienteUnico(registros);

    if (clienteUnico === null) {
        console.log('No se encontró un cliente con una sola compra.');
    } else {
        console.log(`Cliente recomendado para cupón: ${clienteUnico}`);
    }

    console.log('\nMEJOR SEMANA DE VENTAS');

    const { fechas, valores } = obtenerTotalesDiarios(registros);

    const semana = mejorSemana(valores, TAMANO_SEMANA);

    if (semana === null) {
        console.log('No hay siete días de información disponibles.');
    } else {
        const indiceInicio = semana.diaInicio - 1;
        const fechaInicio = fechas[indiceInicio];
        const fechaFin = fechas[indiceInicio + TAMANO_SEMANA - 1];

        console.log(`Fecha inicial: ${fechaInicio}`);
        console.log(`Fecha final: ${fechaFin}`);
        console.log(`Total de la semana: ${pesos(semana.total)}`);
    }

    console.log('\n======================================');
    console.log('             FIN DEL REPORTE');
    console.log('======================================\n');
}

try {
    const ventas = obtenerVentas();
    mostrarReporte(ventas);
} catch (error) {
    console.error('Error al generar el reporte:', error.message);
    process.exitCode = 1;
}

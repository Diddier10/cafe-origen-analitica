const { ventas } = require('./datos.js');

function valorVenta(venta) {
    return venta.cantidad * venta.precio;
}

function totalVendido(ventas) {
    let total = 0;
    for (const venta of ventas) {
        if (venta.cantidad ===0 )continue;
        total += valorVenta(venta);
    }
    return total;
}

function unidadesVendidas(ventas) {
    let totalUnidades = 0;
    for (const venta of ventas) {
        if (venta.cantidad ===0 )continue;
        totalUnidades += venta.cantidad;
    }
    return totalUnidades;
}

function ventaMayor(ventas) {
    let ventaMaxRegistro = null;
    let ventaMaxValor = -1;
    for (const venta of ventas) {
        if (venta.cantidad ===0 )continue;
        const valor = valorVenta(venta);
        if (valor > ventaMaxValor) {
            ventaMaxValor = valor;
            ventaMaxRegistro = venta;
        }
    }
    return ventaMaxRegistro;
}


function ticketPromedio(ventas) {
    let contadorValidas = 0;
    for (const venta of ventas) {
        if (venta.cantidad !== 0){
            contadorValidas++;
        }  
    }
    if(contadorValidas === 0) {
        return 0;
    }
    const total = totalVendido(ventas);
    return total / contadorValidas;
}

function ventasPorCiudad(ventas, ciudad) {
    if (typeof ciudad !== 'string') {
        return 0;
    }
    const ciudadBuscada = ciudad.trim().toLowerCase();
    let total = 0;
    for (const venta of ventas) {
        if (venta.cantidad === 0) continue;
        if (typeof venta.ciudad !== 'string') continue;
        const ciudadVenta = venta.ciudad.trim().toLowerCase();
        if (ciudadVenta === ciudadBuscada) {
            total += valorVenta(venta);
        }
    }
    return total;
}
function totalVendidoM(ventas){
    return ventas
        .filter((venta)=>venta.cantidad !==0)
        . map((venta)=> valorVenta(venta))
        .reduce((acumulado,valor)=> acumulado + valor, 0);
}
function unidadesVendidasM(ventas){
    return ventas
        .filter((venta)=>venta.cantidad !==0)
        .map((venta) =>venta.cantidad)
        .reduce((acumulado,cantidad) =>acumulado+cantidad,0);
}
function ventasPorCiudadM(ventas,ciudad){
    if(typeof ciudad !== 'string'){
        return 0
    }
    const ciudadBuscada = ciudad.trim().toLowerCase();
    return ventas
        .filter((venta)=>venta.cantidad !== 0 && typeof venta.ciudad ==='string' && venta.ciudad.trim().toLowerCase()===ciudadBuscada)
        .map((venta)=> valorVenta(venta))
        .reduce((acumulado,valor)=> acumulado + valor,0)
}
function ventaMayorM(ventas) {
    return ventas
        .filter((venta) => venta.cantidad !== 0)
        .reduce((maximo, venta) => {
            const valor = valorVenta(venta);
            return valor > maximo.valor ? { valor: valor, registro: venta } : maximo;
        }, { valor: -1, registro: null })
        .registro;
}

function ticketPromedioM(ventas) {
    const cantidadValidas = ventas.filter((venta) => venta.cantidad !== 0).length;
    if (cantidadValidas === 0) {
        return 0;
    }
    return totalVendidoM(ventas) / cantidadValidas;
}

function formatearCiudad(ciudad) {
    return ciudad
        .trim()
        .toLowerCase()
        .split(' ')
        .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
        .join(' ');
}

function totalPorCiudad(ventas) {
    const totales = {};
    for (const venta of ventas) {
        if (venta.cantidad === 0) continue;
        if (typeof venta.ciudad !== 'string') continue;
        const ciudad = formatearCiudad(venta.ciudad);
        if (!Object.prototype.hasOwnProperty.call(totales, ciudad)) {
            totales[ciudad] = 0;
        }
        totales[ciudad] += valorVenta(venta);
    }
    return totales;
}
function unidadesPorProducto(ventas) {
    const unidades = {};
    for (const venta of ventas) {
        if (venta.cantidad === 0) continue;
        if (typeof venta.producto !== 'string') continue;
        const producto = venta.producto.trim();
        if (!Object.prototype.hasOwnProperty.call(unidades, producto)) {
            unidades[producto] = 0;
        }
        unidades[producto] += venta.cantidad;
    }
    return unidades;
}

function topProductosPorValor(ventas, k) {
    if (!Number.isInteger(k) || k < 0) {
        return [];
    }
    const valores = {};
    for (const venta of ventas) {
        if (venta.cantidad === 0) continue;
        if (typeof venta.producto !== 'string') continue;
        const producto = venta.producto.trim();
        if (!Object.prototype.hasOwnProperty.call(valores, producto)) {
            valores[producto] = 0;
        }
        valores[producto] += valorVenta(venta);
    }
    const ranking = Object.entries(valores)
        .map(([producto, valor]) => ({ producto: producto, valor: valor }));
    const ordenado = [...ranking].sort((a, b) => {
        if (b.valor !== a.valor) return b.valor - a.valor;
        if (a.producto < b.producto) return -1;
        if (a.producto > b.producto) return 1;
        return 0;
    });
    return ordenado.slice(0, k);
}

function ventasDelDia(ventas, fecha) {
    if (typeof fecha !== 'string') {
        return [];
    }
    const fechaBuscada = fecha.trim();
    return ventas.filter((venta) => typeof venta.fecha === 'string' && venta.fecha.trim() === fechaBuscada);
}
function clientesRecurrentes(ventas) {
    const recurrentes = [];

    for (let i = 0; i < ventas.length; i++) {
        for (let j = i + 1; j < ventas.length; j++) {

            if (
                ventas[i].cliente === ventas[j].cliente &&
                !recurrentes.includes(ventas[i].cliente)
            ) {
                recurrentes.push(ventas[i].cliente);
            }
        }
    }

    return recurrentes;
}

// Versión optimizada utilizando Set
function clientesRecurrentesSet(ventas) {
    const vistos = new Set();
    const recurrentes = new Set();

    for (const venta of ventas) {
        const cliente = venta.cliente;

        if (vistos.has(cliente)) {
            recurrentes.add(cliente);
        } else {
            vistos.add(cliente);
        }
    }

    return [...recurrentes];
}

// Cuenta cuántas compras realizó cada cliente utilizando Map

function comprasPorCliente(ventas) {
    const compras = new Map();

    for (const venta of ventas) {
        const cliente = venta.cliente;

        if (compras.has(cliente)) {
            compras.set(cliente, compras.get(cliente) + 1);
        } else {
            compras.set(cliente, 1);
        }
    }

    return compras;
}

function clientesRecurrentesMap(ventas) {
    const compras = comprasPorCliente(ventas);
    const recurrentes = [];

    for (const [cliente, cantidad] of compras.entries()) {
        if (cantidad > 1) {
            recurrentes.push(cliente);
        }
    }

    return recurrentes;
}

function comboRegaloFuerzaBruta(catalogo, valor) {
    for (let i = 0; i < catalogo.length; i++) {
        for (let j = i + 1; j < catalogo.length; j++) {
            if (catalogo[i].precio + catalogo[j].precio === valor) {
                return [catalogo[i], catalogo[j]];
            }
        }
    }

    return null;
}

function comboRegalo(catalogo, valor) {
    const preciosVistos = new Map();

    for (const producto of catalogo) {
        const complemento = valor - producto.precio;

        if (preciosVistos.has(complemento)) {
            return [
                preciosVistos.get(complemento),
                producto
            ];
        }

        preciosVistos.set(producto.precio, producto);
    }

    return null;
}



function productoEstrellaPorCiudad(ventas) {
    const frecuencias = new Map();

    // Primer recorrido: contar productos por ciudad normalizada.
    for (const venta of ventas) {
        if (typeof venta.ciudad !== 'string' ||
            typeof venta.producto !== 'string') {
            continue;
        }

        const ciudad = formatearCiudad(venta.ciudad);
        const producto = venta.producto.trim();

        if (!frecuencias.has(ciudad)) {
            frecuencias.set(ciudad, new Map());
        }

        const productosCiudad = frecuencias.get(ciudad);

        productosCiudad.set(
            producto,
            (productosCiudad.get(producto) || 0) + 1
        );
    }

    // Segundo recorrido: encontrar el producto más frecuente.
    const resultados = [];

    for (const [ciudad, productos] of frecuencias) {
        let productoEstrella = null;
        let mayorFrecuencia = 0;

        for (const [producto, cantidad] of productos) {
            if (cantidad > mayorFrecuencia) {
                mayorFrecuencia = cantidad;
                productoEstrella = producto;
            }
        }

        resultados.push({
            ciudad,
            producto: productoEstrella,
            apariciones: mayorFrecuencia
        });
    }

    return resultados;
}


function primerClienteUnico(ventas) {
    const frecuencias = new Map();

    // Primer recorrido: contar compras por cliente.
    for (const venta of ventas) {
        const cliente = venta.cliente;

        frecuencias.set(
            cliente,
            (frecuencias.get(cliente) || 0) + 1
        );
    }

    // Segundo recorrido: buscar el primer cliente único.
    for (const venta of ventas) {
        if (frecuencias.get(venta.cliente) === 1) {
            return venta.cliente;
        }
    }

    return null;
}

function mejorSemanaBruta(dias, k) {
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) {
        return null;
    }

    let mejorTotal = -Infinity;
    let mejorInicio = 0;

    for (let i = 0; i <= dias.length - k; i++) {
        let total = 0;

        for (let j = i; j < i + k; j++) {
            total += dias[j];
        }

        if (total > mejorTotal) {
            mejorTotal = total;
            mejorInicio = i;
        }
    }

    return {
        total: mejorTotal,
        diaInicio: mejorInicio + 1
    };
}

function mejorSemana(dias, k) {
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) {
        return null;
    }

    let totalActual = 0;

    // Calcular la primera ventana.
    for (let i = 0; i < k; i++) {
        totalActual += dias[i];
    }

    let mejorTotal = totalActual;
    let mejorInicio = 0;

    // Deslizar la ventana.
    for (let i = k; i < dias.length; i++) {
        totalActual += dias[i];
        totalActual -= dias[i - k];

        if (totalActual > mejorTotal) {
            mejorTotal = totalActual;
            mejorInicio = i - k + 1;
        }
    }

    return {
        total: mejorTotal,
        diaInicio: mejorInicio + 1
    };
}

function parMasCercano(precios, presupuesto) {
    if (!Array.isArray(precios) || precios.length < 2) {
        return null;
    }

    const ordenados = [...precios].sort(
        (a, b) => a.precio - b.precio
    );

    let izquierda = 0;
    let derecha = ordenados.length - 1;

    let mejorSuma = -Infinity;
    let mejorPar = null;

    while (izquierda < derecha) {
        const suma =
            ordenados[izquierda].precio +
            ordenados[derecha].precio;

        if (suma <= presupuesto) {
            if (suma > mejorSuma) {
                mejorSuma = suma;
                mejorPar = [
                    ordenados[izquierda],
                    ordenados[derecha]
                ];
            }

            izquierda++;
        } else {
            derecha--;
        }
    }

    return mejorPar;
}



function totalCiudadCadena(ventas, ciudad) {
    if (typeof ciudad !== 'string') {
        return 0;
    }

    const ciudadBuscada = ciudad.trim().toLowerCase();

    return ventas
        .map(venta => ({
            ...venta,
            ciudadNormalizada: typeof venta.ciudad === 'string'
                ? venta.ciudad.trim().toLowerCase()
                : ''
        }))
        .filter(venta =>
            venta.cantidad !== 0 &&
            venta.ciudadNormalizada === ciudadBuscada
        )
        .map(venta => valorVenta(venta))
        .reduce((acumulado, valor) => acumulado + valor, 0);
}


function totalCiudadUnaPasada(ventas, ciudad) {
    if (typeof ciudad !== 'string') {
        return 0;
    }

    const ciudadBuscada = ciudad.trim().toLowerCase();
    let total = 0;

    for (const venta of ventas) {
        if (venta.cantidad === 0) continue;
        if (typeof venta.ciudad !== 'string') continue;

        const ciudadVenta = venta.ciudad.trim().toLowerCase();

        if (ciudadVenta === ciudadBuscada) {
            total += valorVenta(venta);
        }
    }

    return total;
}


module.exports = {
    valorVenta,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    ticketPromedio,
    ventasPorCiudad,
    totalVendidoM,
    unidadesVendidasM,
    ventasPorCiudadM,
    ventaMayorM,
    ticketPromedioM,
    totalPorCiudad,
    unidadesPorProducto,
    topProductosPorValor,
    ventasDelDia,
    clientesRecurrentes,
    totalCiudadCadena,
    totalCiudadUnaPasada,
    clientesRecurrentesSet,
    comprasPorCliente,
    clientesRecurrentesMap,
    comboRegaloFuerzaBruta,
    comboRegalo,
    productoEstrellaPorCiudad,
    primerClienteUnico,
    mejorSemanaBruta,
    mejorSemana,
    parMasCercano
};

const { ventas } = require('./datos.js');
const { clientesRecurrentes } = require('./analitica.js');

const resultado = clientesRecurrentes(ventas);

console.log('Clientes recurrentes:', resultado);

# Informe de rendimiento — Café Origen Analítica v1.0

## 1. Objetivo

Documentar el comportamiento temporal y espacial de las funciones del motor de analítica, comparar las soluciones iniciales con las optimizadas y registrar las pruebas realizadas con diferentes tamaños de datos.

El proyecto evolucionó desde funciones básicas de análisis hasta un reporte integrado que utiliza ciclos, métodos de arreglos, Set, Map, ventana deslizante y dos punteros.

Las mediciones dependen del equipo, la versión de Node.js, los datos generados y las condiciones de ejecución. Los tiempos registrados son resultados experimentales, no valores universales.

## 2. Complejidad de las funciones principales

| Función | Qué hace | Complejidad temporal | Complejidad espacial | Justificación |
|---|---|---|---|---|
| `valorVenta` | Calcula el valor de una venta. | O(1) | O(1) | Multiplica cantidad por precio. |
| `totalVendido` | Calcula el total vendido. | O(n) | O(1) | Recorre las ventas y acumula el total. |
| `unidadesVendidas` | Suma las unidades vendidas. | O(n) | O(1) | Recorre los registros y mantiene un acumulador. |
| `ventaMayor` | Encuentra la venta de mayor valor. | O(n) | O(1) | Compara cada venta con el máximo actual. |
| `ticketPromedio` | Calcula el promedio por registro válido. | O(n) | O(1) | Cuenta ventas válidas y calcula el total mediante recorridos lineales. |
| `ventasPorCiudad` | Calcula el total de una ciudad. | O(n) | O(1) | Recorre las ventas y acumula las coincidencias. |
| `totalPorCiudad` | Agrupa el valor vendido por ciudad. | O(n) esperado | O(c) | Usa un objeto de acumulación por ciudad. |
| `unidadesPorProducto` | Agrupa las unidades por producto. | O(n) esperado | O(p) | Acumula las unidades de cada producto. |
| `topProductosPorValor` | Obtiene los productos con mayor valor vendido. | O(n + p log p) | O(p) | Acumula por producto y ordena el ranking. |
| `ventasDelDia` | Filtra las ventas de una fecha. | O(n) | O(r) | Recorre los registros y devuelve las coincidencias. |
| `clientesRecurrentes` | Identifica clientes repetidos con la solución original. | O(n²) observado; hasta O(n³) en el peor caso | O(n) | Utiliza ciclos anidados y búsquedas con `includes()`. |
| `clientesRecurrentesSet` | Identifica clientes recurrentes con Set. | O(n) esperado | O(u) | Usa conjuntos para registrar clientes vistos y recurrentes. |
| `comprasPorCliente` | Cuenta las compras de cada cliente. | O(n) esperado | O(u) | Utiliza un Map de frecuencias. |
| `clientesRecurrentesMap` | Identifica clientes con más de una compra. | O(n) esperado | O(u) | Cuenta las compras y selecciona los clientes con frecuencia mayor que uno. |
| `comboRegaloFuerzaBruta` | Busca dos productos que sumen un valor exacto. | O(n²) | O(1) | Compara todos los pares posibles. |
| `comboRegalo` | Busca una pareja mediante complementos. | O(n) esperado | O(n) | Utiliza Map para consultar los precios complementarios. |
| `productoEstrellaPorCiudad` | Encuentra el producto más frecuente por ciudad. | O(n) esperado | O(q) | Cuenta combinaciones ciudad-producto con Map y después encuentra el máximo. |
| `primerClienteUnico` | Encuentra el primer cliente con una sola compra. | O(n) esperado | O(u) | Cuenta compras con Map y realiza un segundo recorrido. |
| `mejorSemanaBruta` | Busca la mejor ventana de k días. | O(n × k) | O(1) | Vuelve a sumar cada ventana. |
| `mejorSemana` | Busca la mejor ventana con ventana deslizante. | O(n) | O(1) | Actualiza la suma agregando el nuevo día y retirando el anterior. |
| `parMasCercano` | Encuentra dos productos cuya suma se acerque al presupuesto sin superarlo. | O(n log n) | O(n) | Ordena una copia y recorre con dos punteros. |
| `totalCiudadCadena` | Calcula el total mediante métodos encadenados. | O(n) | O(n) | Crea arreglos intermedios con map y filter. |
| `totalCiudadUnaPasada` | Calcula el total con un solo recorrido. | O(n) | O(1) | Usa un ciclo y un acumulador. |

**Convenciones:**

- n: cantidad de ventas o elementos de entrada.
- c: cantidad de ciudades distintas.
- p: cantidad de productos distintos.
- u: cantidad de clientes distintos.
- q: cantidad de combinaciones ciudad-producto distintas.
- r: cantidad de registros que coinciden con un filtro.

Las operaciones de Set y Map tienen complejidad O(1) esperada para búsquedas e inserciones, por lo que los algoritmos que las utilizan presentan complejidad lineal esperada.

En `clientesRecurrentes`, el comportamiento cuadrático observado corresponde a las pruebas realizadas. El uso de `includes()` puede añadir un coste adicional y producir un peor caso teórico de O(n³).

## 3. Mediciones históricas con 10.000 ventas

Las siguientes mediciones pertenecen a las pruebas de rendimiento realizadas durante la versión anterior del motor. Se conservan como referencia experimental.

| Función | Tiempo registrado |
|---|---:|
| `valorVenta` | 0,424 ms por 10.000 llamadas |
| `totalVendido` | 0,223 ms |
| `unidadesVendidas` | 0,296 ms |
| `ventaMayor` | 0,246 ms |
| `ticketPromedio` | 0,272 ms |
| `ventasPorCiudad` | 0,658 ms |
| `totalVendidoM` | 0,444 ms |
| `unidadesVendidasM` | 0,415 ms |
| `ventasPorCiudadM` | 0,407 ms |
| `ventaMayorM` | 0,337 ms |
| `ticketPromedioM` | 0,476 ms |
| `totalPorCiudad` | 3,530 ms |
| `unidadesPorProducto` | 0,663 ms |
| `topProductosPorValor` | 0,787 ms |
| `ventasDelDia` | 0,265 ms |
| `clientesRecurrentes` | 406,822 ms |
| `totalCiudadCadena` | 0,930 ms |
| `totalCiudadUnaPasada` | 0,405 ms |

Los tiempos son específicos de aquella ejecución y no deben confundirse con una medición integral del reporte v1.0.

## 4. MiniReto 5 — Medición de operaciones

Se instrumentaron cuatro funciones para contar operaciones con diferentes tamaños de entrada.

### Resultados

| Ventas (n) | `totalVendido` | `ventaMayor` | `totalPorCiudad` | `primeraVenta` |
|---:|---:|---:|---:|---:|
| 100 | 200 | 300 | 400 | 2 |
| 1.000 | 2.000 | 3.000 | 4.000 | 2 |
| 10.000 | 20.000 | 30.000 | 40.000 | 2 |
| 100.000 | 200.000 | 300.000 | 400.000 | 2 |

### Crecimiento de las operaciones

| Cambio de tamaño | `totalVendido` | `ventaMayor` | `totalPorCiudad` | `primeraVenta` |
|---|---:|---:|---:|---:|
| 100 → 1.000 | x10 | x10 | x10 | x1 |
| 1.000 → 10.000 | x10 | x10 | x10 | x1 |
| 10.000 → 100.000 | x10 | x10 | x10 | x1 |

### Interpretación

Al multiplicar por diez el tamaño del arreglo, las operaciones de `totalVendido`, `ventaMayor` y `totalPorCiudad` también se multiplican por diez.

Esto confirma el comportamiento lineal O(n) de las tres funciones instrumentadas.

`primeraVenta` mantiene dos operaciones independientemente del tamaño del arreglo, lo que evidencia un comportamiento constante O(1).

**Nota:** el contador representa las operaciones definidas explícitamente en la instrumentación. No contabiliza todas las instrucciones internas ejecutadas por JavaScript ni mide milisegundos.

## 5. MiniReto 9 — Optimización de clientes recurrentes

Se compararon tres implementaciones para identificar clientes que realizaron más de una compra.

### Mediciones experimentales

| Ventas | Original | Set | Map |
|---:|---:|---:|---:|
| 1.000 | 5,386 ms | 0,368 ms | 1,178 ms |
| 10.000 | 433,936 ms | 2,304 ms | 2,038 ms |
| 100.000 | No ejecutada | 14,651 ms | 30,542 ms |

La versión original no se ejecutó con 100.000 ventas debido a su alto coste computacional.

### Análisis

- Set fue aproximadamente 188 veces más rápido que la versión original en la prueba de 10.000 ventas.
- Map fue aproximadamente 213 veces más rápido en esa misma prueba.
- Con 100.000 ventas, ambas alternativas optimizadas completaron el procesamiento en menos de un segundo.
- Set obtuvo el mejor tiempo registrado con 100.000 ventas.

La optimización utiliza memoria adicional O(u), donde u representa la cantidad de clientes distintos.

**Conclusión:** se conserva la solución original como referencia y se utilizan las versiones Set y Map para reducir el coste de procesamiento.

## 6. MiniReto 10 — Map y análisis comercial

Se implementaron funciones para resolver tres necesidades del negocio:

- Encontrar dos productos que sumen un valor objetivo.
- Identificar el producto más frecuente por ciudad.
- Encontrar el primer cliente que realizó una sola compra.

### Funciones implementadas

| Función | Complejidad temporal | Complejidad espacial |
|---|---|---|
| `comboRegaloFuerzaBruta` | O(n²) | O(1) |
| `comboRegalo` | O(n) esperado | O(n) |
| `productoEstrellaPorCiudad` | O(n) esperado | O(q) |
| `primerClienteUnico` | O(n) esperado | O(u) |

### Pruebas realizadas

Se verificaron combinaciones de productos para distintos presupuestos:

- $87.000: Origen Huila 500 g y Origen Sierra 500 g.
- $61.000: Origen Nariño 250 g y Taza de cerámica.
- $50.000: no se encontró una combinación válida.

También se probaron arreglos vacíos, catálogo vacío, frecuencias de productos por ciudad y clientes sin compras repetidas.

**Conclusión:** Map permitió resolver los problemas de búsqueda y conteo evitando comparaciones repetitivas.

## 7. MiniReto 11 — Ventana deslizante y dos punteros

Se implementaron técnicas para encontrar la mejor semana de ventas y la combinación de productos más cercana a un presupuesto.

### Mejor semana

| Función | Complejidad temporal | Complejidad espacial |
|---|---|---|
| `mejorSemanaBruta` | O(n × k) | O(1) |
| `mejorSemana` | O(n) | O(1) |

La ventana deslizante calcula la primera suma y luego actualiza el total agregando el nuevo día y retirando el día que sale de la ventana.

### Resultados de rendimiento

Se generaron 100.000 días y se compararon las dos implementaciones.

| Implementación | Tiempo |
|---|---:|
| Fuerza bruta | 2,228 ms |
| Ventana deslizante | 0,724 ms |

La versión optimizada fue aproximadamente 3,08 veces más rápida en esa ejecución.

Ambas versiones devolvieron el mismo resultado:

- Total: 6.421.
- Día de inicio: 62.793.

### Dos punteros

La función `parMasCercano` ordena una copia del catálogo y utiliza dos posiciones para buscar la pareja de productos que más se acerque al presupuesto sin superarlo.

Su complejidad total es O(n log n), determinada por el ordenamiento. El recorrido posterior con dos punteros es O(n).

Para un presupuesto de $100.000, la combinación encontrada fue:

| Producto | Precio |
|---|---:|
| Filtros de papel x100 | $18.000 |
| Origen Huila 1 kg | $79.000 |
| **Total** | **$97.000** |

Dinero restante: $3.000.

## 8. Análisis del reporte integrado v1.0

El archivo `src/reporte.js` integra las funciones optimizadas y genera un reporte comercial por consola.

### Indicadores incluidos

1. Resumen general de ventas.
2. Ventas por ciudad.
3. Unidades por producto.
4. Top 3 de productos por valor.
5. Clientes recurrentes.
6. Producto estrella por ciudad.
7. Combo regalo sugerido.
8. Cliente recomendado para cupón.
9. Mejor semana de ventas.

### Complejidad general

El reporte utiliza principalmente recorridos lineales sobre las ventas.

Las operaciones de mayor relevancia son:

- Cálculos generales: O(n).
- Agrupación por ciudad: O(n) esperado.
- Agrupación por producto: O(n) esperado.
- Clientes recurrentes con Set: O(n) esperado.
- Producto estrella por ciudad: O(n) esperado.
- Cliente único: O(n) esperado.
- Totales diarios: O(n), más la ordenación de las fechas.
- Mejor semana: O(d), donde d es el número de días.
- Top de productos: O(n + p log p).
- Combo regalo: O(m log m), donde m es la cantidad de productos del catálogo, por el ordenamiento de dos punteros.

La complejidad dominante depende de la cantidad de productos distintos y del número de registros. Para los datos generados, el catálogo y las categorías tienen un tamaño pequeño.

**No se ha registrado todavía una medición específica del tiempo total de ejecución del reporte v1.0.** Las pruebas de funcionamiento con 100.000 ventas confirman que el reporte procesa ese volumen, pero no constituyen por sí solas un benchmark temporal.

## 9. Pruebas funcionales del reporte v1.0

Se ejecutaron los siguientes comandos:

| Comando | Objetivo | Resultado |
|---|---|---|
| `node src/reporte.js` | Procesar las ventas de ejemplo. | Reporte generado correctamente. |
| `node src/reporte.js 100000` | Procesar 100.000 ventas generadas. | Reporte generado correctamente. |
| `node src/reporte.js 0` | Comprobar el comportamiento sin ventas. | Reporte generado sin errores. |

### Resultados relevantes

Con los datos reales:

- Ventas registradas: 12.
- Total vendido: $985.000.
- Unidades vendidas: 21.
- Clientes recurrentes: 3.
- Cliente recomendado para cupón: C04.
- Combo sugerido: $97.000.

Con 100.000 ventas generadas:

- Se procesaron los 100.000 registros.
- Se identificaron 26.676 clientes recurrentes en esa ejecución.
- Se calcularon los totales por ciudad y producto.
- Se obtuvo la mejor semana de ventas.

Los datos generados son aleatorios, por lo que los valores comerciales pueden variar entre ejecuciones.

Con cero ventas, el programa mostró indicadores vacíos o en cero sin generar errores.

## 10. Conclusiones generales

Durante la evolución del motor se identificaron y optimizaron las operaciones con mayor coste computacional.

Los principales aprendizajes fueron:

- Los recorridos simples permiten soluciones O(n) con espacio auxiliar constante.
- Los métodos encadenados pueden crear arreglos intermedios y aumentar el consumo de memoria.
- Set y Map permiten reemplazar búsquedas repetitivas por consultas de tiempo constante esperado.
- La ventana deslizante evita volver a sumar ventanas completas.
- Los dos punteros permiten buscar parejas después de ordenar los datos.
- La medición de operaciones y la medición de tiempo son herramientas diferentes y complementarias.

El reporte v1.0 integra estas soluciones en un flujo de análisis comercial y permite trabajar tanto con los datos de ejemplo como con volúmenes generados desde la terminal.

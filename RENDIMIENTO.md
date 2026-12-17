
# Informe de rendimiento — Motor de analítica v0.2

## 1. Objetivo

Evaluar el rendimiento y la complejidad temporal y espacial de las funciones del motor de analítica utilizando un conjunto de 10.000 ventas.

Las mediciones se realizaron con Node.js mediante `performance.now()`. Se ejecutaron cinco repeticiones por función y se calculó el promedio, excepto `clientesRecurrentes`, que se ejecutó una vez debido a su mayor coste computacional.

Los tiempos dependen del equipo, el entorno de ejecución y los datos generados. Por tanto, deben interpretarse como resultados experimentales y no como tiempos universales.

## 2. Resultados de rendimiento y complejidad

| Función | Qué hace | Complejidad temporal | Complejidad espacial | Justificación | Tiempo con 10.000 ventas |
|---|---|---|---|---|---:|
| `valorVenta` | Calcula el valor de una venta. | O(1) por venta | O(1) | Realiza operaciones sobre un único registro. | 0,424 ms por 10.000 llamadas |
| `totalVendido` | Calcula el valor total vendido. | O(n) | O(1) | Recorre las ventas y acumula un total. | 0,223 ms |
| `unidadesVendidas` | Suma las unidades vendidas. | O(n) | O(1) | Recorre una vez el arreglo y mantiene un acumulador. | 0,296 ms |
| `ventaMayor` | Encuentra la venta de mayor valor. | O(n) | O(1) | Compara cada venta con el máximo actual. | 0,246 ms |
| `ticketPromedio` | Calcula el promedio del valor de las ventas. | O(n) | O(1) | Calcula el total y el número de ventas mediante recorridos lineales. | 0,272 ms |
| `ventasPorCiudad` | Calcula el total para una ciudad específica. | O(n) | O(1) | Recorre las ventas y acumula únicamente las que corresponden a la ciudad. | 0,658 ms |
| `totalVendidoM` | Calcula el total usando métodos de arreglos. | O(n) | O(n) | Utiliza operaciones como `filter`, `map` y `reduce`, que pueden crear arreglos intermedios. | 0,444 ms |
| `unidadesVendidasM` | Calcula las unidades mediante métodos de arreglos. | O(n) | O(n) | Recorre los datos y genera arreglos intermedios. | 0,415 ms |
| `ventasPorCiudadM` | Calcula las ventas de una ciudad usando métodos de arreglos. | O(n) | O(n) | Filtra y transforma los registros antes de acumularlos. | 0,407 ms |
| `ventaMayorM` | Encuentra la venta mayor usando métodos de arreglos. | O(n) | O(n) | Utiliza filtrado y reducción sobre los registros. | 0,337 ms |
| `ticketPromedioM` | Calcula el ticket promedio con métodos de arreglos. | O(n) | O(n) | Combina operaciones que recorren los datos y generan arreglos intermedios. | 0,476 ms |
| `totalPorCiudad` | Agrupa y calcula el valor vendido por ciudad. | O(n) | O(c) | Recorre las ventas y almacena acumulados por ciudad. c representa el número de ciudades. | 3,530 ms |
| `unidadesPorProducto` | Agrupa las unidades vendidas por producto. | O(n) | O(p) | Usa una estructura de acumulación por producto. p representa los productos distintos. | 0,663 ms |
| `topProductosPorValor` | Obtiene los productos con mayor valor vendido. | O(n + p log p) | O(p) | Acumula por producto y ordena los productos para obtener los primeros k. | 0,787 ms |
| `ventasDelDia` | Obtiene las ventas de una fecha determinada. | O(n) | O(r) | Recorre las ventas y devuelve un arreglo con los r registros que coinciden. | 0,265 ms |
| `clientesRecurrentes` | Identifica clientes que aparecen más de una vez. | O(n²) observado; hasta O(n³) en el peor caso | O(n) | Usa recorridos anidados y búsquedas con `includes`, que pueden aumentar el coste al crecer el arreglo de recurrentes. | 406,822 ms |
| `totalCiudadCadena` | Calcula el total de una ciudad usando métodos encadenados. | O(n) | O(n) | Usa `map`, `filter`, otro `map` y `reduce`, creando arreglos intermedios. | 0,930 ms |
| `totalCiudadUnaPasada` | Calcula el total de una ciudad mediante un único recorrido. | O(n) | O(1) | Utiliza un ciclo y un acumulador sin crear arreglos intermedios. | 0,405 ms |

**Convenciones:** n = número de ventas; c = número de ciudades; p = número de productos distintos; r = número de ventas que coinciden con el filtro.

En `clientesRecurrentes`, O(n²) describe el comportamiento observado con los datos de prueba. El uso de `includes()` sobre un arreglo que puede crecer introduce un coste adicional y permite un peor caso teórico de O(n³).

## 3. Comparación de las implementaciones por ciudad

Se compararon las dos implementaciones de `totalCiudad`:

| Implementación | Tiempo promedio |
|---|---:|
| `totalCiudadCadena` | 0,930 ms |
| `totalCiudadUnaPasada` | 0,405 ms |

La implementación de una pasada fue aproximadamente 2,30 veces más rápida en esta prueba.

La versión encadenada crea arreglos intermedios y realiza varias operaciones sobre los datos. La versión de una pasada recorre las ventas una sola vez, utiliza un acumulador y tiene espacio auxiliar constante.

Por rendimiento y consumo de memoria, la versión de una pasada resulta preferible.

## 4. Proyección para 1.000.000 de ventas

Para las funciones lineales se utiliza una extrapolación proporcional: pasar de 10.000 a 1.000.000 ventas representa multiplicar el tiempo por 100.

| Función | Tiempo con 10.000 | Proyección con 1.000.000 |
|---|---:|---:|
| `totalVendido` | 0,223 ms | 22,3 ms |
| `unidadesVendidas` | 0,296 ms | 29,6 ms |
| `ventaMayor` | 0,246 ms | 24,6 ms |
| `ticketPromedio` | 0,272 ms | 27,2 ms |
| `ventasPorCiudad` | 0,658 ms | 65,8 ms |
| `totalVendidoM` | 0,444 ms | 44,4 ms |
| `unidadesVendidasM` | 0,415 ms | 41,5 ms |
| `ventasPorCiudadM` | 0,407 ms | 40,7 ms |
| `ventaMayorM` | 0,337 ms | 33,7 ms |
| `ticketPromedioM` | 0,476 ms | 47,6 ms |
| `totalPorCiudad` | 3,530 ms | 353,0 ms |
| `unidadesPorProducto` | 0,663 ms | 66,3 ms |
| `topProductosPorValor` | 0,787 ms | 78,7 ms |
| `ventasDelDia` | 0,265 ms | 26,5 ms |
| `totalCiudadCadena` | 0,930 ms | 93,0 ms |
| `totalCiudadUnaPasada` | 0,405 ms | 40,5 ms |

Estas proyecciones son estimaciones para funciones de crecimiento lineal. No representan mediciones reales con un millón de registros. En funciones que dependen del número de categorías, productos o resultados, se supone que esos valores mantienen una proporción similar a la prueba.

`valorVenta` fue medido ejecutándolo 10.000 veces: 0,424 ms en total. Esto equivale aproximadamente a 0,0000424 ms por llamada en esta prueba. No debe interpretarse como el tiempo de una sola venta.

### Proyección de clientes recurrentes

Esta función requiere un análisis diferente porque su crecimiento no es lineal.

En las mediciones anteriores se obtuvo:

- 100.000 ventas: 82,478 segundos.
- Extrapolación cuadrática a 1.000.000: 8.247,8 segundos, aproximadamente 2 horas y 17 minutos.

La medición actual con 10.000 ventas fue de 406,822 ms. Una extrapolación cuadrática desde ese único resultado daría aproximadamente 4.068,22 segundos (1 hora y 8 minutos) para un millón de ventas.

Las dos estimaciones no coinciden. Esto evidencia que el resultado depende de la distribución aleatoria de clientes y de las condiciones de ejecución. Por eso, la proyección de 1 millón debe tomarse como una aproximación, no como una garantía.

## 5. Riesgos de rendimiento ordenados

1. **`clientesRecurrentes`: riesgo muy alto.** Tiene recorridos anidados y búsquedas con `includes`. Su tiempo aumenta considerablemente al crecer el volumen de ventas.
2. **`totalPorCiudad`: riesgo medio.** Tiene un tiempo superior al de otras funciones lineales en la prueba. Su coste espacial depende de la cantidad de ciudades.
3. **Funciones con métodos encadenados (`M`): riesgo bajo a medio.** Pueden crear arreglos intermedios y consumir más memoria que una implementación de una sola pasada.
4. **`totalCiudadCadena`: riesgo bajo a medio.** Es lineal, pero crea estructuras temporales que no necesita la versión de una pasada.
5. **Funciones lineales con acumuladores: riesgo bajo.** Recorren los registros una vez y mantienen espacio auxiliar constante, salvo los resultados que deban devolver.

## 6. Plan de optimización del mayor riesgo

La prioridad es optimizar `clientesRecurrentes`.

Propuesta:

- Reemplazar las búsquedas repetidas con `includes()` por estructuras `Set` o `Map`.
- Registrar cuántas veces aparece cada cliente durante un solo recorrido.
- Identificar los clientes con más de una aparición a partir de los conteos.
- Mantener la información de recurrencia sin recorrer repetidamente el arreglo de ventas.
- Comparar los resultados de la nueva versión con la implementación actual para verificar que ambas identifican los mismos clientes.
- Medir nuevamente con 10.000, 100.000 y 1.000.000 de ventas.

La optimización propuesta busca un tiempo esperado O(n), con espacio O(u), donde u representa el número de clientes distintos.

**Esta optimización queda como propuesta: no se implementa en la versión v0.2.**

## 7. Conclusión

Las pruebas muestran que la mayoría de las funciones del motor tienen un comportamiento lineal y tiempos bajos con 10.000 ventas. La comparación entre `totalCiudadCadena` y `totalCiudadUnaPasada` evidencia que evitar arreglos intermedios puede mejorar el rendimiento y reducir el uso de memoria.

El principal problema identificado es `clientesRecurrentes`, cuyo tiempo de ejecución es considerablemente superior al resto. Por ello, se establece como prioridad para la siguiente optimización del motor.
 
 ## Comparación antes y después — MiniReto 9

Se comparó la implementación original de `clientesRecurrentes` con las nuevas implementaciones basadas en Set y Map.

| Cantidad de ventas | Original | Set | Map |
|---:|---:|---:|---:|
| 1.000 | 5,386 ms | 0,368 ms | 1,178 ms |
| 10.000 | 433,936 ms | 2,304 ms | 2,038 ms |
| 100.000 | No ejecutada | 14,651 ms | 30,542 ms |

Las pruebas demuestran una mejora importante en el tiempo de ejecución. Con 10.000 ventas, Set fue aproximadamente 188 veces más rápido y Map aproximadamente 213 veces más rápido que la versión original.

Con 100.000 ventas, Set y Map cumplieron el requisito de ejecución inferior a un segundo.

La solución optimizada utiliza memoria adicional O(u), siendo u el número de clientes distintos. Este consumo permite reducir el trabajo repetitivo y obtener una complejidad temporal esperada O(n).

**Conclusión:** se conserva la implementación original como referencia y se incorporan las versiones Set y Map como alternativas optimizadas. En las mediciones realizadas, Set obtuvo el mejor rendimiento con 100.000 ventas.

# ☕ Café Origen — Motor de Analítica v1.0

Motor de analítica de ventas desarrollado en JavaScript con Node.js. Permite procesar registros comerciales, calcular indicadores, identificar patrones de compra y generar recomendaciones para apoyar la toma de decisiones de Café Origen.

El proyecto evoluciona desde funciones básicas de análisis hasta un motor integrado que aplica estructuras de datos y técnicas de optimización algorítmica.

---

## 1. Objetivos del proyecto

Desarrollar un motor capaz de responder preguntas relevantes para el negocio:

- ¿Cuánto se ha vendido?
- ¿Cuántas unidades se han comercializado?
- ¿Qué ciudad genera más ingresos?
- ¿Qué productos tienen mayor participación?
- ¿Qué clientes compran recurrentemente?
- ¿Cuál es el producto más frecuente en cada ciudad?
- ¿Qué cliente podría recibir un cupón?
- ¿Cuál es la mejor semana de ventas?
- ¿Qué combinación de productos se acerca más a un presupuesto de regalo?

## 2. Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| JavaScript | Lenguaje de programación. |
| Node.js | Entorno de ejecución. |
| Visual Studio Code | Entorno de desarrollo. |
| Git | Control de versiones. |
| GitHub | Repositorio y seguimiento del proyecto. |

El proyecto no requiere dependencias externas para ejecutar el motor.

**Requisito:** Node.js, probado con la versión 22.

## 3. Instalación y ejecución

Clona el repositorio:

```bash
git clone https://github.com/Diddier10/cafe-origen-analitica.git
```

Entra en la carpeta:

```bash
cd cafe-origen-analitica
```

Comprueba la instalación de Node.js:

```bash
node --version
```

### Generar el reporte con los datos reales

```bash
node src/reporte.js
```

El programa utiliza los registros almacenados en `src/datos.js`.

### Generar un reporte con datos simulados

El programa permite indicar desde la terminal la cantidad de ventas que se desea generar.

```bash
node src/reporte.js 1000
```

Otros ejemplos:

```bash
node src/reporte.js 10000
node src/reporte.js 100000
node src/reporte.js 0
```

Si no se proporciona un número, se utilizan los datos reales. Si se proporciona un entero no negativo, se generan ventas aleatorias.

## 4. Funcionalidades del motor

El reporte integrado v1.0 presenta nueve secciones:

| Funcionalidad | Descripción |
|---|---|
| Resumen general | Total vendido, unidades, ticket promedio y venta más grande. |
| Ventas por ciudad | Agrupa los ingresos por ciudad. |
| Unidades por producto | Calcula las unidades comercializadas de cada producto. |
| Top 3 de productos | Clasifica los productos por valor generado. |
| Clientes recurrentes | Identifica clientes con más de una compra. |
| Producto estrella por ciudad | Encuentra el producto con mayor frecuencia en cada ciudad. |
| Combo regalo | Recomienda dos productos según un presupuesto. |
| Cliente para cupón | Identifica el primer cliente con una sola compra. |
| Mejor semana | Encuentra los siete días consecutivos con mayores ventas. |

## 5. Algoritmos y técnicas implementadas

El proyecto incluye diferentes soluciones para comparar su eficiencia.

### Ciclos y métodos de arreglos

Se implementaron versiones con ciclos y métodos como:

- `filter()`
- `map()`
- `reduce()`
- `sort()`

Se compararon sus resultados y sus diferencias en complejidad espacial.

### Set y Map

Se utilizaron estructuras de datos para optimizar las búsquedas y los conteos.

Funciones principales:

- `clientesRecurrentesSet()`
- `comprasPorCliente()`
- `clientesRecurrentesMap()`
- `comboRegalo()`
- `productoEstrellaPorCiudad()`
- `primerClienteUnico()`

La utilización de Set y Map permite obtener búsquedas e inserciones de complejidad O(1) esperada.

### Ventana deslizante

Se implementó `mejorSemana()` para calcular la suma máxima de una ventana de días consecutivos.

En lugar de volver a sumar todos los días de cada ventana, se actualiza el total agregando el nuevo día y retirando el anterior.

- Solución de fuerza bruta: O(n × k).
- Solución optimizada: O(n).
- Espacio auxiliar: O(1).

### Dos punteros

Se implementó `parMasCercano()` para encontrar dos productos distintos cuya suma sea lo más cercana posible al presupuesto sin superarlo.

La función ordena una copia del catálogo y utiliza dos punteros para buscar la mejor combinación.

- Complejidad temporal: O(n log n).
- Complejidad espacial: O(n).

## 6. Catálogo y recomendación comercial

El catálogo se encuentra en `src/catalogo.js`.

Incluye productos de Café Origen y accesorios de cafetería.

El reporte utiliza un presupuesto de referencia de **$100.000 COP** para recomendar un combo de regalo.

Ejemplo de resultado:

| Producto | Precio |
|---|---:|
| Filtros de papel x100 | $18.000 |
| Origen Huila 1 kg | $79.000 |
| **Total** | **$97.000** |

Dinero restante: $3.000.

La función `parMasCercano()` trabaja con dos productos diferentes y no supera el presupuesto establecido.

## 7. Generación de datos

El archivo `src/generador.js` permite generar conjuntos de ventas de diferentes tamaños.

Características:

- Cuatro ciudades: Medellín, Bogotá, Cali y Pereira.
- Diferentes productos y precios.
- Fechas distribuidas durante septiembre de 2026.
- Identificadores de venta.
- Clientes generados aleatoriamente.
- Cantidades aleatorias entre una y cinco unidades.

Ejemplo:

```bash
node src/reporte.js 100000
```

Los resultados comerciales de los datos simulados pueden variar entre ejecuciones debido a la generación aleatoria.

## 8. Medición y rendimiento

El archivo `src/medir.js` instrumenta determinadas funciones para contar operaciones y observar cómo crecen al aumentar los datos.

Ejecuta:

```bash
node src/medir.js
```

Se utilizan cuatro tamaños:

- 100 ventas.
- 1.000 ventas.
- 10.000 ventas.
- 100.000 ventas.

### Resultados de operaciones

| Ventas | totalVendido | ventaMayor | totalPorCiudad | primeraVenta |
|---:|---:|---:|---:|---:|
| 100 | 200 | 300 | 400 | 2 |
| 1.000 | 2.000 | 3.000 | 4.000 | 2 |
| 10.000 | 20.000 | 30.000 | 40.000 | 2 |
| 100.000 | 200.000 | 300.000 | 400.000 | 2 |

### Interpretación

Las funciones `totalVendido`, `ventaMayor` y `totalPorCiudad` presentan crecimiento lineal O(n) en las operaciones contabilizadas.

La función `primeraVenta` presenta comportamiento constante O(1).

Las mediciones de operaciones no deben confundirse con tiempos de ejecución en milisegundos.

Para consultar el análisis completo de complejidad temporal, espacial y las mediciones históricas, revisa:

**[RENDIMIENTO.md](RENDIMIENTO.md)**

## 9. Estructura principal del proyecto

```text
cafe-origen-analitica/
│
├── src/
│   ├── datos.js
│   ├── analitica.js
│   ├── catalogo.js
│   ├── generador.js
│   ├── medir.js
│   └── reporte.js
│
├── README.md
├── RENDIMIENTO.md
└── bitacora.md
```

### Responsabilidad de los archivos principales

| Archivo | Responsabilidad |
|---|---|
| `datos.js` | Contiene los registros de ventas de ejemplo. |
| `analitica.js` | Contiene las funciones y algoritmos de análisis. |
| `catalogo.js` | Define los productos y sus precios. |
| `generador.js` | Genera ventas simuladas e instrumenta funciones. |
| `medir.js` | Ejecuta las mediciones de operaciones. |
| `reporte.js` | Integra las funciones y presenta el reporte final. |
| `RENDIMIENTO.md` | Documenta complejidad y resultados experimentales. |
| `bitacora.md` | Registra el proceso de desarrollo y los retos realizados. |

## 10. Reglas de cálculo y consideraciones

- Una venta con cantidad igual a cero no se incluye en los indicadores de ingresos ni unidades.
- El valor de una venta se calcula multiplicando cantidad por precio.
- El ticket promedio se calcula dividiendo el total vendido entre los registros de venta válidos.
- Las ciudades se normalizan para agrupar diferencias de mayúsculas y espacios.
- Los productos se agrupan por nombre, ignorando espacios sobrantes.
- El producto estrella se determina por frecuencia de registros, no por cantidad de unidades.
- El cliente único se determina por frecuencia de registros de compra.
- El combo utiliza dos productos distintos.
- La mejor semana considera siete días consecutivos, incluyendo días sin ventas con valor cero.

**Consideración:** los datos de ejemplo y el catálogo son fuentes distintas. Los precios de algunos productos presentan diferencias entre registros históricos y catálogo, por lo que no deben interpretarse como una lista de precios oficial sin validación comercial.

## 11. Evolución del proyecto

| Etapa | Trabajo realizado |
|---|---|
| v0.1 | Estructura inicial, datos y funciones básicas de análisis. |
| v0.2 | Generación de datos, medición de operaciones y análisis de complejidad. |
| MiniReto 7 | Comparación de complejidad espacial y recorridos. |
| MiniReto 9 | Optimización de clientes recurrentes con Set y Map. |
| MiniReto 10 | Búsqueda de combinaciones y conteo de frecuencias con Map. |
| MiniReto 11 | Optimización mediante ventana deslizante y dos punteros. |
| v1.0 | Integración de las funcionalidades en un reporte analítico completo. |

## 12. Documentación adicional

- [Informe de rendimiento](RENDIMIENTO.md)
- [Bitácora del proyecto](bitacora.md)
- [Repositorio en GitHub](https://github.com/Diddier10/cafe-origen-analitica)

---

**Café Origen Analítica v1.0**

Motor de análisis de ventas desarrollado como proyecto de aprendizaje y aplicación de estructuras de datos, algoritmos y análisis de complejidad con JavaScript.

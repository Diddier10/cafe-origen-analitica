Bitácora del Proyecto: Café Origen Analítica
Microreto 1
Diccionario de datos
El siguiente diccionario describe la estructura base del conjunto de datos crudos (src/datos.js), especificando el tipo de dato técnico, su significado comercial/analítico y las observaciones sobre anomalías o casos borde identificados durante la fase de exploración.
Propiedad	Tipo de Dato	Significado / Descripción	Observaciones y Casos Borde
id	Number (Integer)	Identificador único y secuencial de la transacción de venta.	Secuencia limpia del 1 al 12. No presenta duplicados.
fecha	String (Formato YYYY-MM-DD)	Fecha exacta en que se registró la transacción comercial.	Rango comprendido entre el 2026-09-01 y el 2026-09-06. Formato string ideal para conversiones futuras a objetos Date.
cliente	String	Código identificador único del cliente (ej. C01, C02).	Permite rastrear la frecuencia de compra y lealtad por cliente.
producto	String	Nombre comercial, tipo y presentación del ítem vendido.	Contiene una mezcla de café empacado (grano de 500g y 250g) y accesorios de cafetería (prensa francesa, molino manual). Requiere segmentación analítica posterior.
ciudad	String	Ciudad de destino donde se despacha o ejecuta la venta.	"Caso borde detectado: Inconsistencia tipográfica. La venta 5 registra ""medellín"" en minúscula, mientras que las demás usan Title Case (""Medellín""). Requiere normalización."
cantidad	Number (Integer)	Número de unidades adquiridas del producto en la transacción.	Caso borde detectado: La venta 8 tiene cantidad: 0. Esto representa una anomalía de negocio (transacción nula o error de captura) que debe tratarse analíticamente (exclusión o imputación).
precio	Number (Integer)	Precio unitario del producto en moneda local (Pesos Colombianos - COP).	Valores expresados como enteros (sin decimales). Útil para calcular el valor total de la transacción (cantidad * precio).
Casos borde detectados y decisiones analíticas
Durante la auditoría del conjunto de datos crudos (src/datos.js), se identificaron tres problemas críticos de calidad de datos que afectan la integridad y los futuros cálculos analíticos. A continuación, se detallan los hallazgos y la decisión técnica tomada para cada uno:
1. Inconsistencia tipográfica en la propiedad ciudad
- Problema: La venta con id: 5 tiene registrada la ciudad como "medellín" (en minúscula), mientras que las demás entradas de Medellín utilizan el formato Title Case ("Medellín").
- Riesgo analítico: Los lenguajes de programación y motores de bases de datos son estrictamente sensibles a mayúsculas y minúsculas (case-sensitive). Si agrupamos las ventas por ciudad sin limpiar este campo, JavaScript creará dos categorías separadas ("Medellín" y "medellín"), fragmentando las métricas de venta de la región.
- Decisión técnica: Implementar una función de normalización programática en JavaScript que limpie y estandarice el texto (forzando la primera letra en mayúscula o usando un diccionario de corrección) antes de realizar cualquier agrupación analítica.
2. Anomalía operativa en la propiedad cantidad (Valor Cero)
- Problema: La venta con id: 8 (cliente C06) registra una cantidad: 0 de unidades vendidas, a pesar de tener un precio unitario asignado (42000).
- Riesgo analítico: Incluir este registro en los cálculos de unidades totales vendidas distorsionará los indicadores de volumen. Asimismo, si calculamos el ingreso monetario multiplicando cantidad * precio, aportará un valor de 0, lo cual falsea el ticket promedio si se divide entre el número total de transacciones.
- Decisión técnica: Tratamiento condicional. Los datos crudos (datos.js) se respetan tal como llegaron, pero en los scripts de análisis (analitica.js) se aplicará un filtro para excluir o marcar las transacciones con cantidad <= 0 como "anomalías operativas/ventas anuladas" al calcular métricas de volumen.
3. Comportamiento atípico en la propiedad cliente (Asociación con transacciones nulas)
- Problema: El cliente C06 (asociado a la venta con id: 8) aparece en el historial únicamente con una transacción inválida o nula (cantidad: 0).
- Riesgo analítico: Si calculamos métricas de frecuencia de compra o valor del cliente (Customer Value), este ID aparecerá como un cliente activo que en realidad no generó flujo de caja ni salida de inventario.
- Decisión técnica: En los reportes de rendimiento por cliente, se excluirá a aquellos clientes cuyas transacciones efectivas sumen 0 unidades, evitando sesgar el ranking de mejores compradores con registros fantasmas.
Paso 2
Plan en pseudocódigo para el tablero mínimo
Antes de implementar los cálculos analíticos en el script de JavaScript, se define el diseño algorítmico basado en ciclos manuales (for) y patrones de acumulación, conteo y máximo, incorporando explícitamente el manejo de casos borde (ventas con cantidad cero).
1. Inicialización de Variables de Control (Estado Global del Ciclo)
- totalVendido: Inicia en 0 (Acumulador de ingresos monetarios en COP).
- unidadesTotales: Inicia en 0 (Acumulador de volumen físico de productos).
- ventaMaxima: Inicia en 0 (Patrón máximo para rastrear la transacción más alta).
- transaccionesValidas: Inicia en 0 (Contador de transacciones efectivas procesadas).
2. Diseño Algorítmico por Indicador
A. Venta Total Acumulada y Unidades Totales
- Qué recorres: El arreglo ventas desde el índice i = 0 hasta i < ventas.length.
- Condición aplicada (Caso borde): SI venta.cantidad ES IGUAL A 0 ENTONCES
      Registrar alerta de caso borde
      IGNORAR esta iteración (saltar con continue)
  FIN SI
B. Venta Más Grande (Patrón Máximo)
- Qué recorres: El mismo flujo de transacciones válidas dentro del ciclo.
- Condición aplicada:
  SI valorTransaccion ES MAYOR QUE ventaMaxima ENTONCES
  ventaMaxima = valorTransaccion
  
  FIN SI
C. Ticket Promedio (Cálculo Post-Ciclo)
- Cuándo se ejecuta: Una vez finalizado el ciclo for completo.
- Condición de seguridad:
  SI transaccionesValidas ES MAYOR QUE 0 ENTONCES
  ticketPromedio = totalVendido / transaccionesValidas
  
  SINO
  ticketPromedio = 0 (Evita error por división entre cero)
  
  FIN SI
Comportamiento con arreglo vacío
Regla de venta válida
Una venta es válida si su cantidad es distinta de 0.
Valores devueltos
Función	Arreglo vacío []	Solo ventas con cantidad 0	Justificación
valorVenta(venta)	No aplica (recibe una venta, no un arreglo)	0	Cantidad × precio
totalVendido(ventas)	0	0	Suma de nada; valor inicial del acumulador
unidadesVendidas(ventas)	0	0	Igual que el total
ventaMayor(ventas)	null	null	No existe una venta mayor; no se inventa un registro. Quien la use debe comprobar si es null antes de leer .id o .producto
ticketPromedio(ventas)	0	0	"Evita dividir entre 0 (daría NaN); en el tablero se lee como ""sin ventas"""
ventasPorCiudad(ventas, ciudad)	0	0	No hay ventas en esa ciudad
1. totalVendido: patrón acumulador (datos corregidos)
Inicio: total = 0. Regla: si cantidad === 0, se salta la venta.
Iter.	ID	Cantidad	Precio	¿Se salta?	valorVenta	total antes	total después
1	1	2	42.000	No	84.000	0	84.000
2	2	1	26.000	No	26.000	84.000	110.000
3	3	1	95.000	No	95.000	110.000	205.000
4	4	1	42.000	No	42.000	205.000	247.000
5	5	3	45.000	No	135.000	247.000	382.000
6	6	2	26.000	No	52.000	382.000	434.000
7	7	1	120.000	No	120.000	434.000	554.000
8	8	0	42.000	Sí	(no se calcula)	554.000	554.000
9	9	2	45.000	No	90.000	554.000	644.000
10	10	4	42.000	No	168.000	644.000	812.000
11	11	1	95.000	No	95.000	812.000	907.000
12	12	3	26.000	No	78.000	907.000	985.000
Resultado a mano: 985.000. Programa: 985.000. Coincide.
2. ventaMayor: patrón máximo (datos corregidos)
Inicio: ventaMaxValor = -1, ventaMaxRegistro = null. Se actualiza solo si valor > ventaMaxValor.
Iter.	ID	valorVenta	¿Se salta?	¿Valor > máximo actual?	Máximo después	Registro guardado
1	1	84.000	No	Sí (84.000 > -1)	84.000	ID 1
2	2	26.000	No	No	84.000	ID 1
3	3	95.000	No	Sí	95.000	ID 3
4	4	42.000	No	No	95.000	ID 3
5	5	135.000	No	Sí	135.000	ID 5
6	6	52.000	No	No	135.000	ID 5
7	7	120.000	No	No	135.000	ID 5
8	8	(no se calcula)	Sí	n/a	135.000	ID 5
9	9	90.000	No	No	135.000	ID 5
10	10	168.000	No	Sí	168.000	ID 10
11	11	95.000	No	No	168.000	ID 10
12	12	78.000	No	No	168.000	ID 10
Resultado a mano: registro ID 10, valor 168.000. Programa: ID 10, 168.000. Coincide.
3. ticketPromedio: patrón contador + acumulador (datos corregidos)
Inicio: contadorValidas = 0. El contador sube con cada venta de cantidad !== 0. La traza del contador no cambia (11 ventas válidas, el ID 8 se excluye).

Ticket = 985.000 ÷ 11 = 89.545,4545…

Resultado a mano: 89.545,4545… Programa: 89.545,45454545454. Coincide.
4. ventasPorCiudad(ventas, "Medellín"): acumulador con normalización
Inicio: total = 0. Buscada normalizada: "medellín".
ID	Ciudad en los datos	Normalizada	¿Coincide?	valorVenta	total después
1	"""Medellín"""	"""medellín"""	Sí	84.000	84.000
4	"""Medellín"""	"""medellín"""	Sí	42.000	126.000
5	"""medellín """	"""medellín"""	Sí	135.000	261.000
11	"""Medellín"""	"""medellín"""	Sí	95.000	356.000
Las demás ventas son de Bogotá, Cali o Pereira y no suman.

Resultado a mano: 356.000. Programa: 356.000. Coincide.
qué pregunta responde cada función
Las cinco preguntas de la sesión: ¿qué recorro?, ¿qué filtro?, ¿qué transformo?, ¿qué acumulo?, ¿cómo agrupo?

Regla de venta válida: cantidad !== 0. Las ventas con cantidad 0 se filtran en todas las funciones.
1. Versiones con ciclo (for...of)
Función	¿Qué recorro?	¿Qué filtro?	¿Qué transformo?	¿Qué acumulo?	¿Cómo agrupo?
valorVenta(venta)	Nada: recibe una sola venta	Nada	La venta en su valor: cantidad × precio	Nada	No agrupo
totalVendido(ventas)	Cada venta de ventas	Salto las de cantidad === 0	Cada venta en su valor con valorVenta	total, inicia en 0; sumo cada valor	No agrupo
unidadesVendidas(ventas)	Cada venta de ventas	Salto las de cantidad === 0	Nada: uso venta.cantidad directo	totalUnidades, inicia en 0; sumo cada cantidad	No agrupo
ventaMayor(ventas)	Cada venta de ventas	Salto las de cantidad === 0	Cada venta en su valor con valorVenta	No sumo: guardo el máximo. ventaMaxValor inicia en -1 y ventaMaxRegistro en null; actualizo solo si el valor es estrictamente mayor (en empate gana la primera). Devuelve el registro completo	No agrupo
ticketPromedio(ventas)	Cada venta de ventas, para contar	Cuento solo las de cantidad !== 0	Nada propio: el total lo calcula totalVendido	contadorValidas, inicia en 0. Resultado: total ÷ contador; si el contador es 0, devuelve 0	No agrupo
ventasPorCiudad(ventas, ciudad)	Cada venta de ventas	Salto cantidad 0, ciudad que no es texto y ciudad distinta de la buscada	La ciudad buscada y la de cada venta a trim().toLowerCase(); cada venta que pasa, a su valor	total, inicia en 0	No agrupo: una sola ciudad, elegida por filtro
2. Versiones con métodos de arreglo (sufijo M)
Función	¿Qué recorro?	¿Qué filtro? (filter)	¿Qué transformo? (map)	¿Qué acumulo? (reduce)	¿Cómo agrupo?
totalVendidoM(ventas)	ventas completo, de forma implícita (sin for)	cantidad !== 0	Cada venta en su valor con valorVenta	Suma, valor inicial 0	No agrupo
unidadesVendidasM(ventas)	ventas completo, de forma implícita	cantidad !== 0	Cada venta en su cantidad	Suma, valor inicial 0	No agrupo
ventasPorCiudadM(ventas, ciudad)	ventas completo, de forma implícita	cantidad !== 0, ciudad de la venta en texto y ciudad normalizada igual a la buscada	Cada venta en su valor con valorVenta	Suma, valor inicial 0	No agrupo: una sola ciudad, elegida por filtro
3. Agrupaciones y ranking (objeto como diccionario)
Función	¿Qué recorro?	¿Qué filtro?	¿Qué transformo?	¿Qué acumulo?	¿Cómo agrupo?
totalPorCiudad(ventas)	Cada venta de ventas	Salto cantidad 0 y ciudad que no es texto	La ciudad en clave con trim().toLowerCase(); la venta en su valor	totales[ciudad], cada clave inicia en 0 la primera vez que aparece; sumo el valor	"Por ciudad normalizada: ""Bogotá"" y ""Bogotá "" quedan en la clave bogotá"
unidadesPorProducto(ventas)	Cada venta de ventas	Salto cantidad 0 y producto que no es texto	El producto en clave con trim()	unidades[producto], cada clave inicia en 0; sumo venta.cantidad	Por producto con nombre completo (con gramaje)
topProductosPorValor(ventas, k)	Dos recorridos: las ventas, para acumular, y las claves del diccionario, para armar el ranking	Salto cantidad 0 y producto que no es texto. Si k no es un entero mayor o igual a 0, devuelve []	La venta en su valor; cada clave en un objeto { producto, valor }	valores[producto], cada clave inicia en 0; sumo el valor	Por producto con nombre completo. Después ordeno un arreglo nuevo de mayor a menor valor (empate: por nombre) y tomo los primeros k con slice(0, k). No modifico ventas
4. Correspondencia ciclo → método
En el ciclo	En los métodos
if (venta.cantidad === 0) continue;	filter((venta) => venta.cantidad !== 0)
valorVenta(venta) o venta.cantidad	map(...)
total += valor; con total iniciando en 0	reduce((acumulado, valor) => acumulado + valor, 0)
Arreglo vacío: el ciclo no entra y devuelve 0	El valor inicial 0 evita que reduce falle
Depuración de los errores reportados por la gerente
Aviso de método: no se tuvo el código de la versión preliminar del compañero. Las versiones
defectuosas de src/reproducir_errores.js son reconstrucciones mínimas hechas a partir de cada
síntoma: demuestran qué causa puede producirlo, no que esa fuera la causa real de su versión.
Reproducción: node src/reproducir_errores.js
Error 1: "Bogotá aparecía dos veces"
Síntoma: en el reporte, una misma ciudad aparece como dos filas distintas, cada una con una parte del total.

Entrada que lo produce: ventas cuya ciudad se escribe distinto para la misma ciudad. Con los datos
reales ocurre con "Medellín" (IDs 1, 4 y 11) y "medellín " (ID 5), que dan 5 grupos en vez de 4.
Para Bogotá, una entrada equivalente es ["Bogotá", "Bogotá "].

Hipótesis y prueba realizada (versión defectuosa: agrupa por la ciudad tal cual viene):
Hipótesis	Entrada	Defectuosa	Versión actual	Estado
H1: espacio al final	"""Bogotá"", ""Bogotá """	2 grupos	1 grupo	Corregido
H1: otra capitalización	"""Bogotá"", ""BOGOTÁ"""	2 grupos	1 grupo	Corregido
H1: espacio no separable	"""Bogotá"", ""Bogotá\u00A0"""	2 grupos	1 grupo	Corregido
H2: tilde como carácter combinado	"""Bogotá"", ""Bogota\u0301"""	2 grupos	2 grupos	Persiste
H3: sin tilde	"""Bogotá"", ""Bogota"""	2 grupos	2 grupos	Persiste
Datos reales (datos.js)	"""Medellín"", ""medellín """	5 grupos	4 grupos	Corregido
Causa: la clave del grupo era el texto crudo de la ciudad, así que cualquier diferencia de escritura
creaba un grupo nuevo. En H2, "Bogotá" tiene 6 caracteres y la otra variante 7 (la tilde es un carácter
aparte), pero se ven idénticas en pantalla, lo que la hace la más difícil de detectar a simple vista.

Corrección aplicada (H1 y datos reales): la clave sale de formatearCiudad (trim(), minúsculas e
inicial de cada palabra en mayúscula) en totalPorCiudad, y ventasPorCiudad compara con trim() y
toLowerCase(). Cubierto por aserciones en reproducir_errores.js.

Pendiente (H2 y H3): la normalización actual no unifica la tilde combinada ni la ausencia de tilde.
Requiere decidir entre: A) normalizar la forma Unicode (normalize('NFC')) y mantener la tilde, o
B) además ignorar las tildes al agrupar. No está corregido.
Error 2: ticket promedio NaN al filtrar un día sin ventas
Síntoma: el ticket promedio mostraba NaN en lugar de un valor.

Entrada que lo produce: un día sin ventas (ventasDelDia(ventas, "2026-09-07") devuelve []),
o un día en que solo hay ventas de cantidad 0.

Hipótesis y prueba realizada:
Hipótesis	Entrada	Defectuosa	Versión actual	Estado
H1: división 0 ÷ 0 sin guarda	día sin ventas []	NaN	0 (ciclo y métodos)	Corregido
H1: división 0 ÷ 0 sin guarda	solo cantidad 0	NaN	0 (ciclo y métodos)	Corregido
H2: dato inválido (cantidad sin definir)	un registro sin cantidad	NaN	NaN	Persiste
La H2 no es el síntoma reportado (un día sin ventas), pero es otra ruta hacia el mismo NaN.

Causa (H1): la versión defectuosa divide el total (0) entre el número de ventas válidas (0) sin
revisar que sea cero, y 0 ÷ 0 da NaN en JavaScript.

Corrección aplicada: ticketPromedio y ticketPromedioM devuelven 0 cuando no hay ventas válidas,
antes de dividir. Demostración: con el día sin ventas, las 15 funciones que reciben ese resultado
devuelven 0, null, {} o [], sin NaN, y el reporte muestra "Ticket promedio por compra: $ 0".
Verificado también con una mutación: al quitar la guarda, el script falla.

Pendiente (H2): la validación de datos de entrada (cantidad o precio no numéricos) no está implementada.
DÍA 2 — PREDICCIONES Y ANÁLISIS DE COMPLEJIDAD
A. Funciones ya medidas (NO es predicción previa)
En una corrida exploratoria anterior, documentada antes de las mediciones finales de este cierre, se trabajó con n = 1.000, 10.000, 100.000 y 500.000. En esa corrida, las operaciones de las tres funciones crecieron ×10 al multiplicar n por 10. La medición final reproducible del MiniReto 5 se presenta más adelante con n = 100, 1.000, 10.000 y 100.000.
Función	Operaciones medidas	Multiplicador al pasar de n a 10n
totalVendido	2n	×10
ventaMayor	3n	×10
totalPorCiudad	4n	×10
B. Predicciones previas a la medición (funciones sin instrumentar)
Función	Predicción personal	Predicción de Claude	Razonamiento	Medición disponible	¿Coincide?
unidadesVendidas	No registrada antes de medir	×10 (≈ 2n)	Un solo for...of. Por elemento: 1 visita + cantidad === 0.	3,2–3,4 ms con 1M; razón ×10,4–×10,8 desde 100k	La predicción de Claude coincide con el orden lineal. La predicción personal no es evaluable.
ticketPromedio	No registrada antes de medir	×10 (≈ 4n)	Dos recorridos: uno para contar las válidas y otro dentro de totalVendido. La división y la guarda son operaciones fijas.	6,6–6,8 ms con 1M; razón aproximada ×10,6	La predicción de Claude coincide con el orden lineal. La predicción personal no es evaluable.
ventasPorCiudad	No registrada antes de medir	×10 (≈ 4n)	Un recorrido. Por elemento: visita, cantidad === 0, typeof ciudad, comparación con la ciudad buscada.	24,5–26,6 ms con 1M; razón ×10,4–×11,5	La predicción de Claude coincide con el orden lineal. La predicción personal no es evaluable.
unidadesPorProducto	No registrada antes de medir	×10 (≈ 4n)	Igual que totalPorCiudad: visita, cantidad, typeof y comprobación de clave.	37,7–38,1 ms con 1M; razón ×9,4–×10,1	La predicción de Claude coincide aproximadamente con el orden lineal. La predicción personal no es evaluable.
topProductosPorValor (k = 3)	No registrada antes de medir	×10 (≈ 4n + una constante)	Un recorrido para acumular, más ordenar los p productos distintos. Con p = 6 fijo, esa ordenación cuesta una constante. Si p creciera con n, la ordenación dominaría y pasaría a ser n log n.	41,5–41,8 ms con 1M; razón ×10,2–×10,3	La predicción de Claude coincide bajo el supuesto de p fijo. La predicción personal no es evaluable.
ventasDelDia	No registrada antes de medir	×10	Un filter: visita y comparaciones por elemento. Devuelve un arreglo nuevo.	14,4–15,0 ms con 1M; razón ×10,6–×11,3	La predicción de Claude coincide con el orden lineal. La predicción personal no es evaluable.
Versiones M (totalVendidoM, unidadesVendidasM, ventasPorCiudadM, ventaMayorM, ticketPromedioM)	No registrada antes de medir	×10	Encadenan filter, map y reduce, entre 2 y 4 pasadas. Una cantidad constante de pasadas no cambia el orden de crecimiento. El costo extra está en la memoria: arreglos intermedios.	Razones observadas entre ×9,8 y ×14,9 según la función; ver tabla de mediciones de nivel B y C	El orden lineal se mantiene; los factores constantes y temporales son mayores que ×10 en algunas funciones. La predicción personal no es evaluable.
valorVenta	No registrada antes de medir	×1	No recorre datos: una multiplicación por llamada, sin importar n.	No medida de forma aislada	No evaluable experimentalmente; por inspección del código es O(1).
formatearCiudad	No registrada antes de medir	×1 por llamada	El largo del nombre de ciudad no depende de n. Se llama n veces desde totalPorCiudad.	No medida de forma aislada	No evaluable experimentalmente; por inspección, su costo es constante respecto a n si el texto tiene longitud acotada.
Predicción general
Ninguna función del motor actual debería crecer más que linealmente, mientras el número de productos
y ciudades distintos se mantenga fijo. Con esa condición no espero una función cuadrática.
Predicciones contra resultados, y clasificación Big O
La tabla conserva las predicciones de Claude y deja explícito que no se registraron predicciones personales previas para estas funciones. Por honestidad metodológica, no se rellenan retrospectivamente como si se hubieran formulado antes de medir. Las tres funciones instrumentadas ya estaban medidas cuando se escribió aquella predicción y por eso se identifican como mediciones previas, no como aciertos predictivos.
Tiempos medidos en un entorno de pruebas: los milisegundos absolutos cambian de equipo a equipo; las
razones entre tamaños deberían parecerse.
1. Funciones con contador de operaciones (nivel A)
Función	Operaciones medidas	Predicción	Clasificación	Justificación
totalVendido	2n (200 / 2.000 / 20.000 / 200.000)	×10 (ya medida, no es predicción previa)	O(n)	Un solo for...of: por elemento, 1 visita + 1 comparación. Al multiplicar n por 10, las operaciones se multiplican por 10,00 en las tres transiciones.
ventaMayor	3n (300 / 3.000 / 30.000 / 300.000)	×10 (ya medida)	O(n)	Un solo for...of: 1 visita + 1 comparación + la comparación valor > ventaMaxValor. Cada transición da x10,00.
totalPorCiudad	4n (400 / 4.000 / 40.000 / 400.000)	×10 (ya medida)	O(n)	Un solo for...of: visita + 3 comparaciones. Buscar la clave en el diccionario no depende de n. Cada transición da x10,00.
primeraVenta	2 en todos los tamaños	×1 (similar a valorVenta)	O(1)	No tiene ciclo: compara con el arreglo vacío y lee ventas[0]. Con 100 y con 100.000 ventas hace 2 operaciones; cada transición da x1,00.
2. Funciones sin contador (nivel B y C)
Tiempo en ms con n = 1.000.000 y razón al pasar de 100.000 a 1.000.000 (rango de las dos corridas).
Si el tiempo crece como n^k: razón ≈ 10 equivale a k ≈ 1 (lineal); razón ≈ 100 equivaldría a k ≈ 2.
Función	ms (n = 1M)	Razón 100k -> 1M	Predicción	Clasificación	Justificación
unidadesVendidas	3,2 a 3,4	x10,4 a x10,8	×10 (≈ 2n)	O(n)	Un for...of, igual que totalVendido. Tiempo casi idéntico (3,3 ms).
ticketPromedio	6,6 a 6,8	x10,6	×10 (≈ 4n)	O(n)	Dos recorridos (cuenta las válidas y luego totalVendido). Tarda 2,0 veces lo que totalVendido, como se esperaba con dos pasadas. Dos pasadas siguen siendo O(n).
ventasPorCiudad	24,5 a 26,6	x10,4 a x11,5	×10 (≈ 4n)	O(n)	Un for...of; por elemento, trim y toLowerCase sobre un texto de largo acotado.
unidadesPorProducto	37,7 a 38,1	x9,4 a x10,1	×10 (≈ 4n)	O(n)	Un for...of con diccionario. Buscar y sumar en el diccionario no depende de n.
topProductosPorValor (k = 3)	41,5 a 41,8	x10,2 a x10,3	×10 (≈ 4n + constante)	O(n) con p fijo	Un recorrido de n ventas, más ordenar los p productos distintos: O(n + p log p). Con p = 6 la ordenación es despreciable. Ver la sección 3.
ventasDelDia	14,4 a 15,0	x10,6 a x11,3	×10	O(n)	Un solo filter.
totalVendidoM	51,8 a 52,4	x12,6 a x13,4	×10	O(n)	filter, map y reduce: tres pasadas. Una cantidad constante de pasadas sigue siendo O(n).
unidadesVendidasM	45,7 a 48,4	x13,3	×10	O(n)	Igual: tres pasadas.
ventasPorCiudadM	38,5 a 47,3	x9,8 a x11,6	×10	O(n)	Igual: tres pasadas.
ventaMayorM	34,5 a 36,5	x14,0 a x14,9	×10	O(n)	filter y reduce: dos pasadas.
ticketPromedioM	76,0 a 78,3	x13,9	×10	O(n)	filter y luego totalVendidoM: cuatro pasadas en total.
valorVenta	no medida	n/a	×1	O(1)	Una multiplicación; no recorre datos. Solo el código.
formatearCiudad	no medida	n/a	×1 por llamada	O(1) respecto a n	Trabaja sobre un texto cuyo largo no depende de n. Se llama n veces desde totalPorCiudad, que aporta el O(n). Solo el código.
3. Qué acertó la predicción y qué no
Acertó
- Ninguna función crece más que linealmente en operaciones, y no apareció ninguna cuadrática.
- Las funciones de un solo recorrido se multiplican por 10 (x10,00 exacto con el contador y entre x10 y x11 con el tiempo).
- ticketPromedio cuesta el doble que totalVendido: dos recorridos.
- totalPorCiudad tiene un costo por elemento mucho mayor que totalVendido.
Falló o quedó incompleta
- Las versiones M no crecen ×10 en tiempo. Se multiplican por x13 a x15 al pasar de 100.000 a 1.000.000, aunque en operaciones sean O(n). La predicción decía que el costo extra estaría en la memoria (arreglos intermedios) y sigue siendo la explicación más probable, pero no la medí: no está confirmada. Es el punto de partida del análisis de memoria.
- El contador no ve el costo real. totalPorCiudad hace solo 2 veces las operaciones de totalVendido (4n contra 2n), pero tarda unas 64 veces más (≈ 211 ms contra 3,3 ms con 1M). La diferencia está en trim, toLowerCase, split, map y join, que la regla de conteo no cuenta. Dos funciones con la misma clase Big O pueden diferir en costo por factores enormes.
- Las cifras por elemento de las funciones sin contador (≈ 2n, ≈ 4n) siguen sin verificar. Solo se verificó el comportamiento ×10.
4. Casos que no encajan limpiamente
- topProductosPorValor: O(n) solo mientras el número de productos distintos (p) se mantenga fijo. Si p creciera con n, la ordenación pasaría a dominar y la clase sería O(n log n).
- ticketPromedio con n = 10.000 dio un tiempo anómalo (0,023 ms, menos que el de totalVendido, 0,07 ms, que además es una parte de ella). Es un artefacto de medición con tamaños pequeños, no una propiedad del código. Con tamaños grandes la razón es normal (x10,6). Por eso la tabla usa el paso de 100.000 a 1.000.000.
- Las funciones de un solo recorrido muestran razones de x4 a x5 al pasar de 10.000 a 100.000. A n pequeña pesan el calentamiento del motor y los costos fijos de cada llamada, y no el recorrido.
5. Conclusión
Clase	Funciones
O(1)	primeraVenta, valorVenta, formatearCiudad (respecto a n)
O(n)	Todas las demás
O(n²)	Ninguna
DÍA 3 — MINIRETO 6: Diagnóstico de clientes recurrentes
1. Objetivo
Identificar los clientes que realizaron más de una compra y analizar el rendimiento de la función clientesRecurrentes(ventas) cuando aumenta el número de registros.

La función utiliza ciclos anidados para comparar los clientes de diferentes ventas y includes() para evitar agregar clientes repetidos al resultado.
2. Verificación con los datos del Día 1
Se ejecutó la función con las 12 ventas originales de src/datos.js.

Resultado obtenido:
['C01', 'C02', 'C03']
Comprobación:
Cliente	Apariciones	¿Es recurrente?
C01	3	Sí
C02	2	Sí
C03	2	Sí
C04	1	No
C05	1	No
C06	1	No
C07	1	No
C08	1	No
Resultado: la función devuelve correctamente los tres clientes recurrentes esperados.
3. Traza manual con cinco ventas
Para analizar el funcionamiento de los ciclos se utiliza el siguiente ejemplo:
Venta	Cliente
1	C01
2	C02
3	C01
4	C03
5	C02
El primer ciclo selecciona una venta y el segundo la compara con todas las ventas posteriores.
Venta seleccionada	Comparaciones realizadas
1	4
2	3
3	2
4	1
5	0
Total	10
Durante estas comparaciones se identifican C01 y C02 como clientes recurrentes. La función evita agregarlos más de una vez mediante includes().
4. Generalización de las comparaciones
Para un arreglo de n ventas, el primer ciclo realiza:
- n - 1 comparaciones desde la primera venta.
- n - 2 desde la segunda.
- Y así sucesivamente hasta llegar a una comparación.
La suma es:

C(n) = (n - 1) + (n - 2) + ... + 1

La fórmula resultante es:

C(n) = n(n - 1) / 2

Esto representa un crecimiento cuadrático en el número de comparaciones entre parejas de ventas.

Predicción: cuando se duplica la cantidad de ventas, el número de comparaciones se aproxima a cuatro veces el anterior.
5. Predicción de crecimiento antes de medir
Ventas (n)	Comparaciones previstas
1.000	499.500
2.000	1.999.000
4.000	7.998.000
8.000	31.996.000
16.000	127.992.000
Estas cantidades corresponden a las comparaciones entre parejas de ventas. No incluyen el costo adicional de includes(), que se analizará por separado.
DÍA 3 — RESULTADOS DE RENDIMIENTO: CLIENTES RECURRENTES
1. Mediciones experimentales
Se ejecutó la función clientesRecurrentes() con diferentes cantidades de ventas, utilizando console.time() y console.timeEnd().
Cantidad de ventas	Tiempo de ejecución
1.000	5,756 ms
2.000	17,161 ms
4.000	62,364 ms
8.000	341,228 ms
16.000	1,098 s
100.000	82,478 s
Al duplicar los datos, el tiempo de ejecución tiende a crecer aproximadamente cuatro veces, aunque existen variaciones. Esto evidencia un comportamiento cercano al crecimiento cuadrático en las pruebas realizadas.
2. Prueba con 100.000 ventas
La estimación inicial para 100.000 ventas fue de aproximadamente 40 segundos. Sin embargo, el resultado real fue de 82,478 segundos.

La diferencia demuestra que las estimaciones basadas en mediciones pequeñas pueden presentar desviaciones cuando aumenta considerablemente el volumen de datos.

La prueba se completó en menos de dos minutos, por lo que cumplió la condición establecida en la actividad.
3. Estimación para 1.000.000 de ventas
Tomando como referencia el resultado real de 100.000 ventas y suponiendo un crecimiento cuadrático:

T(1.000.000) = 82,478 × (1.000.000 / 100.000)²

T(1.000.000) = 8.247,8 segundos

Esto equivale aproximadamente a 2 horas y 17 minutos.

Esta cifra es una proyección matemática, no un resultado experimental. No se ejecutó la prueba con un millón de ventas debido al tiempo estimado.
4. Análisis del costo de includes()
La función includes() busca un elemento recorriendo el arreglo de clientes recurrentes. Por tanto, su costo no es constante: depende de la cantidad de elementos que tenga que revisar.

La implementación tiene dos ciclos anidados que realizan n(n-1)/2 comparaciones entre ventas. Además, includes() agrega trabajo cuando se encuentran clientes iguales.

El doble ciclo realiza Θ(n²) comparaciones entre parejas de ventas. includes() no es O(1): cada llamada puede recorrer una parte o todo el arreglo recurrentes. En una distribución desfavorable, pueden acumularse muchos clientes recurrentes y realizarse muchas búsquedas sobre un arreglo que también crece; bajo ese escenario, el costo total teórico de esta implementación puede alcanzar O(n³).

En el generador utilizado para estas pruebas, el número de clientes distintos crece aproximadamente con n y cada cliente aparece unas pocas veces. En esa distribución, includes() añade trabajo que puede mantener el comportamiento observado cerca de O(n²). Por eso la clasificación observada en los datos no elimina el peor caso teórico: son dos análisis distintos.
5. Conclusión para el gerente
La función permite identificar correctamente los clientes recurrentes, pero su rendimiento disminuye considerablemente cuando aumenta el volumen de ventas. Con 100.000 registros tardó 82,478 segundos, mientras que la proyección para un millón de registros supera las dos horas.

Por esta razón, no se recomienda utilizar esta implementación sin optimizaciones en sistemas que deban procesar grandes cantidades de ventas. Una alternativa sería utilizar un Set o un objeto Map para registrar los clientes y evitar búsquedas repetidas con includes(). Esto permitiría reducir significativamente el costo de procesamiento.
CIERRE DE LOS MINIRETOS 5 Y 6
Estado final del MiniReto 5 — Medición de operaciones
Requisito	Evidencia / estado
Generar ventas de distintos tamaños	src/generador.js; tamaños probados: 100, 1.000, 10.000 y 100.000.
Instrumentar las cuatro funciones	totalVendidoContado, ventaMayorContado, totalPorCiudadContado y primeraVentaContada.
Contar operaciones	src/medir.js utiliza contadores y calcula los multiplicadores entre tamaños.
Presentar resultados con console.table()	Implementado y comprobado en dos tablas: operaciones y crecimiento.
Clasificar complejidad	Las tres funciones de recorrido se comportan como O(n); primeraVenta se comporta como O(1).
Documentar predicciones y resultados	Se conservan las predicciones de Claude y se señala que no hay predicciones personales previas registradas.
Resultados finales de los contadores
Ventas	totalVendido	ventaMayor	totalPorCiudad	primeraVenta
100	200	300	400	2
1.000	2.000	3.000	4.000	2
10.000	20.000	30.000	40.000	2
100.000	200.000	300.000	400.000	2
Interpretación: al multiplicar n por 10, las operaciones de las tres funciones lineales también se multiplican por 10. primeraVenta mantiene 2 operaciones, independientemente del tamaño del arreglo.
Estado final del MiniReto 6 — Clientes recurrentes
Requisito	Evidencia / estado
Implementar clientesRecurrentes(ventas)	Implementada y exportada desde src/analitica.js.
Probar con los datos originales	src/prueba_recurrentes.js; resultado C01, C02, C03.
Explicar la traza de cinco ventas	10 comparaciones entre parejas de ventas.
Generalizar las comparaciones	C(n) = n(n - 1) / 2.
Medir los cinco tamaños solicitados	src/medir_recurrentes.js; 1.000, 2.000, 4.000, 8.000 y 16.000.
Evaluar 100.000 ventas	Ejecutado: 82,478 segundos, por debajo del límite de dos minutos.
Estimar un millón de ventas	Aproximadamente 8.247,8 segundos (2 h 17 min); no se ejecutó.
Analizar includes() y comunicar recomendación	Documentado en el análisis y la conclusión para el gerente.
Resultados experimentales del MiniReto 6
Ventas	Tiempo medido
1.000	5,756 ms
2.000	17,161 ms
4.000	62,364 ms
8.000	341,228 ms
16.000	1,098 s
100.000	82,478 s
Interpretación: las mediciones realizadas se acercan a un crecimiento cuadrático para la distribución de datos generada. La estimación de un millón de ventas es una extrapolación cuadrática y no una medición real. El peor caso teórico puede ser mayor por el costo de includes().
# MiniReto 7: Análisis de complejidad espacial

## 1. Comparación de las implementaciones de totalCiudad

Se implementaron dos versiones para calcular el total vendido en una ciudad.

**Versión encadenada (`totalCiudadCadena`):**

Utiliza los métodos `map`, `filter`, `map` y `reduce`. Realiza cuatro recorridos sobre los datos y crea tres arreglos intermedios. Además, el primer `map` genera objetos nuevos para normalizar las ciudades.

- Complejidad temporal: O(n).
- Complejidad espacial: O(n).
- Recorridos: 4.
- Arreglos nuevos: 3.

**Versión de una pasada (`totalCiudadUnaPasada`):**

Utiliza un único ciclo `for` y una variable acumuladora. Compara las ciudades y suma el valor de las ventas correspondientes sin crear arreglos intermedios.

- Complejidad temporal: O(n).
- Complejidad espacial: O(1).
- Recorridos: 1.
- Arreglos nuevos: 0.

## 2. Comparación de complejidad temporal

Aunque la versión encadenada realiza cuatro recorridos, cada uno tiene un crecimiento proporcional a n.

O(n) + O(n) + O(n) + O(n) = O(4n) = O(n).

Al eliminar las constantes, ambas implementaciones tienen complejidad temporal O(n). Sin embargo, la versión de una pasada realiza menos recorridos y evita operaciones adicionales de creación de estructuras.

## 3. Clasificación de complejidad espacial del motor

Se clasificaron las funciones según la memoria auxiliar que utilizan:

| Función | Complejidad espacial |
|---|---|
| valorVenta | O(1) |
| totalVendido | O(1) |
| unidadesVendidas | O(1) |
| ventaMayor | O(1) |
| ticketPromedio | O(1) |
| ventasPorCiudad | O(1) |
| totalVendidoM | O(n) |
| unidadesVendidasM | O(n) |
| ventasPorCiudadM | O(n) |
| ventaMayorM | O(n) |
| ticketPromedioM | O(n) |
| totalPorCiudad | O(c) |
| unidadesPorProducto | O(p) |
| topProductosPorValor | O(p) |
| ventasDelDia | O(n) |
| clientesRecurrentes | O(r) |
| totalCiudadCadena | O(n) |
| totalCiudadUnaPasada | O(1) |

Donde n representa el número de ventas, c el número de ciudades distintas, p el número de productos distintos y r el número de clientes recurrentes.

**Análisis de totalPorCiudad:** utiliza un objeto para almacenar el total acumulado de cada ciudad. Su memoria depende del número de ciudades distintas, por eso es O(c).

**Análisis de topProductosPorValor:** crea un objeto para acumular los valores por producto y posteriormente genera arreglos para construir, copiar y ordenar el ranking. Su complejidad espacial es O(p).

## 4. Prueba de equivalencia

Se generaron 10.000 ventas utilizando `generador.js` y se ejecutaron las dos implementaciones con la misma información y la misma ciudad.

Los resultados obtenidos fueron iguales, por lo que la prueba confirmó que ambas implementaciones entregan el mismo total para ese conjunto de datos.

## 5. Decisión técnica

Se seleccionó `totalCiudadUnaPasada` como implementación recomendada para el motor.

Aunque la versión encadenada ofrece una lectura más declarativa, la versión de una pasada utiliza menos memoria auxiliar, realiza un solo recorrido y obtiene el mismo resultado.

Esta decisión prioriza el uso eficiente de los recursos del servidor, especialmente porque el marketplace puede procesar grandes cantidades de ventas y necesita controlar el consumo de memoria.
### MiniReto 8 — Revisión por pares

**Revisor:** Compañero de equipo (revisión simulada para fines académicos).

**Observación recibida:**

Se identificó que `clientesRecurrentes` representa el principal riesgo de rendimiento del motor, debido a sus ciclos anidados y al uso de `includes()` para buscar clientes recurrentes. Se recomendó utilizar estructuras como `Map` o `Set` para evitar búsquedas repetitivas. También se destacó el mejor rendimiento de `totalCiudadUnaPasada` frente a `totalCiudadCadena`.

**Respuesta del desarrollador:**

Estoy de acuerdo con la observación. La medición de `clientesRecurrentes` con 10.000 ventas registró un tiempo de 406,822 ms, lo que confirma que necesita optimización. Se acepta la recomendación de utilizar `Map` o `Set` en una futura versión para mejorar su rendimiento. Esta optimización no se implementa en v0.2 porque el objetivo de esta entrega es documentar y analizar el rendimiento actual del motor.

**Decisión:** Mantener la implementación actual de `clientesRecurrentes` en v0.2 y registrar su optimización como prioridad para la siguiente versión.

## MiniReto 9 — Optimización de clientes recurrentes

### 1. Entender

El problema consiste en identificar los clientes que realizaron más de una compra dentro de un arreglo de ventas.

- **Entrada:** arreglo de ventas con identificador de cliente.
- **Salida:** arreglo de clientes recurrentes sin duplicados.
- **Restricción:** procesar 100.000 ventas en menos de un segundo.
- **Condición:** las versiones optimizadas deben devolver los mismos resultados que la implementación original.

### 2. Ejemplos y casos borde

Se utilizaron los siguientes casos:

- Clientes A, B, A, C, B: resultado A y B.
- Clientes A, B, C: resultado vacío.
- Cliente A, A, A: resultado A.
- Arreglo vacío: resultado vacío.
- Un solo cliente: resultado vacío.

También se probaron los datos del Día 1 y 5.000 ventas generadas.

### 3. Fuerza bruta

La solución original utiliza dos ciclos anidados para comparar los clientes y `includes()` para evitar registrar un cliente recurrente más de una vez.

Su complejidad temporal puede alcanzar O(n³) en el peor caso teórico debido a las búsquedas repetidas dentro del arreglo de recurrentes. En las mediciones se observa un crecimiento muy elevado.

### 4. Idea de optimización

Se identificaron dos alternativas:

- **Set:** utilizar un conjunto de clientes vistos y otro conjunto de clientes recurrentes. Con `has()` se comprueba si el cliente ya apareció y con `add()` se registra.
- **Map:** utilizar una estructura clave–valor para contar las compras de cada cliente. Después se seleccionan aquellos cuyo contador sea mayor que uno.

Ambas alternativas evitan comparar repetidamente todos los registros.

### 5. Implementación

Se implementaron las funciones:

- `clientesRecurrentesSet(ventas)`
- `comprasPorCliente(ventas)`
- `clientesRecurrentesMap(ventas)`

La función original se conservó para realizar la comparación.

Las versiones optimizadas tienen complejidad temporal esperada O(n) y complejidad espacial O(u), donde u representa la cantidad de clientes distintos.

### 6. Pruebas y resultados

Se verificó que las tres versiones devolvieran los mismos clientes utilizando los datos del Día 1 y 5.000 ventas generadas. Las comparaciones se realizaron ordenando los resultados.

Todas las pruebas fueron superadas.

#### Mediciones de rendimiento

| Ventas | Original | Set | Map |
|---:|---:|---:|---:|
| 1.000 | 5,386 ms | 0,368 ms | 1,178 ms |
| 10.000 | 433,936 ms | 2,304 ms | 2,038 ms |
| 100.000 | No ejecutada | 14,651 ms | 30,542 ms |

La versión original no se ejecutó con 100.000 ventas debido a su alto coste computacional.

#### Análisis de resultados

Las versiones optimizadas cumplen el requisito de procesar 100.000 ventas en menos de un segundo.

Set obtuvo el mejor tiempo en la prueba de 100.000 registros, con 14,651 ms, mientras que Map registró 30,542 ms.

#### Intercambio entre tiempo y memoria

La optimización reduce considerablemente el tiempo de ejecución, pero necesita almacenar información adicional en memoria.

Set almacena los clientes vistos y los recurrentes. Map almacena cada cliente y su número de compras. Por tanto, ambas soluciones utilizan espacio auxiliar O(u), donde u es la cantidad de clientes distintos.

Este intercambio es conveniente porque se utiliza memoria adicional para evitar búsquedas repetitivas y mejorar el rendimiento.

**Conclusión:** se logró optimizar el reporte de clientes recurrentes. Las versiones Set y Map producen los mismos resultados que la original y cumplen el objetivo de rendimiento con 100.000 ventas. La versión Set presentó el mejor resultado en esta prueba.
## MiniReto 10 — Complementos y conteo de frecuencias

### 1. Entender

El equipo comercial solicitó tres análisis: encontrar dos productos distintos que sumen el valor de una tarjeta regalo, identificar el producto más frecuente por ciudad y encontrar el primer cliente que realizó una sola compra.

### 2. Ejemplos y casos borde

Se utilizaron los siguientes valores para las tarjetas regalo:

- $87.000: Origen Huila 500 g + Origen Sierra 500 g.
- $61.000: Origen Nariño 250 g + Taza de cerámica.
- $50.000: no existe una combinación válida.

También se verificaron los casos de catálogo vacío, ventas vacías y empates en las frecuencias de productos.

### 3. Fuerza bruta

La primera solución de `comboRegalo` compara todos los pares posibles de productos mediante dos ciclos anidados.

Su complejidad temporal es O(n²), porque compara cada producto con los siguientes. Su complejidad espacial auxiliar es O(1).

### 4. Idea de optimización

Se aplicaron estructuras Map para evitar comparaciones repetitivas:

- Para `comboRegalo`, se almacenan los precios vistos y se busca el complemento necesario para alcanzar el valor objetivo.
- Para `productoEstrellaPorCiudad`, se cuentan las apariciones de cada producto dentro de cada ciudad.
- Para `primerClienteUnico`, se cuentan las compras por cliente y después se realiza un segundo recorrido para encontrar el primero cuyo conteo sea uno.

### 5. Implementación

Se implementaron las siguientes funciones:

- `comboRegaloFuerzaBruta(catalogo, valor)`.
- `comboRegalo(catalogo, valor)`.
- `productoEstrellaPorCiudad(ventas)`.
- `primerClienteUnico(ventas)`.

La función optimizada de combos utiliza un Map de complementos. Las funciones de frecuencias utilizan Map como diccionario clave–valor.

**Regla de desempate:** si dos productos tienen la misma frecuencia en una ciudad, se conserva el que apareció primero en el historial de ventas.

### 6. Pruebas y resultados

Todas las pruebas fueron superadas.

- El combo de $87.000 fue encontrado correctamente.
- El combo de $61.000 fue encontrado correctamente.
- Para $50.000 se obtuvo null.
- El catálogo vacío devolvió null.
- `productoEstrellaPorCiudad` generó resultados por ciudad.
- `primerClienteUnico` devolvió C04 con los datos del Día 1.
- El arreglo de ventas vacío devolvió null para el primer cliente único.

### Complejidad algorítmica

| Función | Complejidad temporal | Complejidad espacial |
|---|---|---|
| `comboRegaloFuerzaBruta` | O(n²) | O(1) |
| `comboRegalo` | O(n) esperado | O(n) |
| `productoEstrellaPorCiudad` | O(n) esperado | O(p) |
| `primerClienteUnico` | O(n) esperado | O(u) |

Donde n es el número de productos o ventas, p es el número de pares ciudad-producto distintos y u es el número de clientes distintos.

### Conclusión

El MiniReto 10 permitió aplicar búsqueda de complementos y conteo de frecuencias mediante Map. Se reemplazaron comparaciones repetitivas por búsquedas de tiempo constante esperado, logrando soluciones lineales para los problemas de negocio.
## MiniReto 11 — Ventana deslizante y dos punteros

### 1. Entender

La gerente solicitó identificar la mejor semana de ventas, entendida como siete días consecutivos con el mayor total. También se necesitaba encontrar dos productos distintos cuya suma fuera lo más cercana posible a un presupuesto sin superarlo.

Se implementaron tres funciones principales:

- `mejorSemanaBruta(dias, k)`.
- `mejorSemana(dias, k)`.
- `parMasCercano(precios, presupuesto)`.

### 2. Ejemplos y casos borde

Para la mejor semana se utilizaron los 30 totales diarios de septiembre, con una ventana de siete días.

La mejor semana encontrada fue del día 24 al día 30, con un total de 3.670 miles de pesos ($3.670.000).

Para los presupuestos de productos se probaron:

- $100.000: Filtros de papel x100 y Origen Huila 1 kg, total $97.000.
- $140.000: Origen Sierra 500 g y Prensa francesa, total $140.000.
- $40.000: no existe una combinación válida, resultado null.

También se comprobaron ventanas con tamaño inválido, tamaño superior al arreglo, presupuesto insuficiente y arreglos vacíos.

### 3. Fuerza bruta

La función `mejorSemanaBruta` utiliza dos ciclos: el primero selecciona el inicio de cada ventana y el segundo vuelve a sumar sus días.

Su complejidad temporal es O(n × k), donde n representa la cantidad de días y k el tamaño de la ventana.

Su complejidad espacial auxiliar es O(1).

### 4. Idea de optimización

Para `mejorSemana` se aplicó la técnica de ventana deslizante.

Primero se calcula la suma de los primeros k días. Después, para avanzar una posición, se suma el nuevo día que entra y se resta el día que sale.

Esto evita volver a sumar todos los elementos de cada ventana.

Para `parMasCercano` se aplicó la técnica de dos punteros. Primero se ordenan los productos por precio. Después se utilizan dos posiciones, una al inicio y otra al final del arreglo.

- Si la suma supera el presupuesto, se mueve el puntero derecho hacia la izquierda.
- Si la suma no supera el presupuesto, se guarda la pareja si mejora el resultado y se mueve el puntero izquierdo hacia la derecha.

### 5. Implementación

Se implementaron las funciones:

- `mejorSemanaBruta(dias, k)`.
- `mejorSemana(dias, k)`.
- `parMasCercano(precios, presupuesto)`.

La ventana deslizante mantiene una suma acumulada. Los dos punteros trabajan sobre una copia ordenada del catálogo, sin modificar el arreglo original.

### 6. Traza de la ventana deslizante

Para las primeras tres posiciones con k = 7:

| Ventana | Días | Total |
|---|---|---:|
| Primera | 1 al 7 | 3.230 |
| Segunda | 2 al 8 | 3.210 |
| Tercera | 3 al 9 | 3.090 |

Para pasar de la primera a la segunda ventana se resta el día 1 (320) y se suma el día 8 (300).

Para pasar de la segunda a la tercera se resta el día 2 (410) y se suma el día 9 (290).

### Traza de dos punteros para presupuesto de $100.000

Los productos se ordenaron de menor a mayor precio:

| Paso | Precio izquierdo | Precio derecho | Suma | Decisión |
|---|---:|---:|---:|---|
| 1 | 18.000 | 120.000 | 138.000 | Mover derecha |
| 2 | 18.000 | 95.000 | 113.000 | Mover derecha |
| 3 | 18.000 | 79.000 | 97.000 | Guardar pareja; mover izquierda |
| 4 | 26.000 | 79.000 | 105.000 | Mover derecha |
| 5 | 26.000 | 45.000 | 71.000 | Mover izquierda |
| 6 | 35.000 | 45.000 | 80.000 | Mover izquierda |
| 7 | 42.000 | 45.000 | 87.000 | Mover izquierda |

La mejor pareja fue Filtros de papel x100 y Origen Huila 1 kg, con un total de $97.000.

### Resultados de rendimiento

Se generaron 100.000 días aleatorios y se compararon ambas implementaciones:

| Implementación | Tiempo |
|---|---:|
| Fuerza bruta | 2,228 ms |
| Ventana deslizante | 0,724 ms |

Ambas versiones devolvieron el mismo resultado:

- Total: 6.421.
- Día de inicio: 62.793.

La ventana deslizante fue aproximadamente 3,08 veces más rápida en esta ejecución.

### Complejidad algorítmica

| Función | Complejidad temporal | Complejidad espacial auxiliar |
|---|---|---|
| `mejorSemanaBruta` | O(n × k) | O(1) |
| `mejorSemana` | O(n) | O(1) |
| Ordenamiento para `parMasCercano` | O(n log n) | O(n) por la copia |
| Recorrido de dos punteros | O(n) | O(1) |
| `parMasCercano` completo | O(n log n) | O(n) |

La ventana deslizante es O(n) porque cada elemento se incorpora y se retira como máximo una vez.

La función `parMasCercano` es O(n log n) por el ordenamiento inicial. El recorrido posterior con dos punteros es O(n), por lo que el ordenamiento determina la complejidad total.

El MiniReto 11 permitió aplicar dos técnicas de optimización a problemas reales de Café Origen. La ventana deslizante redujo el trabajo repetitivo al calcular semanas consecutivas y los dos punteros permitieron encontrar parejas de productos después de ordenar los precios. Ambas técnicas demostraron cómo elegir una estrategia algorítmica adecuada mejora el procesamiento de los datos.

## Cierre del proyecto — Versión 1.0

### Estado final

El motor Café Origen Analítica v1.0 integra funciones para analizar ventas, calcular indicadores comerciales, identificar patrones de compra y recomendar combinaciones de productos.

### Logros técnicos

- Se implementaron indicadores de ingresos, unidades, ventas por ciudad y productos.
- Se compararon ciclos tradicionales con métodos de arreglos.
- Se optimizó la identificación de clientes recurrentes mediante Set y Map.
- Se implementaron búsquedas de complementos y conteo de frecuencias.
- Se aplicó ventana deslizante para analizar periodos consecutivos.
- Se utilizaron dos punteros para encontrar parejas de productos cercanas a un presupuesto.
- Se integraron las funciones en un reporte ejecutable desde la terminal.

### Validación

Se comprobó el funcionamiento del reporte con los datos originales, con 100.000 ventas generadas y con un arreglo de cero ventas. También se conservaron las pruebas de complejidad, rendimiento y casos borde desarrolladas durante los MiniRetos.

### Aprendizajes

El desarrollo permitió comprender que resolver un problema no consiste únicamente en obtener el resultado correcto. También es necesario analizar el crecimiento del algoritmo, el consumo de memoria, los casos borde y el comportamiento ante grandes volúmenes de información.

**Resultado final:** Café Origen Analítica v1.0 integra las soluciones desarrolladas durante los MiniRetos en un motor de análisis comercial funcional, documentado y probado.
# Verificación del Stage 4

Secciones 4.1, 4.2 y 4.3 de [refactor.stage-4.pdf](../../../refactor.stage-4.pdf), páginas 16–17. La serie de concurrencia 100 también se valida contra las secciones 2.4, 2.5 y 3.5.

## Compilación, semilla y distribución

- `gradlew.bat build test --rerun installDist` terminó correctamente. `--rerun` se aplicó a `test`. El resumen de [los siete tests](test-results.txt) incluye `BookPaginationTest` y seis pruebas existentes, todas con cero fallos, errores y omisiones.
- `gradlew.bat seedBench` se ejecutó mediante un script de inicialización temporal que asignó a esa tarea un directorio de trabajo vacío. [El log](gradle-seedBench.log) registra 10.000 libros, 1.000 miembros, 5.000 préstamos y 1.000 reservas. [El CSV generado](seed-files.txt) tiene 10.001 líneas, incluida la cabecera.
- `gradlew.bat --stop` [detuvo el daemon](gradle-stop.log) antes de medir.
- El script generado `build/install/library/bin/library.bat` se ejecutó con `DB_URL=jdbc:sqlite:database-bench.db`. Se redujo su línea de classpath en Windows a `%APP_HOME%\lib\*` para que la distribución arranque en rutas largas. El servidor respondió en el puerto 7070 y `jps -lv` [confirmó los dos tamaños de heap](../../after/c100-point4-ipv4/jps-lv.txt).
- La [corrida de verificación a concurrencia 10](c10/verification-c10-report/index.html) produjo 924 muestras, 231 de `GET /books`, y cero fallos. Se guardaron el [JTL](c10/verification-c10.jtl) y el dashboard en una ruta de verificación separada.
- En un perfil temporal de Chrome se abrió la aplicación en `http://localhost:7070/`. El DOM renderizado mostró [100 filas de libros y un total de 10.000](c10/browser-books.txt).
- Los SHA-256 [anteriores](dataset-before.txt) y [posteriores](dataset-after.txt) coinciden para la base de benchmark original y el CSV. La línea base y el JMX tampoco presentan diferencias contra Git.

## Matriz de la sección 4.2

| Verificación | Resultado observado |
| --- | --- |
| Informe y evidencia de línea base (error #19) | Los 12 JTL seleccionados, runs 4–6 a 1, 10, 50 y 100, tienen cero fallos. Hay dashboards y resultados AB por nivel en [baseline](../../baseline/). |
| `BookPaginationTest` (error #20) | Pasa con 25 libros en SQLite en memoria. Aserta tamaño, orden, total, última página, página vacía y parámetros inválidos. Eliminar el límite o devolver el catálogo entero rompe las aserciones de tamaño y contenido. |
| Pruebas existentes | Seis pruebas ejecutadas, todas pasan. |
| `BookCompressionTest` y `BookCacheTest` (errores #21 y #22) | Fuera de la técnica elegida según §4.2. Los dos errores se declaran abiertos en el informe. |

## Revisión del repositorio

- La paginación es la técnica elegida. Se revisaron el contrato, la consulta ordenada con límite y desplazamiento, el conteo total y el consumo de `items` y `total` en la interfaz.
- Se revisaron los listados guiados de la semilla, la selección de DB, el heap y la tarea Gradle, incluidos los comentarios. El cambio del lanzador Windows es independiente de esos bloques. El plan JMeter conserva las propiedades, CSV, cabecera gzip y las cuatro rutas de la pauta.
- [README](../../../../README.md) tiene la fila REST para la ruta paginada y la sección Performance. El [informe](../../../benchmark-stage-4.md) contiene el entorno, el método, la comparación y los gráficos. El [registro](../../../prompts-stage-4.md) identifica el modelo, el prompt y los archivos.

## Corridas posteriores a concurrencia 100

Se mantuvieron 100 hilos, ramp-up de 0 s, duración de 60 s, el JMX original y la base de benchmark. Se usó `-Jhost=127.0.0.1` para seleccionar explícitamente el loopback IPv4 después del [diagnóstico corto](../../diagnostic/stage4-c100-ipv4-ramp0/validity.txt). Las herramientas corrieron en secuencia, con un calentamiento de AB y otro de JMeter, sobre el mismo proceso de la distribución. El [registro de comandos](../../after/c100-point4-ipv4/commands.txt) documenta esas opciones.

| Intento medido | Muestras JMeter | Fallos | Uso |
| --- | ---: | ---: | --- |
| 1 | 800 | 0 | Válido |
| 2 | 1.104 | 0 | Válido |
| 3 | 1.117 | 28 | Excluido |
| 4 | 1.087 | 38 | Excluido |
| 5 | 1.100 | 0 | Válido |

Los tres resultados AB de la misma serie registran 2.000 solicitudes completadas y cero fallidas cada uno. El calentamiento JMeter tuvo 16 errores y se descartó. Se conservaron todos los resultados crudos en [c100-point4-ipv4](../../after/c100-point4-ipv4/validity.txt), incluidos los fallos. Los [estadísticos de las tres corridas válidas](../../after/c100-point4-ipv4/summary.json) dan un p95 de 202,00 ms y 463 bytes por respuesta. El informe usa los cuatro niveles en ambos gráficos y documenta que antes se usó `localhost` y en esta serie `127.0.0.1`.

La métrica primaria se evaluó a concurrencia 50 con la serie ya registrada. El p95 pasó de 4.772,45 a 129,70 ms, una reducción del 97,3 %, que supera el 20 % y el rango de ambas series.

La verificación de las secciones 4.1–4.3 quedó completa. El servidor y los generadores se cerraron al terminar.

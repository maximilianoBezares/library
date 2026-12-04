# REST API Performance Report

## 1. Objective and hypothesis

Comparar el rendimiento de la API REST antes y después de aplicar paginación a GET /books. JMeter es la fuente de las métricas calificadas y se usa la fila GET /books; Apache Bench sirve como comprobación rápida.

Hipótesis: paginar GET /books reducirá el p95 a concurrencia 50 al limitar el trabajo por solicitud. Se considerará mejora si la reducción alcanza al menos 20 % y supera la dispersión observada entre los tres runs.

## 2. Environment

| Item | Value |
| --- | --- |
| OS | Windows 11, build 26300.0 |
| CPU | Intel Core i7-1355U, 12 procesadores lógicos |
| RAM | 15.69 GB instalados; más de 6.9 GB libres al preparar las mediciones |
| Java | Microsoft OpenJDK 21.0.13.1 LTS |
| Gradle | Wrapper 9.7.1 |
| JVM flags | -Xms512m -Xmx512m |
| Javalin | 7.2.3 |
| JMeter | 5.6.3, modo CLI |
| ab | ApacheBench 2.3 |
| Dataset | 10,000 books; 1,000 members; 5,000 loans; 1,000 reservations |
| Port | 7070 |

## 3. Dataset

Las mediciones usan database-bench.db, separada de la base de demostración. docs/bench/book-ids.csv contiene una cabecera y 10,000 IDs. Los conteos de las cuatro tablas coinciden con el checkpoint de seedBench.

## 4. Method

- Para cada concurrencia (1, 10, 50 y 100) se inició un proceso nuevo desde installDist con DB_URL apuntando a database-bench.db.
- En cada serie se ejecutó un warm-up de AB y otro de JMeter; ambos se descartaron.
- En cada nivel se midieron tres runs de JMeter, de 60 segundos cada uno, y tres runs de AB con 2,000 solicitudes, secuencialmente sobre el mismo proceso de servidor de esa serie.
- Los runs baseline se identifican como run4, run5 y run6 para conservar la evidencia previa. Los runs válidos posteriores se identifican como run1, run2 y run3 en docs/bench/after/.
- Solo se consideran válidos los runs con 0 % de errores en JMeter y 0 solicitudes fallidas en AB. Las métricas JMeter calificadas usan GET /books; se verifica además que Total y los demás samplers no tengan errores.
- Se informa la mediana de tres runs y, entre paréntesis, el mínimo y máximo. p50 corresponde a medianResTime; p95 y p99 corresponden a pct2ResTime y pct3ResTime.
- En JMeter c=100 hubo tres intentos inválidos por rechazos de conexión al inicio; se conservaron en docs/bench/after/invalid/ y se excluyeron de las medianas. AB c=100 sí tiene tres runs válidos.

## 5. Baseline results

Cada celda muestra mediana (mínimo–máximo). La serie posterior se califica para c=1, 10 y 50; c=100 no tiene tres runs JMeter válidos.

| Concurrency | Baseline RPS | After RPS | Baseline p95 (ms) | After p95 (ms) | Baseline bytes | After bytes |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 8.50 (7.36–8.53) | 3.77 (3.75–3.77) | 31.00 (30.00–37.95) | 5.75 (5.00–6.00) | 83,057 (83,057–83,057) | 463 (463–463) |
| 10 | 3.51 (2.82–3.59) | 4.89 (3.22–5.54) | 1,079.15 (741.60–1,125.75) | 13.35 (7.35–59.00) | 83,057 (83,057–83,057) | 463 (463–463) |
| 50 | 3.29 (3.29–3.31) | 3.04 (3.03–3.08) | 4,772.45 (4,202.10–5,195.60) | 129.70 (104.80–135.00) | 83,057 (83,057–83,057) | 463 (463–463) |
| 100 | 3.30 (3.22–3.47) | No válido | 10,062.80 (8,676.50–11,775.70) | No válido | 83,057 (83,057–83,057) | No válido |

### JMeter: GET /books, baseline

| Concurrency | RPS | p50 (ms) | p95 (ms) | p99 (ms) | Response bytes | Error rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 8.50 (7.36–8.53) | 23.00 (23.00–26.00) | 31.00 (30.00–37.95) | 37.88 (36.00–50.77) | 83,057 (83,057–83,057) | 0% |
| 10 | 3.51 (2.82–3.59) | 661.50 (501.00–773.50) | 1,079.15 (741.60–1,125.75) | 1,252.47 (846.34–1,267.94) | 83,057 (83,057–83,057) | 0% |
| 50 | 3.29 (3.29–3.31) | 2,905.00 (2,821.50–3,159.50) | 4,772.45 (4,202.10–5,195.60) | 5,925.63 (4,564.99–6,082.76) | 83,057 (83,057–83,057) | 0% |
| 100 | 3.30 (3.22–3.47) | 6,163.00 (5,516.00–6,650.00) | 10,062.80 (8,676.50–11,775.70) | 12,158.80 (11,913.10–15,257.72) | 83,057 (83,057–83,057) | 0% |

### Apache Bench: baseline

| Concurrency | RPS | p50 (ms) | p95 (ms) | p99 (ms) | Transfer (KB/s) | Failed requests |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 42.43 (41.64–42.80) | 23.00 (23.00–23.00) | 33.00 (33.00–33.00) | 42.00 (37.00–45.00) | 3,439.01 (3,375.26–3,469.30) | 0 en los tres runs |
| 10 | 25.12 (19.83–26.96) | 408.00 (371.00–469.00) | 579.00 (575.00–867.00) | 650.00 (649.00–1,021.00) | 2,035.70 (1,607.07–2,185.32) | 0 en los tres runs |
| 50 | 21.60 (17.73–22.84) | 2,325.00 (2,246.00–2,502.00) | 3,282.00 (3,089.00–5,163.00) | 3,903.00 (3,445.00–6,088.00) | 1,750.75 (1,437.31–1,850.96) | 0 en los tres runs |
| 100 | 20.55 (15.08–21.26) | 4,909.00 (4,730.00–6,601.00) | 6,985.00 (6,893.00–9,343.00) | 8,074.00 (7,830.00–10,652.00) | 1,665.98 (1,222.40–1,723.12) | 0 en los tres runs |

### Throughput contra concurrencia, JMeter

Las series se presentan para las tres concurrencias con tres runs válidos. No se grafica c=100 porque no hubo una serie válida.

```mermaid
xychart-beta
    title "JMeter throughput: baseline y paginación"
    x-axis "Concurrency" [1, 10, 50]
    y-axis "Requests per second" 0 --> 10
    line [8.50, 3.51, 3.29]
    line [3.77, 4.89, 3.04]
```

### p95 contra concurrencia, JMeter

```mermaid
xychart-beta
    title "JMeter p95: baseline y paginación"
    x-axis "Concurrency" [1, 10, 50]
    y-axis "Latency (ms)" 0 --> 5000
    line [31.00, 1079.15, 4772.45]
    line [5.75, 13.35, 129.70]
```

## 6. Technique and configuration

Técnica elegida: paginación para GET /books. Es la única técnica aplicada en esta comparación.

Justificación:

> Se eligió la paginación porque `GET /books` carga y serializa los 10.000 libros del dataset en cada solicitud. El material de la asignatura recomienda esta técnica para manejar consultas con muchos resultados. Limitar desde SQLite los registros que se devuelven por solicitud reduce el trabajo de la aplicación y el tamaño de la respuesta. La línea base registró un p95 de 4.772,45 ms a concurrencia 50. La hipótesis es que, al devolver una página de resultados, disminuirán el p95 y los bytes por respuesta.

Configuración: page predeterminada 1, size predeterminado 20 y máximo 100; orden ascendente por ID. SQLite aplica LIMIT/OFFSET y obtiene el total por separado. La respuesta contiene `items`, `page`, `size` y `total`. La interfaz solicita 100 libros por página y presenta el total informado por la API.

Verificación enfocada: `BookPaginationTest` comprueba paginación, orden, total, última página y parámetros inválidos.

## 7. After results

### JMeter: GET /books, paginación

| Concurrency | RPS | p50 (ms) | p95 (ms) | p99 (ms) | Response bytes | Error rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 3.77 (3.75–3.77) | 3.00 (3.00–3.00) | 5.75 (5.00–6.00) | 18.50 (17.50–21.28) | 463 (463–463) | 0% |
| 10 | 4.89 (3.22–5.54) | 3.00 (3.00–4.00) | 13.35 (7.35–59.00) | 43.00 (42.00–61.07) | 463 (463–463) | 0% |
| 50 | 3.04 (3.03–3.08) | 29.00 (28.00–31.00) | 129.70 (104.80–135.00) | 157.80 (139.47–167.47) | 463 (463–463) | 0% |
| 100 | No válido: tres intentos (37–46 errores) | — | — | — | — | 12.33%–15.70% |

Los intentos JMeter c=100 se rechazaron porque no cumplen el requisito de 0 % errores. La evidencia se conserva en docs/bench/after/invalid/.

### Apache Bench: comprobación posterior

| Concurrency | RPS | p50 (ms) | p95 (ms) | p99 (ms) | Transfer (KB/s) | Failed requests |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 408.78 (399.60–423.39) | 2.00 (1.00–2.00) | 8.00 (8.00–8.00) | 14.00 (14.00–14.00) | 912.96 (892.47–945.60) | 0 en los tres runs |
| 10 | 2,449.37 (2,159.73–3,085.14) | 4.00 (3.00–5.00) | 7.00 (7.00–10.00) | 14.00 (9.00–16.00) | 5,470.42 (4,823.54–6,890.34) | 0 en los tres runs |
| 50 | 1,448.60 (1,388.86–1,967.75) | 35.00 (26.00–35.00) | 50.00 (33.00–59.00) | 62.00 (49.00–78.00) | 3,235.31 (3,101.89–4,394.77) | 0 en los tres runs |
| 100 | 2,281.84 (1,365.16–2,501.16) | 38.00 (37.00–67.00) | 64.00 (62.00–139.00) | 81.00 (66.00–160.00) | 5,096.27 (3,048.95–5,586.09) | 0 en los tres runs |

### Verificación funcional y test de la técnica

- Los ocho casos de aceptación de 3.2 pasaron: valores por defecto, página y orden, página final vacía con total, page=0, size=0, size=101, primera página de 100 elementos y page no numérica con HTTP 400. GET /books/{id} permanece sin cambios.
- BookPaginationTest pasó con 1 test y 0 fallos; el build Gradle completo también terminó correctamente.

## 8. Comparison

| Concurrency | Baseline p95 (ms) | After p95 (ms) | Cambio p95 | Baseline bytes | After bytes | Cambio bytes |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 31.00 | 5.75 | -81.5% | 83,057 | 463 | -99.44% |
| 10 | 1,079.15 | 13.35 | -98.8% | 83,057 | 463 | -99.44% |
| 50 | 4,772.45 | 129.70 | -97.3% | 83,057 | 463 | -99.44% |
| 100 | 10,062.80 | No válido | No comparable | 83,057 | No válido | No comparable |

El criterio primario a concurrencia 50 se cumple: el p95 bajó 4,642.75 ms (97.3 %), supera el umbral de reducción de 20 % y excede tanto el spread baseline de 993.50 ms como el spread posterior de 30.20 ms. Los bytes por respuesta bajaron 99.44 %.

El RPS JMeter mediano a c=50 pasó de 3.29 a 3.04 (-7.7 %); no mejora, pero es una métrica secundaria y no invalida el criterio primario. La comparación completa de los cuatro niveles queda incompleta porque no se obtuvieron tres runs JMeter válidos a c=100.

## 9. Threats to validity

- El generador y la API comparten máquina y compiten por CPU; los resultados sirven para comparación relativa en este equipo.
- Se reportan medianas y rangos para mostrar la variabilidad.
- En c=100 JMeter produjo rechazos de conexión agrupados al inicio. En el intento monitoreado el proceso de servidor permaneció vivo; aun así, el error rate fue distinto de cero y la pauta obliga a excluir esos runs.
- El nombre visible de un sampler secundario tiene una llave de cierre extra; la ruta real usa el ID del CSV. Las métricas de este informe usan exclusivamente GET /books, cuyo nombre sí coincide con la pauta.

## 10. Conclusion

La paginación cumple los criterios funcionales de 3.2 y BookPaginationTest pasó. El checkpoint de mejora primaria de 3.5 se cumple a c=50: el p95 mejora 97.3 % y los bytes por respuesta bajan 99.44 %. AB tiene tres runs sin fallos en las cuatro concurrencias.

El checkpoint de medición completa de 3.5 no queda íntegramente satisfecho: c=100 carece de tres runs JMeter válidos por rechazos de conexión. Esos intentos se excluyeron del cálculo y se conservaron como evidencia inválida.

## Appendix: raw evidence

- docs/bench/library.jmx
- docs/bench/baseline/results-c{1,10,50,100}-run{4,5,6}.jtl
- docs/bench/baseline/report-c{1,10,50,100}-run{4,5,6}/
- docs/bench/baseline/ab-books-c{1,10,50,100}-run{4,5,6}.txt
- docs/bench/after/results-c{1,10,50}-run{1,2,3}.jtl y sus dashboards report-c{1,10,50}-run{1,2,3}/
- docs/bench/after/ab-books-c{1,10,50,100}-run{1,2,3}.txt
- docs/bench/after/invalid/c100-attempt{1,2,3}/ (runs JMeter excluidos, dashboards y logs)

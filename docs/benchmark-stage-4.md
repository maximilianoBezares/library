# REST API Performance Report

## 1. Objective and hypothesis

Establecer la línea base de rendimiento de la API REST antes de aplicar una técnica de optimización. JMeter es la fuente de las métricas calificadas y se usa la fila GET /books; Apache Bench sirve como comprobación rápida.

Hipótesis para la etapa posterior: la técnica escogida después de revisar esta línea base mejorará el RPS o el p95 de GET /books a concurrencia 50. Solo se considerará mejora si supera la dispersión observada entre los tres runs.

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
- En cada nivel se ejecutó un warm-up de AB y otro de JMeter; ambos se descartaron.
- En el mismo proceso de servidor se midieron tres runs de JMeter, de 60 segundos cada uno, y tres runs de AB con 2,000 solicitudes. Las herramientas corrieron secuencialmente.
- Los runs finales de esta serie se identifican como run4, run5 y run6 para conservar las salidas previas.
- Se aceptaron únicamente resultados con error rate de 0 %. Los reportes JMeter usan las estadísticas de GET /books, no la fila Total. p50 corresponde a medianResTime; p95 y p99 corresponden a pct2ResTime y pct3ResTime.
- Para cada métrica se informa la mediana de los tres runs y, entre paréntesis, el mínimo y máximo. AB se presenta como comprobación secundaria; la comparación calificada usa JMeter.

## 5. Baseline results

Cada celda de baseline muestra mediana (mínimo–máximo). La serie after se completará tras implementar y medir la técnica elegida.

| Concurrency | Baseline RPS | After RPS | Baseline p95 (ms) | After p95 (ms) | Baseline bytes | After bytes |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 8.50 (7.36–8.53) | Pending | 31.00 (30.00–37.95) | Pending | 83,057 (83,057–83,057) | Pending |
| 10 | 3.51 (2.82–3.59) | Pending | 1,079.15 (741.60–1,125.75) | Pending | 83,057 (83,057–83,057) | Pending |
| 50 | 3.29 (3.29–3.31) | Pending | 4,772.45 (4,202.10–5,195.60) | Pending | 83,057 (83,057–83,057) | Pending |
| 100 | 3.30 (3.22–3.47) | Pending | 10,062.80 (8,676.50–11,775.70) | Pending | 83,057 (83,057–83,057) | Pending |

### JMeter: GET /books

| Concurrency | RPS | p50 (ms) | p95 (ms) | p99 (ms) | Response bytes | Error rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 8.50 (7.36–8.53) | 23.00 (23.00–26.00) | 31.00 (30.00–37.95) | 37.88 (36.00–50.77) | 83,057 (83,057–83,057) | 0% |
| 10 | 3.51 (2.82–3.59) | 661.50 (501.00–773.50) | 1,079.15 (741.60–1,125.75) | 1,252.47 (846.34–1,267.94) | 83,057 (83,057–83,057) | 0% |
| 50 | 3.29 (3.29–3.31) | 2,905.00 (2,821.50–3,159.50) | 4,772.45 (4,202.10–5,195.60) | 5,925.63 (4,564.99–6,082.76) | 83,057 (83,057–83,057) | 0% |
| 100 | 3.30 (3.22–3.47) | 6,163.00 (5,516.00–6,650.00) | 10,062.80 (8,676.50–11,775.70) | 12,158.80 (11,913.10–15,257.72) | 83,057 (83,057–83,057) | 0% |

### Apache Bench: comprobación

| Concurrency | RPS | p50 (ms) | p95 (ms) | p99 (ms) | Transfer (KB/s) | Failed requests |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 42.43 (41.64–42.80) | 23.00 (23.00–23.00) | 33.00 (33.00–33.00) | 42.00 (37.00–45.00) | 3,439.01 (3,375.26–3,469.30) | 0 en los tres runs |
| 10 | 25.12 (19.83–26.96) | 408.00 (371.00–469.00) | 579.00 (575.00–867.00) | 650.00 (649.00–1,021.00) | 2,035.70 (1,607.07–2,185.32) | 0 en los tres runs |
| 50 | 21.60 (17.73–22.84) | 2,325.00 (2,246.00–2,502.00) | 3,282.00 (3,089.00–5,163.00) | 3,903.00 (3,445.00–6,088.00) | 1,750.75 (1,437.31–1,850.96) | 0 en los tres runs |
| 100 | 20.55 (15.08–21.26) | 4,909.00 (4,730.00–6,601.00) | 6,985.00 (6,893.00–9,343.00) | 8,074.00 (7,830.00–10,652.00) | 1,665.98 (1,222.40–1,723.12) | 0 en los tres runs |

### Throughput contra concurrencia

El gráfico muestra la serie baseline. La serie after queda pendiente hasta la medición posterior.

```mermaid
xychart-beta
    title "Throughput baseline"
    x-axis "Concurrency" [1, 10, 50, 100]
    y-axis "Requests per second" 0 --> 10
    line [8.50, 3.51, 3.29, 3.30]
```

### p95 contra concurrencia

```mermaid
xychart-beta
    title "p95 baseline"
    x-axis "Concurrency" [1, 10, 50, 100]
    y-axis "Latency (ms)" 0 --> 12000
    line [31.00, 1079.15, 4772.45, 10062.80]
```

## 6. Technique and configuration

Pendiente de selección tras revisar la línea base. Se aplicará una sola técnica y se conservarán el dataset y el plan JMeter para la comparación.

## 7. After results

Pendiente de la implementación y medición posterior.

## 8. Comparison

Pendiente. La mejora solo contará si supera el spread (máximo menos mínimo) de los tres runs baseline.

## 9. Threats to validity

- El generador y la API comparten máquina y compiten por CPU; por eso los valores sirven para comparación relativa en este equipo.
- Se reportan mediana y rango para mostrar la variabilidad entre runs.
- El nombre visible de un sampler secundario tiene una llave de cierre extra; la ruta real usa el ID del CSV. Las métricas de este informe usan exclusivamente GET /books, cuyo nombre sí coincide con la pauta.

## 10. Conclusion

La línea base está completa para las cuatro concurrencias. Los 12 runs JMeter y los 12 runs AB incluidos tienen 0 % de errores. El checkpoint de Change 4 se cumple: la tabla baseline está completa y la evidencia cruda está en docs/bench/baseline. El test de estrés opcional no se ejecutó.

## Appendix: raw evidence

- docs/bench/library.jmx
- docs/bench/baseline/results-c{1,10,50,100}-run{4,5,6}.jtl
- docs/bench/baseline/report-c{1,10,50,100}-run{4,5,6}/
- docs/bench/baseline/ab-books-c{1,10,50,100}-run{4,5,6}.txt


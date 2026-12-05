# Diagnóstico de conexiones JMeter a concurrencia 100

## Medición revisada

El JMX de las mediciones baseline y after es idéntico en Git entre los commits `76b3abf` y `f28ed7b`. Usa HttpClient4 contra `http://localhost:7070`, keep-alive, `Accept-Encoding: gzip` y un bucle con cuatro GET en orden: `/books`, `/books/${bookId}`, `/members`, `/loans/overdue`. El CSV se resuelve desde el directorio del JMX. El nombre mostrado del segundo sampler tiene una llave extra, pero su URL en los JTL usa un ID. El grupo continúa si falla una muestra.

El comando de la pauta es `jmeter -n -t docs/bench/library.jmx -Jthreads=N -Jramp=0 -Jduration=60 -l ARCHIVO.jtl -e -o DASHBOARD`. Los logs recuperados de baseline y los de after confirman los valores efectivos. El cuarto intento after guardó el JTL con `-l` y generó el dashboard en un segundo paso con `-g ARCHIVO.jtl -o DASHBOARD`. Los JTL confirman la URL y los máximos de hilos de cada nivel. El parámetro de duración controla el inicio de nuevas muestras. Las solicitudes en curso pueden terminar después, por lo que el resumen de JMeter puede superar los 60 s.

- Baseline: los 12 JTL de runs 4–6 tienen 0 errores en todos los samplers. A c=100 los tres JTL válidos tienen 827, 815 y 797 muestras totales, coherentes con los logs de run4 intento 2, run5 intento 1 y run6 intento 2. Hubo otros dos intentos descartados con 14 y 23 errores totales en esos logs. El JTL histórico run2 registra el tipo exacto de rechazo. El informe registra arranque por nivel, base de benchmark, heap fijo y descarte de calentamientos. Los logs recuperados no incluyen un registro de arranque del servidor por cada nivel ni permiten comprobar cada calentamiento de forma independiente.
- After: los nueve JTL medidos en c=1, 10 y 50 tienen 0 errores en todos los samplers. A c=100 se registraron cuatro intentos inválidos. En los intentos 2, 3 y 4 el log ya muestra el servidor listo antes de medir. En el cuarto, el comando de arranque generado por Gradle excedió el límite de Windows y se usó directamente el mismo artefacto de installDist con `java -Xms512m -Xmx512m -cp "build/install/library/lib/*" cl.ucn.disc.arqsist.library.App` y `DB_URL=jdbc:sqlite:database-bench.db`. El endpoint respondió HTTP 200 con total 10.000 antes de medir. El calentamiento AB completó 2.000 sin fallos, el de JMeter tuvo 16 rechazos en los primeros 10 ms, y la API seguía escuchando y respondía al acabar el intento medido.
- Apache Bench: los 12 resultados seleccionados de cada fase tienen 2.000 solicitudes completadas y 0 fallidas en `/books`. El after de c=100 de AB corrió en un proceso de servidor diferente del de los intentos medidos de JMeter. La guía §2.3 muestra `ab -k -n 2000 -c N -H "Accept-Encoding: gzip" http://localhost:7070/books` y permite omitir `-k` si se documenta. La salida baseline muestra `Keep-Alive requests: 0` y en c=100 un cuerpo de 82.888 bytes. En el after se usó `ab -n 2000 -c N http://localhost:7070/books`, sin `-k` ni cabecera gzip explícita. El cuerpo de 2.177 bytes a c=100 no es directamente comparable con el de JMeter. Las salidas de AB no conservan por sí solas todos los argumentos originales.

## Rechazos de conexión

En los JTL de abajo, todos los errores fueron `org.apache.http.conn.HttpHostConnectException`, con `Connection refused: connect` a `localhost:7070`. Afectaron exclusivamente al primer sampler, `GET /books`, antes de recibir una respuesta HTTP. Los otros tres samplers tuvieron cero fallos. La ventana se mide desde la primera marca de inicio de ese sampler.

| JTL | Errores / muestras de GET /books | Ventana de los inicios que fallaron |
| --- | ---: | ---: |
| [Baseline histórico, c100 run2](../../baseline/results-c100-run2.jtl) | 20/210 (9,52 %) | 0–15 ms |
| [After, intento 1](../../after/invalid/c100-attempt1-results.jtl) | 46/293 (15,70 %) | 0–7 ms |
| [After, intento 2](../../after/invalid/c100-attempt2-results.jtl) | 44/295 (14,92 %) | 0–8 ms |
| [After, intento 3](../../after/invalid/c100-attempt3/results-c100-run1.jtl) | 37/300 (12,33 %) | 0–6 ms |
| [After, intento 4](../../after/invalid/c100-attempt4/results-c100-run1.jtl) | 46/302 (15,23 %) | 0–12 ms |

## Prueba diagnóstica separada

Se usó el mismo proceso de servidor paginado para las dos pruebas, con 100 hilos, duración configurada de 10 s y el mismo JMX. Se descartó la primera captura incompleta del calentamiento de AB y se conservó junto con la salida completa (2.000 solicitudes, 0 fallidas). Comandos de la prueba:

```text
jmeter -n -t docs/bench/library.jmx -Jthreads=100 -Jramp=1 -Jduration=10 -l docs/bench/diagnostic/c100-ramp1/results-c100-ramp1-duration10.jtl -j docs/bench/diagnostic/c100-ramp1/jmeter.log -e -o docs/bench/diagnostic/c100-ramp1/report
jmeter -n -t docs/bench/library.jmx -Jthreads=100 -Jramp=0 -Jduration=10 -l docs/bench/diagnostic/c100-ramp1/results-c100-ramp0-duration10.jtl -j docs/bench/diagnostic/c100-ramp1/jmeter-ramp0.log -e -o docs/bench/diagnostic/c100-ramp1/report-ramp0
```

| Ramp-up | Fallos en GET /books | Fallos totales |
| --- | ---: | ---: |
| [1 s](results-c100-ramp1-duration10.jtl) | 0/100 | 0/400 |
| [0 s](results-c100-ramp0-duration10.jtl) | 47/100, concentrados en 0–12 ms | 47/400 |

El patrón se reprodujo con arranque simultáneo y no apareció en esta prueba al escalonarlo. El diseño de AB es distinto: [su código oficial](https://github.com/apache/httpd/blob/2.4.71/support/ab.c#L1685-L1693) inicia una conexión y espera las cabeceras para iniciar el resto. Esto y el uso de un solo endpoint explican por qué sus 100 clientes no equivalen a 100 hilos JMeter que arrancan juntos. La resolución IPv4/IPv6, la cola de aceptación y la planificación de Windows/Jetty son hipótesis sobre el origen interno del rechazo. El JTL enumera ambas direcciones de loopback, pero no identifica cuál rechazó cada conexión ni mide la cola.

Los dos JTL diagnósticos se conservan completos y quedan fuera de las medianas. §2.4 prescribe 0 s y 60 s. §§2.5 y 3.5 exigen tres corridas válidas por nivel y la comparación de la misma serie. La tabla posterior de c=100 sigue sin mediana. El p95 de c=50 pasó de 4.772,45 a 129,70 ms (−97,3 %), una caída superior al 20 % y a la dispersión de ambas series.


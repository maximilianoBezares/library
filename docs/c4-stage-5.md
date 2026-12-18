# Stage 5 — Diagramas C4 de Project Library

## A1 — Nivel 1: Contexto de Project Library

```plantuml
@startuml
!include <C4/C4_Context>
title C4 — Nivel 1: Contexto de Project Library

Person(staff, "Bibliotecario", "Atiende a los socios y administra la colección.")
System(library, "Project Library", "Mantiene el catálogo y el registro de socios, préstamos y reservas.")
System_Ext(jsdelivr, "jsDelivr", "Distribuye los estilos de Bulma.")
System_Ext(cdnjs, "cdnjs", "Distribuye los iconos de Font Awesome y sus estilos.")

Rel(staff, library, "Registra libros y socios, gestiona préstamos, devoluciones y reservas")
Rel(library, jsdelivr, "Descarga los estilos de la interfaz")
Rel(library, cdnjs, "Obtiene los iconos de la interfaz")

SHOW_LEGEND()
@enduml
```

El bibliotecario opera el sistema. Los socios figuran en los registros de circulación y carecen de un acceso propio. La interfaz descarga recursos visuales de jsDelivr y cdnjs, según `index.html`. El cliente gRPC `MemberClientApp` forma parte de Project Library porque el proyecto lo incluye como herramienta de consulta de socios por listado o identificador. SQLite también es parte del sistema porque la aplicación abre directamente un archivo local de datos.

## A2 — Nivel 2: Contenedores de Project Library

```plantuml
@startuml
!include <C4/C4_Container>
title C4 — Nivel 2: Contenedores actuales de Project Library

System_Boundary(library, "Project Library") {
    Container(web, "Interfaz web", "HTML, CSS y JavaScript", "Permite al bibliotecario gestionar el catálogo, los socios y la circulación.")
    Container(cli, "MemberClientApp", "Java 21, cliente gRPC de consola", "Lista socios y consulta sus datos por identificador.")
    Container_Boundary(jvm, "Proceso de App · JVM compartida") {
        Container(rest, "Servidor REST", "Java 21, Javalin", "Sirve la interfaz desde /public y expone las operaciones de la biblioteca.")
        Container(rpc, "Servidor gRPC", "Java 21, gRPC Java y Netty", "Registra, lista y busca socios.")
    }
    ContainerDb(db, "Datos de la biblioteca", "SQLite, archivo database.db", "Conserva libros, socios, préstamos y reservas.")
}
System_Ext(jsdelivr, "jsDelivr", "Distribuye los estilos de Bulma.")
System_Ext(cdnjs, "cdnjs", "Distribuye Font Awesome.")

Rel(web, rest, "Solicita index.html y app.js", "HTTP :7070 · HTML y JavaScript")
Rel(web, rest, "Consulta y actualiza registros", "HTTP :7070 · JSON")
Rel(cli, rpc, "Lista y consulta socios", "gRPC · Protobuf · 127.0.0.1:50051")
Rel(rest, db, "Lee y actualiza registros", "SQL vía ORMLite/JDBC · sin puerto")
Rel(rpc, db, "Consulta y registra socios", "SQL vía ORMLite/JDBC · sin puerto")
Rel(web, jsdelivr, "Descarga Bulma", "HTTPS :443 · CSS")
Rel(web, cdnjs, "Descarga estilos e iconos", "HTTPS :443 · CSS y fuentes")

SHOW_LEGEND()
@enduml
```

Al compartir SQLite, gRPC puede consultar socios recién registrados por REST sin sincronizar copias. Reiniciar la JVM compartida interrumpe ambos servidores. El cliente de consola usa otra JVM.

### Correspondencia prevista para la parte B

| Contenedor C4 | Servicio de Docker Compose |
| --- | --- |
| Interfaz web | Ninguno. Se ejecuta en el navegador. |
| MemberClientApp | `member-client` (perfil `tools`) |
| Servidor REST | `library` |
| Servidor gRPC | `library` |
| Datos de la biblioteca | Volumen `library-data` montado en `/data` por `library`. |

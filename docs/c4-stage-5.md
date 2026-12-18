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

## A3 — Nivel 3: Componentes del proceso Java de Project Library

```plantuml
@startuml
!include <C4/C4_Component>
title C4 — Nivel 3: Lógica de Project Library en la JVM de App

Container(web, "Interfaz web", "JavaScript", "Envía las solicitudes del bibliotecario.")
Container(cli, "MemberClientApp", "Java 21", "Consulta socios desde la consola.")

Container_Boundary(app, "Project Library · Proceso Java de App") {
    Component(rest, "Controladores REST", "Javalin", "Traducen solicitudes HTTP en operaciones de los cuatro módulos.")
    Component(rpc, "MemberGrpcService", "gRPC Java", "Adapta mensajes de socios al modelo de dominio.")

    Component(loans, "LoanService", "Java 21", "Gestiona préstamos, devoluciones y multas.")
    Component(res, "ReservationService", "Java 21", "Crea reservas y las convierte en préstamos.")
    Component(books, "BookService", "Java 21", "Gestiona el catálogo y los ejemplares disponibles.")
    Component(members, "MemberService", "Java 21", "Registra y busca socios.")
    Component(policy, "LoanPolicy", "Java 21", "Define el vencimiento y la tarifa diaria.")

    Component(ld, "LoanDao", "DAO ORMLite", "Persiste préstamos y devoluciones.")
    Component(rd, "ReservationDao", "DAO ORMLite", "Guarda las reservas y su estado.")
    Component(bd, "BookDao", "DAO ORMLite", "Pagina libros y guarda existencias.")
    Component(md, "MemberDao", "DAO ORMLite", "Guarda socios y permite buscarlos.")
    Component(db, "Acceso a datos", "BaseDao y Database · ORMLite/JDBC", "Proporciona la conexión compartida y las operaciones comunes de persistencia.")
}
ContainerDb(file, "Datos de la biblioteca", "SQLite", "Almacena los registros en database.db.")

Rel(web, rest, "Gestiona la biblioteca", "HTTP/JSON :7070")
Rel(cli, rpc, "Lista y consulta socios", "gRPC/Protobuf :50051")
Rel(rest, loans, "Tramita préstamos", "Java")
Rel(rest, res, "Tramita reservas", "Java")
Rel(rest, books, "Gestiona títulos", "Java")
Rel(rest, members, "Registra y lista socios", "Java")
Rel(rpc, members, "Registra y busca socios", "Java")

Rel(loans, books, "Retira y devuelve copias", "Java")
Rel(loans, policy, "Obtiene plazo y tarifa", "Java")
Rel(loans, md, "Busca al socio", "Java")
Rel(loans, ld, "Consulta y guarda préstamos", "Java")
Rel(res, books, "Consulta y retira copias", "Java")
Rel(res, policy, "Calcula el vencimiento", "Java")
Rel(res, md, "Busca al socio", "Java")
Rel(res, rd, "Consulta y guarda reservas", "Java")
Rel(res, ld, "Crea el préstamo", "Java")
Rel(books, bd, "Consulta y guarda libros", "Java")
Rel(members, md, "Consulta y guarda socios", "Java")

Rel(ld, db, "Persiste préstamos", "Java/ORMLite")
Rel(rd, db, "Persiste reservas", "Java/ORMLite")
Rel(bd, db, "Persiste libros", "Java/ORMLite")
Rel(md, db, "Persiste socios", "Java/ORMLite")
Rel(db, file, "Lee y escribe datos", "SQL por JDBC · archivo local")

SHOW_LEGEND()
@enduml
```

`ReservationService` es el componente más acoplado, con **6 flechas**. Recibe una de los controladores REST y dirige cinco a `BookService`, `LoanPolicy`, `MemberDao`, `ReservationDao` y `LoanDao`. Tanto `LoanService` como `ReservationService` leen datos del módulo de socios directamente mediante `MemberDao.findById`. Al completar una reserva, `ReservationService` también escribe en el módulo de préstamos mediante `LoanDao.create`. Las flechas Java representan llamadas locales. Los DAO usan las operaciones heredadas de `BaseDao` con la conexión que `App` obtiene de `Database`.

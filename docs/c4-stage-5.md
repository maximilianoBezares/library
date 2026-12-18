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

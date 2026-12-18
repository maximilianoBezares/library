# Project Library: The Monolith

## Introduction

Project Library is a small library management system you run in your browser. It keeps track of the books in the
collection, the members who borrow them, and the loans and reservations that connect the two.

As a user you can:

- Browse the catalog of books and add new titles.
- Register members.
- Check out a book to a member and return it when they're done.
- Reserve a book and fulfill the reservation once a copy is available.
- See which loans are overdue and what late fees apply.

Everything runs in a single web app backed by a local SQLite database, so there is nothing else to install or configure:
start it and it's ready to use.

## Using the app

The browser UI is a single page with four tabs. Each tab has a small form at the top to create records, and a table
below that lists what already exists.

| Tab              | What you can do                                                                                                                                    |
|------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| **Books**        | Add a book (title, author, ISBN, number of copies) and see total vs. available copies.                                                             |
| **Members**      | Register a member (name, email).                                                                                                                   |
| **Loans**        | Check out a book to a member by their IDs; return a loan with its **Return** button. The table shows due date, return status, and any overdue fee. |
| **Reservations** | Reserve a book by member and book IDs; turn a reservation into a loan with **Fulfill**.                                                            |

The page is plain HTML + Bulma CSS + a single `app.js`. It calls the same REST endpoints documented below and re-renders
the tables after each action, so there is no build step for the frontend.

## Stack

- **Backend**: [Javalin](https://javalin.io) 7 (Jetty 12)
- **Database**: SQLite (via `org.xerial:sqlite-jdbc`)
- **ORM**: [ORMLite](https://ormlite.com) 6.1
- **JSON**: [Jackson](https://github.com/FasterXML/jackson-databind)
- **Frontend**: [Bulma](https://bulma.io) CSS (CDN) + vanilla JavaScript
- **Build**: Gradle (`application` plugin)

## Architecture

A classic **monolith** with a layered structure. Requests flow one-way down the stack:

```
controller ──▶ service ──▶ dao ──▶ model (persisted via ORMLite)
```

| Layer      | Package         | Responsibility                                         |
|------------|-----------------|--------------------------------------------------------|
| Controller | `...controller` | HTTP routes, JSON (de)serialization, status codes      |
| Service    | `...service`    | Business rules (checkout, returns, fees, reservations) |
| DAO        | `...dao`        | ORMLite CRUD wrappers                                  |
| Model      | `...model`      | Domain entities mapped to SQLite tables                |
| Database   | `...db`         | Connection source, table creation, seed data           |

Wiring is done manually in `App.main`: DAOs → services → controllers, then each controller registers its own routes on a
shared `Javalin` instance. Static files in `src/main/resources/public` are served at `/`. A class diagram lives in
`docs/class-diagram.puml`.

## Project structure

```
src/main/java/cl/ucn/disc/arqsist/library/
├── App.java                      # entry point & manual DI wiring
├── controller/                   # Javalin route handlers
├── service/                      # business logic
├── dao/                          # ORMLite DAO wrappers
├── db/Database.java              # connection, tables, seeding
└── model/                        # Book, Member, Loan, Reservation
src/main/resources/public/        # static frontend (index.html, app.js)
src/test/java/...                 # JUnit 5 tests
docs/class-diagram.puml           # PlantUML class diagram
```

## Domain

- **Book** — `title`, `author`, `isbn`, `totalCopies`, `availableCopies`.
- **Member** — `name`, `email`.
- **Loan** — links a member to a book with `loanDate`, `dueDate`, `returnDate`, `returned`, `overdueFee`.
- **Reservation** — links a member to a book with `reservedAt`, `fulfilled`.

### Business rules:

- Checkout decrements `availableCopies` and sets a due date.
- Returning a loan increments `availableCopies`; overdue returns accrue a fee of 1.0 per day past due.
- A reservation can later be *fulfilled*, turning it into a loan.

## Run

```bash
./gradlew run
```

Then open http://localhost:7070

The SQLite database file `database.sqlite` is created in the project directory on first run and seeded with a few books
and members.

## REST API

| Method | Path                         | Description                                     |
|--------|------------------------------|-------------------------------------------------|
| GET    | `/books?page=1&size=20`       | Paginated books; `page` defaults to 1, `size` to 20 (maximum 100) |
| POST   | `/books`                     | Add a book `{title, author, isbn, totalCopies}` |
| GET    | `/books/{id}`                | Get one book                                    |
| GET    | `/members`                   | List all members                                |
| POST   | `/members`                   | Register a member `{name, email}`               |
| GET    | `/loans`                     | List all loans                                  |
| POST   | `/loans`                     | Checkout `?memberId=&bookId=`                   |
| POST   | `/loans/{id}/return`         | Return a loan                                   |
| GET    | `/loans/overdue`             | List overdue loans                              |
| GET    | `/reservations`              | List all reservations                           |
| POST   | `/reservations`              | Reserve `?memberId=&bookId=`                    |
| POST   | `/reservations/{id}/fulfill` | Fulfill a reservation                           |

## Performance

`GET /books` paginates the catalog in SQLite, ordered by ascending book ID. The `page` parameter starts at 1 and
defaults to 1; `size` defaults to 20 and cannot exceed 100. The response contains `items`, `page`, `size`, and the
total number of books. The browser displays the first 100 books and the total catalog count.

### Notes & examples

All responses are JSON. `POST` bodies are JSON; loan/reservation creation passes the IDs as query parameters instead of
a body.

Add a book:

```bash
curl -X POST http://localhost:7070/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Clean Architecture","author":"Robert C. Martin","isbn":"9780134494166","totalCopies":2}'
```

Check out book `1` to member `1`:

```bash
curl -X POST "http://localhost:7070/loans?memberId=1&bookId=1"
```

Return loan `1`:

```bash
curl -X POST http://localhost:7070/loans/1/return
```

List overdue loans:

```bash
curl http://localhost:7070/loans/overdue
```

Reserve and then fulfill a reservation:

```bash
curl -X POST "http://localhost:7070/reservations?memberId=1&bookId=1"
curl -X POST http://localhost:7070/reservations/1/fulfill
```

## gRPC API

The member module is also a gRPC service. The contract is `src/main/proto/member.proto`. The server binds to
`127.0.0.1:50051` at startup. The browser keeps using REST. `MemberClientApp` is an example gRPC client.

| RPC              | Request                 | Reply              |
|------------------|-------------------------|--------------------|
| `RegisterMember` | `RegisterMemberRequest` | `MemberMessage`    |
| `ListMembers`    | `ListMembersRequest`    | `ListMembersReply` |
| `GetMember`      | `GetMemberRequest`      | `MemberMessage`    |

A missing member gives the gRPC status `NOT_FOUND`. There is no TLS and no authentication: the server accepts
connections from the local host only.

Start the app with `./gradlew run`. Then run the client in a second terminal:

```bash
./gradlew runClient
./gradlew runClient --args="1 2"
```

## Docker

### Start and check the application

Run these commands from the project root with Docker Compose v2.

| Task | Command | Result from the test |
| --- | --- | --- |
| Build the image and start the server. | `docker compose up -d --build` | Compose started only `library`. |
| Check the server status. | `docker compose ps` | The status changed to `healthy`. |
| Read the server logs. | `docker compose logs library` | `Javalin started in 149ms` |
| Run the gRPC client in a separate container. | `docker compose run --rm member-client` | The client listed three members and returned exit code 0. |

Wait for the `healthy` status. Open [Project Library](http://localhost:7070) in a browser.

### Stop the application and manage the data

SQLite stores the database in `/data/database.db` on the `library-data` volume.
Use `docker compose down` to stop the application and keep the volume.

**Warning:** `docker compose down -v` deletes the volume and all its data.
Use this command only to reset the database.
The application creates a new database with the initial records at the next start.

### Configuration

| Environment variable | Purpose | Default without Docker | Value with Compose |
| --- | --- | --- | --- |
| `DB_PATH` | SQLite file path | `database.db` | `/data/database.db` |
| `GRPC_BIND_HOST` | Server listening address | `127.0.0.1` | `0.0.0.0` |
| `GRPC_TARGET_HOST` | Server name or address for the client | `127.0.0.1` | `library` |

### Security limits

The gRPC server has no TLS and no authentication.
Compose publishes the gRPC port only on the host loopback address (`127.0.0.1:50051`).
The client uses `library:50051` on the Compose network.
Compose publishes HTTP port 7070 on all host interfaces.

### Image size and build cache

```bash
docker build -t library:stage5 .
docker image ls library:stage5
docker run --rm library:stage5 id
```

Docker Desktop 28.5.1 (Linux containers) reported **490 MB** for `library:stage5`.
This exceeds the 400 MB limit in case 12. The same command reported 404 MB
for the base image alone (`eclipse-temurin:21-jre-jammy`).
The application runs as `library` (UID 999). After a Java comment change,
Docker reused the dependency layer and Gradle rebuilt the distribution offline.

### Stage 5 acceptance tests (section 3.6)

**11 of 12 cases passed** on branch `stage5` at `6ab306c`.
The test used the isolated project `library-check-75ffbbc3ebae49bb`.

To repeat the tests, open a new PowerShell session in the project root.
Use the same session for all commands below.

```powershell
$env:COMPOSE_PROJECT_NAME = 'library-check-' + [guid]::NewGuid().ToString('N')
$env:COMPOSE_PROFILES = $null
docker compose config
docker ps -a --filter "name=$env:COMPOSE_PROJECT_NAME"
docker volume ls --filter "name=$env:COMPOSE_PROJECT_NAME"
docker network ls --filter "name=$env:COMPOSE_PROJECT_NAME"
```

Check that the new project has no existing containers, volumes or networks.
Run `docker compose down -v` only in this isolated test project.

| Case | Command or action | Observed result |
| --- | --- | --- |
| 1 | Run `docker compose down -v`, then `docker compose up -d --build`. Check `docker compose ps`. | `library:stage5 Built`, `library (healthy)`. |
| 2 | Open http://localhost:7070 in Brave. Check Books and Members. | The page showed Clean Code, Design Patterns, Ada Lovelace, Grace Hopper and Alan Turing. |
| 3 | `curl.exe http://localhost:7070/members` | The JSON list contained member IDs 1, 2 and 3. |
| 4 | `docker compose run --rm member-client` | Three lines, one per member. Exit code 0. |
| 5 | `docker compose run --rm member-client 9999` | `member not found: Member not found: 9999`. Exit code 1, as expected. |
| 6 | In Members, add Prueba Stage Cinco with `stage5-75ff@example.com`. Run `docker compose down`, then `docker compose up -d --wait`. Repeat case 3. | The form showed the new member. The JSON list still contained member 4 after restart. |
| 7 | Run `docker compose down -v`, then `docker compose up -d --wait`. Check `/members`, `/books`, `/loans` and `/reservations`. | Only the initial records remained. Counts were three members, three books, three loans and one reservation. |
| 8 | `docker compose exec library id` | `uid=999(library) gid=999(library)` |
| 9 | Run `docker compose stop library`, then `docker compose logs library`. | Shutdown took 1.135 seconds. The logs showed `stopping the web server` and `stopping the gRPC server`. |
| 10 | Change one comment in `App.java`. Run `docker compose build`. Restore the comment and build again. | The dependency layer showed `#13 CACHED`. After Docker copied `src`, Gradle reported `BUILD SUCCESSFUL in 9s`. |
| 11 | Run `docker compose up -d --wait` without a profile. Check `docker compose ps -a --services`. | Only `library` started. |
| 12 | `docker image ls library:stage5` | **Failed.** Image `bf3a518d2363` showed 490 MB. The required size is below 400 MB. |

Docker Desktop used the [containerd image store](https://docs.docker.com/engine/storage/containerd/#disk-space-usage).
The image tree showed 490 MB of disk usage and 141 MB of content.
The unpacked layers totaled 349,310,976 bytes. Image inspection reported 140,910,143 bytes of content.
Case 12 uses the size from `docker image ls`.

After the tests, `docker compose down` removed the container and network.
The final `docker compose down -v` removed the isolated test volume.

### Stage 5 review (section 4)

All eight deliverables were present. The review covered the Dockerfile, exclusions, Compose configuration, README and prompt log.
`docker compose config` passed. Cases 1, 4 and 11 verified startup and the client.
PlantUML rendered all three diagrams in memory with exit code 0.
The review checked titles, legends, descriptions, relationships and protocols.
A2 maps all five containers. A3 shows 12 internal components.

`./gradlew build` reported `BUILD SUCCESSFUL` with all tasks up to date.
The XML reports showed seven tests with no failures, errors or skipped tests.
With the default settings, `./gradlew run` used `database.db` and `127.0.0.1:50051`.
`GET /members` returned HTTP 200 on port 7070. `./gradlew runClient --args=1` succeeded.

The working tree was clean before prompt 8.
The image check found neither `database.db` nor `build/` in `/app` or `/data` before startup.
A Git search found no common credential patterns. This check cannot exclude all secrets.
Git tracked `database.db` at `d7dcc71`. Commit `0b17c9c` removed it from the index on `stage5` and added an ignore rule.
The local SHA-256 stayed the same. The change preserved `main` and the previous history.
`git ls-files -- database.db build/` returned no paths after the correction.

## Build & tests

```bash
./gradlew build
```

---
&copy; 2026 Diego Urrutia-Astorga, Arquitectura de Software, Universidad Católica del Norte.

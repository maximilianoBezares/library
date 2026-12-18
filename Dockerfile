# Build the application distribution with the project wrapper.
FROM eclipse-temurin:21-jdk-jammy AS build
WORKDIR /workspace
COPY gradlew settings.gradle build.gradle ./
COPY gradle/ gradle/
RUN sed -i 's/\r$//' gradlew && chmod +x gradlew
# A stub proto forces Gradle to cache both code generators and the Java dependencies before src changes.
RUN mkdir -p src/main/proto && echo 'syntax = "proto3"; message Warmup {}' > src/main/proto/warmup.proto && ./gradlew --no-daemon build -x test && rm src/main/proto/warmup.proto
COPY src/ src/
RUN ./gradlew --no-daemon --offline clean installDist -x test

# Run only the installed distribution on the JRE.
FROM eclipse-temurin:21-jre-jammy AS runtime
RUN useradd --system --create-home library && mkdir /data && chown library /data
WORKDIR /app
COPY --from=build /workspace/build/install/library/ ./
ENV DB_PATH=/data/database.db
ENV GRPC_BIND_HOST=0.0.0.0
EXPOSE 7070 50051
USER library
CMD ["/app/bin/library"]

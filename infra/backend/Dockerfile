# syntax=docker/dockerfile:1
# Backend image. Build context: backend/  (see compose.yml)
# Stage 1 builds the jar with the JDK; stage 2 runs it on a small JRE as a non-root user.

# ---- Build ----
FROM eclipse-temurin:25-jdk AS build
WORKDIR /workspace
COPY . .
# Tests run in CI (`./mvnw verify`), not in the image build. The cache mount keeps Maven downloads between builds.
RUN --mount=type=cache,target=/root/.m2 ./mvnw -B -q package -DskipTests && cp target/wise-safety-*.jar app.jar

# ---- Runtime ----
# Alpine JRE instead of distroless: it has `wget`, so Docker health checks work (see ADR 0004).
FROM eclipse-temurin:25-jre-alpine
# Install OS security fixes released after the base image was built.
RUN apk upgrade --no-cache && addgroup -S app && adduser -S -G app app
WORKDIR /app
COPY --from=build /workspace/app.jar app.jar
USER app
EXPOSE 8080
# Size the heap from the container memory limit.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError"
ENTRYPOINT ["java", "-jar", "app.jar"]

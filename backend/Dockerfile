# ---- Build stage ----
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app

COPY pom.xml .
RUN mvn dependency:go-offline -q

COPY src ./src
RUN mvn package -DskipTests -q

# ---- Run stage ----
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

COPY --from=build /app/target/votify-*.jar app.jar

EXPOSE 8080

# Usamos la ejecución directa del JAR (sin sh -c) para que herede las ENV de arriba
ENTRYPOINT ["java", "-jar", "app.jar", "--server.port=10000"]
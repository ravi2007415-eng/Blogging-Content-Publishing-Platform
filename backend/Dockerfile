# ---- Build Stage (Maven + Java 17) ----
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Download dependencies first to leverage Docker layer caching
COPY pom.xml .
RUN mvn -B dependency:go-offline

# Copy application source and build the Spring Boot fat JAR
COPY src ./src
RUN mvn -B package -DskipTests \
    && find target -maxdepth 1 -name '*.jar' ! -name '*original*' ! -name '*sources*' ! -name '*javadoc*' -exec cp {} /app/app.jar \;

# ---- Runtime Stage (Java 17 JRE) ----
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Run as a non-root user and prepare the default upload directory
RUN addgroup -S appgroup && adduser -S appuser -G appgroup \
    && mkdir -p /app/uploads/blog-images \
    && chown -R appuser:appgroup /app

COPY --from=build --chown=appuser:appgroup /app/app.jar /app/app.jar

USER appuser

# Default port; overridden at runtime via the PORT environment variable
ENV PORT=8080
EXPOSE 8080

# Spring Boot reads server.port=${PORT:8080}; passing -Dserver.port ensures ${PORT:-8080} is bound
ENTRYPOINT ["sh", "-c", "exec java -Dserver.port=${PORT:-8080} -jar /app/app.jar"]

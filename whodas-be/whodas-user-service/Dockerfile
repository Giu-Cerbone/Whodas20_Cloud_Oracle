FROM eclipse-temurin:21-jre-alpine
ARG CACHE_BUST=1
COPY target/whodas-user-service-1.0.0.jar app.jar
ENTRYPOINT ["java", "-jar", "/app.jar"]

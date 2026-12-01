# Multi-stage Dockerfile: Hodge Engine (Java 21) + 3D Web Simulator (Node 20)
FROM eclipse-temurin:21-jdk-alpine AS java-builder
WORKDIR /app/java
COPY hodge-conjecture-engine/src ./src
RUN mkdir -p bin && javac -d bin -sourcepath src src/com/hodge/Main.java
RUN java -cp bin com.hodge.Main /app/java/hodge-results.json

FROM node:20-alpine AS web-builder
WORKDIR /app/web
COPY moebius-vortex/package*.json ./
RUN npm ci
COPY moebius-vortex/ ./
COPY --from=java-builder /app/java/hodge-results.json ./public/hodge-results.json
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=web-builder /app/web/dist ./dist
COPY moebius-vortex/server.js ./server.js
COPY moebius-vortex/package*.json ./
RUN npm install --omit=dev express

ENV PORT=5173
EXPOSE 5173

CMD ["node", "server.js"]

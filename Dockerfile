FROM node:22.22.3-alpine3.23
RUN apk add --no-cache \
        build-base \
        openjdk17-jdk \
        python3 \
        tini

RUN g++ --version && javac -version && java -version
WORKDIR /app

COPY --chown=node:node Backend/package.json Backend/package-lock.json ./Backend/
COPY --chown=node:node Frontend/package.json Frontend/package-lock.json ./Frontend/
USER node
RUN npm ci --omit=dev --prefix Backend
RUN npm ci --prefix Frontend

COPY --chown=node:node Backend/ ./Backend/
COPY --chown=node:node Frontend/ ./Frontend/
RUN npm run build --prefix Frontend

ENV NODE_ENV=production \
    PORT=3000 \
    CPP_COMPILER=/usr/bin/g++ \
    JAVA_COMPILER=/usr/bin/javac \
    JAVA_RUNTIME=/usr/bin/java

WORKDIR /app/Backend

EXPOSE 3000

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "src/index.js"]

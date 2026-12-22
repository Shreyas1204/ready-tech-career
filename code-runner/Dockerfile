FROM node:20-alpine

RUN apk add --no-cache docker-cli

WORKDIR /app
COPY server.js ./

ENV PORT=8080
EXPOSE 8080

CMD ["node", "server.js"]

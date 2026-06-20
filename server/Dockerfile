FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npx tsc

FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY package*.json ./
RUN npm ci --omit=dev && npm install --no-save prisma dotenv
EXPOSE 3000
CMD ["sh", "-c", "timeout 30 npx prisma migrate deploy || echo '[migrate] skipped or timed out'; node dist/index.js"]

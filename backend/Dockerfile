FROM node:20-alpine AS builder

WORKDIR /app

# Prisma needs OpenSSL to generate and run its query engine on Alpine
RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx prisma generate
RUN npm run build
# Compile the seed script to plain JS so it can run without ts-node in production
RUN npx tsc prisma/seed.ts --outDir dist-seed --rootDir prisma \
    --module commonjs --target ES2021 --esModuleInterop --skipLibCheck --resolveJsonModule

# ---- Production stage ----
FROM node:20-alpine AS production

WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-seed ./dist-seed
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY prisma ./prisma

EXPOSE 3001

CMD ["node", "dist/main"]

# install
FROM oven/bun:latest AS builder
WORKDIR /app
COPY . .
RUN bun install
RUN bun x playwright install chromium
RUN bun run build

# prod
FROM oven/bun:latest
WORKDIR /app

# Copy built application
COPY --from=builder /app/dist ./
COPY --from=builder /app/package.json ./package.json
RUN bun install
RUN bun x playwright install chromium
EXPOSE 3005

CMD ["bun", "run", "index.js"]

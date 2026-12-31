FROM node:22-alpine

ENV NODE_ENV=production
ENV WA_BOT_HOST=0.0.0.0
ENV WA_BOT_PORT=8788
ENV NODE_OPTIONS="--max-old-space-size=128"

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10 --activate

COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --prod --frozen-lockfile || pnpm install --prod

COPY . .

RUN mkdir -p /app/.baileys_auth

EXPOSE 8788

CMD ["node", "index.js"]

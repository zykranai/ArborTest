FROM mcr.microsoft.com/playwright:v1.50.1-noble

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile || pnpm install

COPY . .
RUN pnpm exec playwright install --with-deps chromium firefox webkit

ENV CI=true
ENV HEADLESS=true

CMD ["pnpm", "test", "--project=chromium"]

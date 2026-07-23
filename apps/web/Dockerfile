# syntax=docker/dockerfile:1
# Build-time only — production serving is via Vercel, not this container.
FROM node:20-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json turbo.json ./
COPY apps/web/package.json apps/web/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json
COPY packages/config/package.json packages/config/package.json
RUN npm ci
COPY . .
RUN npx turbo run build --filter=@amakan/web...

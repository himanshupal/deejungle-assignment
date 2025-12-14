FROM node:24-alpine AS builder

WORKDIR /app

# Yarn 3+ requires corepack to be enabled
RUN corepack enable

COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn .yarn

RUN yarn install --immutable --inline-builds

COPY . .

RUN yarn build

FROM node:24-alpine AS runner

WORKDIR /app

# Copy compiled output & node_modules from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules

# Copy API docs file
COPY api.doc.yml ./api.doc.yml

# Set node environment to production
ENV NODE_ENV=production

# Start the server
CMD ["node", "dist/index.js"]

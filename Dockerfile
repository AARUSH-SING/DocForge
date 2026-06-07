FROM node:20-slim

WORKDIR /app

# Install dependencies
COPY package.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/
RUN npm install \
  && cd server && npm install \
  && cd ../client && npm install

# Copy source
COPY server ./server
COPY client ./client

# Generate Prisma client and build
RUN cd server && npx prisma generate \
  && cd ../client && npm run build \
  && cd ../server && npm run build

ENV NODE_ENV=production
ENV DATABASE_URL=file:./prod.db
ENV PORT=3001

EXPOSE 3001

WORKDIR /app/server
CMD npx prisma migrate deploy && npx prisma db seed && node dist/index.js

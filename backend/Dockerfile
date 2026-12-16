FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 10000
# Loads the dummy data the first time only, then starts the API.
CMD ["sh", "-c", "node scripts/setup-db.js --if-empty && exec node server.js"]

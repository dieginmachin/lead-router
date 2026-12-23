FROM node:24-slim
ENV NODE_ENV=production HOST=0.0.0.0 DB_FILE=/data/leads.db CONFIG_FILE=/data/config.json
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
RUN mkdir /data && chown node /data
USER node
VOLUME /data
EXPOSE 8080
CMD ["node", "server.js"]

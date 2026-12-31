FROM node:22-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY src ./src
ENV NODE_ENV=production PORT=8787
USER node
EXPOSE 8787
CMD ["node", "src/index.js", "--http"]

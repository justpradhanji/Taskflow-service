FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy the rest of the source
COPY . .

EXPOSE 8080

CMD ["node", "src/index.js"]
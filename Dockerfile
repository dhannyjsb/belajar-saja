# Dockerfile untuk Sistem Nilai Siswa (MySQL Version)
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy source code
COPY . .

# Create uploads directory
RUN mkdir -p /app/uploads

# Expose port
EXPOSE 3000

# Environment variables
ENV NODE_ENV=production
ENV NO_OPEN=true

# Start the application
CMD ["node", "server.js"]

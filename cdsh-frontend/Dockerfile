# Stage 1: Build frontend
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Install pnpm
RUN npm install -g pnpm

# Copy dependency files
COPY package.json ./
COPY pnpm-lock.yaml ./

# Install dependencies (force legacy peer deps via npm compatibility layer)
RUN npm install --legacy-peer-deps

# Copy full source
COPY . .

# Build app
RUN npm run build


# Stage 2: Serve with Nginx
FROM nginx:stable-alpine

# Copy build output (adjust if needed)
COPY --from=builder /usr/src/app/dist/public /usr/share/nginx/html

# Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
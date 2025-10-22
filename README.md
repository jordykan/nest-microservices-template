# Microservices Backend Architecture

Complete microservices architecture built with NestJS, PostgreSQL, Prisma, RabbitMQ, and Docker.

## 📋 Table of Contents

- [Architecture Overview](#architecture-overview)
- [Microservices](#microservices)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)

## 🏗️ Architecture Overview

This project implements a complete microservices architecture with the following components:

- **API Gateway** (Port 3000): Entry point with JWT authentication and rate limiting
- **Auth Service** (Port 3001): User authentication and authorization
- **Users Service** (Port 3002): User profiles management
- **Products Service** (Port 3003): Products and categories CRUD
- **Orders Service** (Port 3004): Order management with stock validation
- **Notifications Service** (Port 3005): Email notifications via RabbitMQ

### Communication

- **Synchronous**: HTTP/REST through API Gateway
- **Asynchronous**: RabbitMQ message queue for inter-service communication
- **Database**: Each service has its own PostgreSQL database (Database per Service pattern)

## 🔧 Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Message Broker**: RabbitMQ
- **Cache**: Redis
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: class-validator & class-transformer
- **Testing**: Jest
- **Logging**: Pino
- **Containerization**: Docker & Docker Compose

## 📦 Microservices

### 1. API Gateway
- Routes requests to appropriate microservices
- JWT authentication
- Rate limiting (100 requests/minute)
- CORS configuration

### 2. Auth Service
- User registration and login
- JWT token generation
- Refresh token mechanism
- Password hashing with bcrypt

### 3. Users Service
- User profile CRUD operations
- Profile management (firstName, lastName, avatar, bio)
- Pagination support

### 4. Products Service
- Product CRUD operations
- Category management
- Product search and filtering
- Many-to-many relationship between products and categories
- Stock management

### 5. Orders Service
- Order creation and management
- Order status tracking (PENDING, PROCESSING, COMPLETED, CANCELLED)
- Stock validation before order creation
- Communication with Products Service for stock management
- Notifications via RabbitMQ

### 6. Notifications Service
- Email notifications
- Welcome emails on user registration
- Order confirmation emails
- Template-based email system
- Event-driven architecture with RabbitMQ

## 📋 Prerequisites

- Node.js >= 20.x
- Docker & Docker Compose
- npm or yarn

## 🚀 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd microservices
```

### 2. Install dependencies for all services

```bash
npm run install:all
```

Or install individually:

```bash
cd shared && npm install
cd ../api-gateway && npm install
cd ../auth-service && npm install
cd ../users-service && npm install
cd ../products-service && npm install
cd ../orders-service && npm install
cd ../notifications-service && npm install
```

### 3. Set up environment variables

Copy `.env.example` to `.env` in each service directory and configure:

```bash
# In each service directory
cp .env.example .env
```

### 4. Start infrastructure with Docker Compose

```bash
docker-compose up -d
```

This will start:
- PostgreSQL databases (4 instances on ports 5432-5435)
- RabbitMQ (ports 5672, 15672 for management UI)
- Redis (port 6379)

### 5. Run Prisma migrations

```bash
npm run prisma:generate
npm run prisma:migrate
```

### 6. Seed databases (optional)

```bash
npm run seed
```

## 🏃 Running the Application

### Development Mode

Start all services in development mode:

```bash
# Terminal 1 - Auth Service
cd auth-service && npm run start:dev

# Terminal 2 - Users Service
cd users-service && npm run start:dev

# Terminal 3 - Products Service
cd products-service && npm run start:dev

# Terminal 4 - Orders Service
cd orders-service && npm run start:dev

# Terminal 5 - Notifications Service
cd notifications-service && npm run start:dev

# Terminal 6 - API Gateway
cd api-gateway && npm run start:dev
```

### Production Mode with Docker

```bash
docker-compose up --build
```

### Access Points

- **API Gateway**: http://localhost:3000
- **Auth Service**: http://localhost:3001
- **Users Service**: http://localhost:3002
- **Products Service**: http://localhost:3003
- **Orders Service**: http://localhost:3004
- **Notifications Service**: http://localhost:3005
- **RabbitMQ Management**: http://localhost:15672 (admin/admin)

## 📚 API Documentation

### Authentication Endpoints

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "USER"
  }
}
```

#### Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

### Users Endpoints

All user endpoints require authentication (Bearer token).

```http
GET /users?page=1&limit=10
GET /users/:id
POST /users
PUT /users/:id
DELETE /users/:id
```

### Products Endpoints

```http
GET /products?page=1&limit=10
GET /products/search?search=laptop&categoryId=uuid
GET /products/:id
POST /products (requires auth)
PUT /products/:id (requires auth)
DELETE /products/:id (requires auth)
```

### Orders Endpoints

All order endpoints require authentication.

```http
GET /orders?page=1&limit=10
GET /orders/user/:userId
GET /orders/:id
POST /orders
PUT /orders/:id/status
```

#### Create Order Example
```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "user-uuid",
  "items": [
    {
      "productId": "product-uuid",
      "quantity": 2,
      "price": 99.99
    }
  ],
  "shippingAddress": "123 Main St, City, Country"
}
```

### Health Check

```http
GET /health
```

## 🧪 Testing

### Run all tests

```bash
npm run test:all
```

### Run tests for individual services

```bash
# Unit tests
cd auth-service && npm test
cd users-service && npm test
cd products-service && npm test
cd orders-service && npm test
cd notifications-service && npm test

# E2E tests
npm run test:e2e:auth
npm run test:e2e:users
npm run test:e2e:products
npm run test:e2e:orders
```

### Coverage

```bash
npm run test:cov
```

Coverage threshold is set to 70% for all services.

## 📁 Project Structure

```
microservices/
├── api-gateway/              # API Gateway service
│   ├── src/
│   │   ├── auth/            # Auth module (JWT)
│   │   ├── users/           # Users proxy
│   │   ├── products/        # Products proxy
│   │   ├── orders/          # Orders proxy
│   │   └── health/          # Health check
│   ├── Dockerfile
│   └── package.json
├── auth-service/             # Authentication service
│   ├── src/
│   │   ├── auth/            # Auth logic
│   │   ├── prisma/          # Prisma client
│   │   └── health/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── package.json
├── users-service/            # Users management
│   ├── src/
│   │   ├── users/
│   │   ├── prisma/
│   │   └── health/
│   └── prisma/
├── products-service/         # Products & Categories
│   ├── src/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── prisma/
│   │   └── health/
│   └── prisma/
├── orders-service/           # Orders management
│   ├── src/
│   │   ├── orders/
│   │   ├── prisma/
│   │   └── health/
│   └── prisma/
├── notifications-service/    # Email notifications
│   ├── src/
│   │   ├── notifications/
│   │   └── health/
│   └── package.json
├── shared/                   # Shared DTOs & interfaces
│   ├── src/
│   │   ├── dtos/
│   │   ├── interfaces/
│   │   ├── enums/
│   │   └── utils/
│   └── package.json
├── docker-compose.yml
├── package.json
└── README.md
```

## 🔐 Environment Variables

### API Gateway
```env
NODE_ENV=development
PORT=3000
JWT_SECRET=your-secret-key
AUTH_SERVICE_URL=http://localhost:3001
USERS_SERVICE_URL=http://localhost:3002
PRODUCTS_SERVICE_URL=http://localhost:3003
ORDERS_SERVICE_URL=http://localhost:3004
REDIS_HOST=localhost
REDIS_PORT=6379
RABBITMQ_URL=amqp://admin:admin@localhost:5672
```

### Auth Service
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/auth_db?schema=public
JWT_SECRET=your-secret-key
JWT_EXPIRATION=1h
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRATION=7d
RABBITMQ_URL=amqp://admin:admin@localhost:5672
```

### Users Service
```env
NODE_ENV=development
PORT=3002
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/users_db?schema=public
RABBITMQ_URL=amqp://admin:admin@localhost:5672
AUTH_SERVICE_URL=http://localhost:3001
```

### Products Service
```env
NODE_ENV=development
PORT=3003
DATABASE_URL=postgresql://postgres:postgres@localhost:5434/products_db?schema=public
RABBITMQ_URL=amqp://admin:admin@localhost:5672
```

### Orders Service
```env
NODE_ENV=development
PORT=3004
DATABASE_URL=postgresql://postgres:postgres@localhost:5435/orders_db?schema=public
RABBITMQ_URL=amqp://admin:admin@localhost:5672
PRODUCTS_SERVICE_URL=http://localhost:3003
```

### Notifications Service
```env
NODE_ENV=development
PORT=3005
RABBITMQ_URL=amqp://admin:admin@localhost:5672
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@microservices.com
```

## 🔨 Development Commands

```bash
# Install all dependencies
npm run install:all

# Start Docker infrastructure
npm run docker:up

# Stop Docker containers
npm run docker:down

# View logs
npm run docker:logs

# Generate Prisma clients
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed databases
npm run seed

# Run tests
npm run test:all

# Run E2E tests
npm run test:e2e
```

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL containers are running: `docker-compose ps`
- Check database URLs in `.env` files
- Run migrations: `npm run prisma:migrate`

### RabbitMQ Connection Issues
- Check RabbitMQ is running: `docker-compose ps`
- Access management UI: http://localhost:15672
- Credentials: admin/admin

### Port Conflicts
- Ensure ports 3000-3005, 5432-5435, 5672, 6379, 15672 are available
- Modify ports in `docker-compose.yml` if needed

## 📝 License

MIT

## 👥 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📧 Support

For support, email support@example.com or open an issue in the repository.

# 🛒 Digital Tools Shop

A backend API for an online digital products shop, built with **Node.js, TypeScript, Express, Prisma, and PostgreSQL**.

The project provides user authentication, product management, and Stripe-powered payment processing. It is designed to run locally with Docker Compose or be deployed as a Docker container.

---

## ✨ Features

- 🔐 User registration and authentication
- 👤 Role-based access control
- 📦 Digital product management
- 💳 Stripe Checkout integration
- 🔔 Stripe webhook handling
- 🗄️ PostgreSQL database with Prisma ORM
- 🐳 Docker and Docker Compose support
- ⚙️ TypeScript-based backend architecture

---

## 🛠️ Tech Stack

| Technology | Purpose                        |
| ---------- | ------------------------------ |
| Node.js    | JavaScript runtime             |
| TypeScript | Type-safe development          |
| Express.js | REST API framework             |
| PostgreSQL | Relational database            |
| Prisma ORM | Database access and migrations |
| Docker     | Containerization               |
| Stripe     | Payment processing             |

---

## 📁 Project Setup

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Docker
- Docker Compose
- Stripe CLI (for local webhook testing)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/digital-tools-shop.git

cd digital-tools-shop
```

### 2. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL="postgresql://postgres:password@db:5432/digital_shop"

JWT_SECRET="your_jwt_secret"

STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key"

STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"
```

> Replace the example values with your actual configuration. Never commit your `.env` file or expose Stripe secret keys.

### 3. Start the application

Build and start the application using Docker Compose:

```bash
docker compose up -d --build
```

The API should now be available at:

```text
http://localhost:3000
```

---

## 🗄️ Database

Run Prisma migrations:

```bash
docker compose exec app npx prisma migrate dev --name init
```

Generate the Prisma Client:

```bash
docker compose run --rm app npx prisma generate
```

To inspect the database using Prisma Studio:

```bash
docker compose exec app npx prisma studio
```

---

## 🚀 Docker Deployment

### Build a Docker image

```bash
docker build -t digital-tools-shop:1.0 .
```

### Run the container

```bash
docker run -d \
  --name digital-tools-app \
  -p 3000:3000 \
  --restart unless-stopped \
  digital-tools-shop:1.0
```

### Run from Docker Hub

```bash
docker run -d \
  --name digital-tools-app \
  -p 3000:3000 \
  --restart unless-stopped \
  YOUR_DOCKERHUB_USERNAME/digital-tools-shop:latest
```

---

## 🔑 API Examples

### Register a user

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "supersecret123"
  }'
```

### Create a product

Replace `YOUR_TOKEN_HERE` with the authentication token returned by your API.

```bash
set token ...
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $token" \
  -d '{
    "name": "Logo Maker",
    "slug": "logo-maker",
    "description": "Design logos fast",
    "priceCents": 1900
  }'
```

The example product price is **$19.00 USD**, represented as `1900` cents.

### Promote a user to ADMIN

For local development only, you can update a user's role directly in PostgreSQL:

```bash
docker compose exec db psql \
  -U postgres \
  -d digital_shop \
  -c "UPDATE \"User\" SET role='ADMIN' WHERE email='admin@example.com';"
```

> Use a secure admin creation or promotion process in production instead of manually modifying user roles.

---

## 💳 Stripe Integration

This project uses Stripe Checkout for payment processing and Stripe webhooks to handle payment events.

### Start Stripe webhook forwarding

```bash
stripe listen \
  --events checkout.session.completed,checkout.session.async_payment_succeeded \
  --forward-to localhost:3000/api/webhooks/stripe
```

Stripe CLI will display a webhook signing secret beginning with `whsec_`.

Add that secret to your `.env` file:

```env
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"
```

Restart your application after updating the environment variables.

---

## 📦 Publishing an npm Package

To publish a package to GitHub Packages:

```bash
npm publish
```

If the package name and registry are configured correctly, npm will publish it to GitHub Packages.

If you get an error that the version already exists, update the version:
```bash
npm version patch
```

Then publish again:
```bash
npm publish
```

```bash
npm publish --registry=https://npm.pkg.github.com
```

Make sure your `package.json` includes the correct GitHub Packages configuration and that you have authenticated with GitHub.

---

## 🧪 Development Commands

```bash
# Start the application
docker compose up -d

# Rebuild containers
docker compose up -d --build

# Stop containers
docker compose down

# View application logs
docker compose logs -f app

# View database logs
docker compose logs -f db

# Run Prisma migrations
docker compose exec app npx prisma migrate dev

# Generate Prisma Client
docker compose exec app npx prisma generate
```

---

## 🗺️ Roadmap

- [ ] Product listing and details
- [ ] Shopping cart
- [ ] Stripe Checkout session creation
- [ ] Payment status management
- [ ] Digital product delivery
- [ ] Order history
- [ ] Admin dashboard
- [ ] Automated testing
- [ ] CI/CD pipeline

---

## 👨‍💻 Author

**YOUR_NAME**

GitHub: [@YOUR_USERNAME](https://github.com/YOUR_USERNAME)

---

\<p align="center">
&#x20; Built with ❤️ using Node.js, TypeScript, and PostgreSQL
\</p>

# 🛒 Digital Tools Shop

A backend API for an online digital products shop, built with **Node.js, TypeScript, Express, Prisma, and PostgreSQL**.

The project provides user authentication, product management, and immediate order fulfillment without payment processing. It is designed to run locally with Docker Compose or be deployed as a Docker container.

---

## ✨ Features

- 🔐 User registration and authentication
- 👤 Role-based access control
- 📦 Digital product management
- 🎟️ Immediate order fulfillment with generated license keys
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

---

## 📁 Project Setup

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Docker
- Docker Compose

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
```

> Replace the example values with your actual configuration. Never commit your `.env` file.

### 3. Start the application

Build and start the application using Docker Compose:

```bash
docker compose up -d --build
```

The frontend should now be available at:

```text
http://localhost
```

The backend health endpoint is available directly at `http://localhost:3000/health`.
The frontend and API are served from the same public origin through nginx. The
frontend uses `/api` by default, so no deployment-specific `VITE_API_URL` is required.
If the API must use a separate public domain, provide it at image build time:

```bash
docker compose build --build-arg VITE_API_URL=https://api.example.com app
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

ADMIN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"seedadminpass"}' | jq -r .token)

echo "$ADMIN" | cut -d. -f2 | base64 -d 2>/dev/null; echo

echo $ADMIN
 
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

### List all of Products
```
bash
sudo apt-get install jq
```

### for viewing with json form in terminal
```
curl -s http://localhost:3001/api/products | jq .
```

### Checkout Order
```
curl -X POST http://localhost:3001/api/orders/checkout \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $token" \
            -d '{"productIds":["cmx0798wz0003i8q2oz80lmja"]}'
```

### Upload file
```
bash
curl -X POST http://localhost:3001/api/products/PRODUCT_ID/file \
  -H "Authorization: Bearer $ADMIN" \
  -F "file=@/c/Users/yourname/Downloads/myfile.zip"
```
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

## 🧪 CI workflow

The GitHub Actions workflow at `.github/workflows/ci.yml` checks the backend
Prisma schema, generates the Prisma Client, applies migrations to a temporary
PostgreSQL service, and builds the backend. It also lints and builds the
frontend. The backend does not currently define an `npm run lint` script.

To inspect or run the workflow locally with [act](https://github.com/nektos/act),
first start Docker and run these commands from the repository root (the
directory containing `.github`):

```bash
act -l
act -W .github/workflows/ci.yml -j backend
act -W .github/workflows/ci.yml -j frontend
```

The workflow supplies a disposable PostgreSQL connection for the backend job,
so no online database credentials are needed to run CI locally. Do not put
production secrets in the workflow or commit them to the repository.

---

## 🧪 Development Commands

```bash
# Config valid for docker compose script
docker compose config
docker compose config --environment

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
- [x] Immediate order fulfillment without payment
- [ ] Order history
- [ ] Admin dashboard
- [ ] Automated testing
- [ ] CI/CD pipeline

---

## 👨‍💻 Author

**YOUR_NAME**

GitHub: [@gipsycloud](https://github.com/gipsycloud)

---

\<p align="center">
&#x20; Built with ❤️ using Node.js, TypeScript, and PostgreSQL
\</p>

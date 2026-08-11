# AI E-Commerce Platform

A production-ready monorepo for an AI-powered e-commerce platform with React frontend, Express API, and FastAPI microservices.

## Architecture

```
ai-ecommerce-platform/
├── frontend/          React 18 + Vite + TypeScript
├── backend/           Express.js + TypeScript + MongoDB
├── ai-services/       FastAPI microservices
│   ├── recommendation/
│   ├── chatbot/
│   ├── rag/
│   ├── forecasting/
│   └── image-search/
├── docker/            Dockerfiles
├── deployment/        Kubernetes & CI/CD configs
└── docs/              Documentation
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| Backend | Express.js, TypeScript, Mongoose |
| AI Services | FastAPI, Python 3.11 |
| Database | MongoDB Atlas |
| Cache | Redis |
| Vector DB | Qdrant |
| Auth | JWT + Google OAuth 2.0 |

## Quick Start

### Prerequisites

- Node.js 20+
- Python 3.11+
- Docker & Docker Compose
- MongoDB Atlas account (or local MongoDB)

### 1. Clone & Configure

```bash
cp .env.example .env
# Edit .env with your MongoDB Atlas URI, JWT secrets, and Google OAuth credentials
```

### 2. Run with Docker Compose

```bash
docker compose up --build
```

Services will be available at:

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:4000/api |
| Recommendation AI | http://localhost:8001 |
| Chatbot AI | http://localhost:8002 |
| RAG AI | http://localhost:8003 |
| Forecasting AI | http://localhost:8004 |
| Image Search AI | http://localhost:8005 |
| Redis | localhost:6379 |
| Qdrant | http://localhost:6333 |

### 3. Local Development (without Docker)

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**AI Services:**
```bash
cd ai-services
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Run individual services
cd recommendation && uvicorn app.main:app --reload --port 8001
cd chatbot       && uvicorn app.main:app --reload --port 8002
cd rag           && uvicorn app.main:app --reload --port 8003
cd forecasting   && uvicorn app.main:app --reload --port 8004
cd image-search  && uvicorn app.main:app --reload --port 8005
```

## API Overview

### Authentication
- `POST /api/auth/register` — Register with email/password
- `POST /api/auth/login` — Login, returns JWT
- `GET  /api/auth/google` — Initiate Google OAuth
- `GET  /api/auth/google/callback` — OAuth callback
- `POST /api/auth/refresh` — Refresh access token
- `GET  /api/auth/me` — Current user profile

### Products
- `GET    /api/products` — List products (paginated, filterable)
- `GET    /api/products/:id` — Product detail
- `POST   /api/products` — Create product (admin)
- `PUT    /api/products/:id` — Update product (admin)
- `DELETE /api/products/:id` — Delete product (admin)

### Cart
- `GET    /api/cart` — Get current user's cart
- `POST   /api/cart/items` — Add item to cart
- `PUT    /api/cart/items/:productId` — Update quantity
- `DELETE /api/cart/items/:productId` — Remove item
- `DELETE /api/cart` — Clear cart

### Orders
- `GET    /api/orders` — List user's orders
- `GET    /api/orders/:id` — Order detail
- `POST   /api/orders` — Create order from cart
- `PUT    /api/orders/:id/status` — Update status (admin)

### Reviews
- `GET    /api/reviews/product/:productId` — Product reviews
- `POST   /api/reviews` — Create review
- `PUT    /api/reviews/:id` — Update own review
- `DELETE /api/reviews/:id` — Delete own review

### AI Endpoints (proxied through backend)
- `GET  /api/ai/recommendations` — Personalized recommendations
- `POST /api/ai/chat` — Chatbot conversation
- `POST /api/ai/search` — RAG product search
- `GET  /api/ai/forecast/:productId` — Demand forecast
- `POST /api/ai/image-search` — Visual product search

## Environment Variables

See [`.env.example`](.env.example) for all required variables.

## Documentation

- [Architecture](docs/architecture.md)
- [API Reference](docs/api-reference.md)
- [Deployment Guide](deployment/README.md)

## License

MIT

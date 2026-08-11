# AI E-Commerce Platform — Project Specification

## Overview

Production-ready monorepo for an AI-powered e-commerce platform combining a React storefront, Express API, and FastAPI microservices for intelligent shopping features.

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────────────────────┐
│   Frontend  │────▶│   Backend   │────▶│  AI Services (FastAPI)       │
│  React/Vite │     │   Express   │     │  • Recommendation            │
└─────────────┘     └──────┬──────┘     │  • Chatbot                   │
                           │            │  • RAG Search                │
              ┌────────────┼────────────│  • Forecasting               │
              ▼            ▼            │  • Image Search              │
         MongoDB Atlas  Redis/Qdrant    └──────────────────────────────┘
```

## Components

### Frontend (`frontend/`)
- React 18 + Vite + TypeScript
- Tailwind CSS
- Zustand state management
- JWT auth with auto-refresh
- Google OAuth callback handling
- Pages: Home, Products, Product Detail, Cart, Checkout, Orders, AI Chat

### Backend (`backend/`)
- Express.js + TypeScript
- MongoDB Atlas via Mongoose
- Redis caching (recommendations)
- JWT + Google OAuth 2.0 (Passport.js)
- Zod validation
- Models: User, Product, Cart, Order, Review
- AI service proxy layer

### AI Services (`ai-services/`)
| Service | Port | Purpose |
|---------|------|---------|
| recommendation | 8001 | Personalized product recommendations |
| chatbot | 8002 | Conversational shopping assistant |
| rag | 8003 | Semantic product search via Qdrant |
| forecasting | 8004 | Demand forecasting for inventory |
| image-search | 8005 | Visual similarity search |

### Infrastructure
- **MongoDB Atlas** — Primary data store
- **Redis** — Session cache, recommendation cache
- **Qdrant** — Vector database for RAG and image search
- **Docker Compose** — Local development orchestration
- **Kubernetes** — Production deployment manifests

## Authentication Flow

1. User registers/logs in → receives JWT access + refresh tokens
2. Google OAuth → backend callback → redirect to frontend with tokens
3. Frontend stores tokens in localStorage, auto-refreshes on 401
4. Protected routes require valid JWT

## Data Models

### User
`email`, `password`, `name`, `avatar`, `role`, `googleId`, `refreshToken`

### Product
`name`, `description`, `price`, `category`, `images`, `stock`, `sku`, `tags`, `rating`, `reviewCount`

### Cart
`user`, `items[{product, quantity, price}]`, `totalAmount`

### Order
`user`, `items`, `totalAmount`, `status`, `shippingAddress`, `paymentMethod`

### Review
`user`, `product`, `rating`, `title`, `comment` (unique per user+product)

## Environment Variables

See `.env.example` at root and in each sub-project.

## Getting Started

```bash
cp .env.example .env
docker compose up --build
```

## Future Enhancements

- Payment integration (Stripe)
- Real-time order tracking (WebSockets)
- Admin dashboard
- A/B testing for recommendations
- CLIP-based image embeddings
- Prophet/ARIMA forecasting models

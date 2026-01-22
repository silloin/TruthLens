# TruthLens Backend

Express.js backend API for TruthLens - Smart News Verification Platform.

## 🚀 Quick Start

```bash
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and other configs
npm start
```

## 📁 Project Structure

```
backend/
├── config/          # Configuration (database, etc.)
├── controllers/     # Route controllers
├── middleware/      # Auth, validation middleware
├── models/          # Mongoose models
├── routes/          # API routes
├── services/        # Business logic (AI, news processing)
├── utils/           # Utilities (logger)
└── server.js        # Entry point
```

## 🔧 Environment Variables

See `.env.example` for required variables:

- `PORT`: Server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret for JWT tokens
- `NEWS_API_KEY`: NewsAPI key (optional)
- `NODE_ENV`: Environment (development/production)
- `FRONTEND_URL`: Frontend URL for CORS

## 📡 API Endpoints

### News
- `POST /api/news/verify` - Verify news (text or URL)
- `GET /api/news/daily` - Get daily news
- `GET /api/news/:id` - Get news by ID
- `GET /api/news/search` - Search news
- `POST /api/news/report` - Report suspicious news (auth required)
- `POST /api/news/fetch-daily` - Fetch from NewsAPI

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (auth required)

### Admin
- `GET /api/admin/stats` - Dashboard statistics (admin only)
- `GET /api/admin/sources` - Get all sources (admin only)
- `PUT /api/admin/sources/:id/credibility` - Update source credibility (admin only)

## 🤖 AI Model

Uses HuggingFace Transformers (@xenova/transformers) with BERT-based model for fake news detection.

See [AI_MODEL_EXPLANATION.md](../AI_MODEL_EXPLANATION.md) for details.

## 🔒 Security Features

- JWT authentication
- Password hashing (bcrypt)
- Input validation & sanitization
- Rate limiting
- CORS protection
- Helmet security headers

## 📊 Database

MongoDB with Mongoose ODM. See [DATABASE_SCHEMA.md](../DATABASE_SCHEMA.md) for schema details.

## 🚀 Deployment

See [DEPLOYMENT.md](../DEPLOYMENT.md) for deployment instructions (Render, MongoDB Atlas).

## 📝 Logging

Winston logger configured with:
- Console output (development)
- File logging (error.log, combined.log)
- Structured JSON logs (production)

## 🧪 Development

```bash
npm run dev  # Start with nodemon (auto-reload)
```

## 📦 Dependencies

Key dependencies:
- express: Web framework
- mongoose: MongoDB ODM
- @xenova/transformers: AI/ML inference
- jsonwebtoken: JWT authentication
- bcryptjs: Password hashing
- winston: Logging
- helmet: Security headers
- express-rate-limit: Rate limiting

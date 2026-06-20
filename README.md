# Blog API

A complete RESTful API for a blogging platform, built with **Node.js**, **Express**, and **MongoDB (Mongoose)**. Supports CRUD operations for posts and comments, JWT-based user authentication, request validation, and centralized error handling.

## Features

- 🔐 User registration & login with JWT authentication
- 📝 Full CRUD for blog posts (create, read, update, delete)
- 💬 Comments scoped to posts
- ✅ Request validation with `express-validator`
- 🛡️ Role-based authorization (`user` / `admin`) and ownership checks
- 📋 Request logging (Morgan + a custom logger middleware)
- 🚨 Centralized error handling with consistent JSON error responses
- 📄 Pagination, tag filtering, and text search on posts
- 📚 Interactive API docs via Swagger UI (`/api/docs`)
- 🧪 Automated test suite (Jest + Supertest + in-memory MongoDB)
- 📦 Ready-to-import Postman collection

## Project Structure

```
blog-api/
├── server.js                       # Entry point: connects DB, starts listening
├── package.json
├── jest.config.js
├── postman-collection.json         # Importable Postman collection
├── .env.example
├── src/
│   ├── app.js                      # Express app definition (no listen/connect — testable)
│   ├── config/
│   │   ├── db.js                   # MongoDB connection
│   │   └── swagger.js              # OpenAPI/Swagger spec generation
│   ├── controllers/
│   │   ├── authController.js       # register, login, getMe
│   │   ├── postController.js       # post CRUD
│   │   └── commentController.js    # comment CRUD
│   ├── routes/
│   │   ├── authRoutes.js           # + Swagger @openapi annotations
│   │   ├── postRoutes.js           # + Swagger @openapi annotations
│   │   └── commentRoutes.js        # + Swagger @openapi annotations
│   ├── middleware/
│   │   ├── auth.js                 # JWT protect + role restriction
│   │   ├── errorHandler.js         # global error handler
│   │   ├── requestLogger.js        # custom request logger
│   │   └── validators.js           # express-validator chains
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   └── Comment.js
│   └── utils/
│       ├── AppError.js             # custom operational error class
│       ├── catchAsync.js           # async error wrapper
│       └── signToken.js            # JWT signing helper
└── tests/
    ├── setup.js                    # spins up in-memory MongoDB for tests
    ├── auth.test.js
    ├── posts.test.js
    └── comments.test.js
```

> **Note:** `server.js` is a thin entry point. The actual Express app lives in `src/app.js`, separated out specifically so tests can import it directly without starting a real server or touching your real database.

## Getting Started

### 1. Prerequisites

- [Node.js](https://nodejs.org/) v18+
- A MongoDB database — either:
  - Local MongoDB running on `mongodb://127.0.0.1:27017`, or
  - A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

| Variable          | Description                                   | Example                                      |
|--------------------|------------------------------------------------|-----------------------------------------------|
| `PORT`             | Port the server listens on                    | `3000`                                        |
| `NODE_ENV`         | `development` or `production`                 | `development`                                 |
| `MONGO_URI`        | MongoDB connection string                     | `mongodb://127.0.0.1:27017/blog-api`          |
| `JWT_SECRET`       | Long random string used to sign JWTs          | `super-secret-random-string`                  |
| `JWT_EXPIRES_IN`   | JWT expiry duration                           | `7d`                                           |

**Generate a strong secret**, e.g.:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Run the server

```bash
# development (auto-restarts on changes)
npm run dev

# production
npm start
```

The API will be available at `http://localhost:3000`.

## API Documentation (Swagger)

Once the server is running, interactive API docs are available at:

```
http://localhost:3000/api/docs
```

This lets you browse every endpoint, see expected request/response shapes, and try requests directly from the browser (use the **Authorize** button to paste in a JWT for protected routes).

## Postman Collection

Import `postman-collection.json` into Postman (`File → Import`). It includes every endpoint, organized into **Auth**, **Posts**, and **Comments** folders.

The collection auto-saves your JWT and post/comment ids as collection variables after successful Register/Login/Create requests, so you can run requests in order (Register → Create Post → Create Comment → ...) without manually copying tokens or ids each time.

## Running Tests

The test suite uses **Jest**, **Supertest**, and an **in-memory MongoDB** (via `mongodb-memory-server`) — tests never touch your real database.

```bash
npm test
```

Tests cover:
- Registration, login, duplicate-email rejection, validation failures
- Auth middleware (missing/invalid tokens)
- Post CRUD, including pagination and 404s
- Ownership enforcement (a user cannot update/delete another user's post or comment)
- Comment creation, listing, and deletion, including validation and 404s on a missing post

## API Reference

Base URL: `/api`

### Auth

| Method | Endpoint           | Access  | Description                  |
|--------|---------------------|---------|-------------------------------|
| POST   | `/auth/register`    | Public  | Register a new user          |
| POST   | `/auth/login`       | Public  | Log in, returns a JWT         |
| GET    | `/auth/me`          | Private | Get the logged-in user's profile |

**Register / Login body:**
```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "secret123" }
```

**Auth response:**
```json
{
  "status": "success",
  "token": "eyJhbGciOi...",
  "data": { "user": { "id": "...", "name": "Jane Doe", "email": "jane@example.com", "role": "user" } }
}
```

For all **Private** routes, send the token as a header:
```
Authorization: Bearer <token>
```

### Posts

| Method | Endpoint           | Access          | Description                                    |
|--------|----------------------|-----------------|-------------------------------------------------|
| GET    | `/posts`              | Public          | List posts (`?page`, `?limit`, `?tag`, `?search`) |
| GET    | `/posts/:id`          | Public          | Get a single post                               |
| POST   | `/posts`              | Private         | Create a post                                    |
| PUT    | `/posts/:id`          | Private (owner/admin) | Update a post                              |
| DELETE | `/posts/:id`          | Private (owner/admin) | Delete a post                              |

**Create/Update post body:**
```json
{ "title": "My First Post", "content": "Hello world, this is my first blog post!", "tags": ["intro", "node"] }
```

### Comments

| Method | Endpoint                     | Access          | Description                  |
|--------|-------------------------------|-----------------|-------------------------------|
| GET    | `/posts/:postId/comments`     | Public          | List comments for a post     |
| POST   | `/posts/:postId/comments`     | Private         | Add a comment to a post      |
| DELETE | `/comments/:id`               | Private (owner/admin) | Delete a comment        |

**Create comment body:**
```json
{ "text": "Great post, thanks for sharing!" }
```

### Health Check

```
GET /api/health  →  { "status": "ok", "timestamp": "..." }
```

## Error Response Format

All errors return a consistent shape:

```json
{ "status": "error", "message": "No post found with that id" }
```

In `development` mode, the response also includes the stack trace to aid debugging.

## Example: Full flow with curl

```bash
# 1. Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@example.com","password":"secret123"}'

# 2. Login (copy the token from the response)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"secret123"}'

# 3. Create a post (replace <TOKEN>)
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"title":"Hello","content":"My first post via the API!"}'

# 4. List posts
curl http://localhost:3000/api/posts
```

## Deployment Notes

- Set `NODE_ENV=production` in your deployment platform's environment settings.
- Use a managed MongoDB instance (e.g., MongoDB Atlas) — most PaaS providers don't persist local databases.
- Set `MONGO_URI` and `JWT_SECRET` as environment variables in your hosting dashboard (Railway, Render, etc.) — never commit `.env` to git (`.gitignore` already excludes it).

## License

MIT

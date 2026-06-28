# FreshCart - Family Grocery Delivery App 🥬🍅

A lightweight, production-ready, full-stack grocery storefront and admin dashboard application designed for family-run businesses. Optimized to run on free-tier services like Vercel (Frontend) and Render or Supabase (Backend & Database).

---

## 🛠️ Technology Stack

- **Frontend:** React (Vite), Tailwind CSS v4, Axios, React Router, Lucide Icons.
- **Backend:** Node.js, Express, Zod (validation), CORS, BcryptJS, JWT.
- **Database & ORM:** PostgreSQL, Prisma ORM.

---

## 📁 Project Structure

```text
├── backend/            # Express.js REST API server
│   ├── src/
│   │   ├── middleware/ # JWT Auth middlewares
│   │   ├── routes/     # Auth, products, and orders routes
│   │   └── prisma.js   # Shared Prisma Client client instance
│   ├── .env.example    # API environmental variables schema
│   ├── package.json    # Backend dependencies & custom scripts
│   └── server.js       # App entry point
├── frontend/           # React single page application (Vite)
│   ├── src/
│   │   ├── components/ # Shared UI elements (Navbar)
│   │   ├── context/    # Global React state (Cart & Auth context)
│   │   ├── pages/      # Storefront, Checkout, AdminLogin, AdminDashboard
│   │   ├── api.js      # Axios client configuration with JWT injection
│   │   ├── index.css   # Global styles and Tailwind imports
│   │   └── main.jsx    # Vite App bootstrapping
│   ├── package.json    # Frontend dependencies
│   └── vite.config.js  # Vite settings with Tailwind CSS v4 plugin
├── prisma/             # Prisma database modeling
│   ├── schema.prisma   # PostgreSQL models (User, Product, Order, OrderItem)
│   └── seed.js         # Initial mock products and default Admin account
├── package.json        # Root scripts helper for running multi-services
└── README.md           # Getting started and deployment guide
```

---

## ⚡ Local Setup

### Prerequisites
- Node.js installed (v18+ recommended)
- A running PostgreSQL database instance (or a free Supabase database connection string)

### 1. Database Configuration
1. Navigate to the `/backend` folder:
   ```bash
   cd backend
   ```
2. Copy the sample environment file:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and configure your database URL:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/grocery_db?schema=public"
   JWT_SECRET="your-custom-jwt-secret-key-here"
   FRONTEND_URL="http://localhost:5173"
   ```

### 2. Install Dependencies
Run from the project root:
```bash
npm run install:all
```

### 3. Generate Prisma Client & Run Seeding
Initialize your database schemas, build tables, and seed dummy products + your administrator account:
```bash
# Generate client
npm run prisma:generate --prefix backend

# Apply DB migrations (ensure PostgreSQL is running)
npx prisma migrate dev --name init --schema=./prisma/schema.prisma

# Seed data
npm run db:seed --prefix backend
```

**Default Admin Credentials:**
- **Email:** `admin@grocery.com`
- **Password:** `admin123`

### 4. Running the Dev Servers
Launch both servers in development mode:
- **Backend API:** `npm run dev:backend` (runs on `http://localhost:5000`)
- **React Frontend:** `npm run dev:frontend` (runs on `http://localhost:5173`)

---

## 🚀 Production Deployment

### 1. Database & Backend (Render.com)

1. Create a free PostgreSQL instance on **Render** (or **Supabase**). Copy the connection string.
2. Create a new **Web Service** on Render linked to your repository.
3. Configure the service settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npm run prisma:generate`
   - **Start Command:** `npm run prisma:migrate && npm start`
4. Set the following **Environment Variables** in Render's dashboard:
   - `DATABASE_URL`: Your PostgreSQL connection string.
   - `JWT_SECRET`: A secure random password string.
   - `PORT`: `10000` (Render defaults to routing here automatically).
   - `FRONTEND_URL`: The URL of your Vercel deployment (e.g. `https://your-app.vercel.app`).
   - `NODE_ENV`: `production`

### 2. Frontend (Vercel)

1. Go to **Vercel** and select **Add New Project** from your Git repository.
2. Select the **Root Directory** as `frontend`.
3. Set the Framework Preset to **Vite**.
4. Set the **Build Command** to `npm run build` and Output Directory to `dist`.
5. Add the **Environment Variable**:
   - `VITE_API_URL`: Set it to your Render web service URL (e.g. `https://your-backend.onrender.com/api`).
6. Click **Deploy**.

---

## ⚖️ Lightweight Architecture Decisions

- **Axios Interceptor Pattern:** Handles automatic injection of JWT headers on every request to admin paths.
- **LocalStorage State Sync:** Keeps user's shopping carts and user login session cached in the browser safely, preventing loss of shopping details on page reloads without database overhead.
- **Atomic Transactions:** Subtracting product inventory and placing orders happens within a safe `$transaction` lock in the database to prevent double-ordering or race conditions.
- **Pure CSS/Tailwind v4:** Compiled natively inside Vite, creating an extremely small, optimized browser asset bundle.

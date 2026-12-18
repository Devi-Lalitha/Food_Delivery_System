# Foodie Express – Full-Stack Next.js + FastAPI Food Delivery Application

Welcome to **Project 5: Foodie Express**, a full-stack online food delivery application built with:

- **Frontend:** HTML5, CSS3, JavaScript (ES6+), React.js, Next.js (App Router)
- **Backend:** Python, FastAPI, SQLAlchemy, SQLite, PyJWT, Argon2 (`pwdlib`)

---

## 1. What FastAPI Does
**FastAPI** is a modern Python web framework used to build backend APIs. In Foodie Express, FastAPI:
- Receives HTTP requests from Next.js (`POST /auth/login`, `GET /products`, `POST /customer/orders`, etc.).
- Validates incoming data automatically using **Pydantic schemas**.
- Hashes passwords securely with **Argon2** and creates signed **JWT** tokens stored inside **HTTP-only cookies**.
- Enforces role-based permissions on every protected route (`customer` vs `admin`).
- Auto-generates interactive API documentation at **http://localhost:8000/docs**.

## 2. What Next.js Does
**Next.js** (with **App Router**) powers the frontend user interface in the browser:
- Maps folders under `src/app/` directly to pages (`/`, `/menu`, `/cart`, `/login`, `/register`, `/customer/dashboard`, `/orders`, `/profile`, `/admin`, `/admin/products`, `/admin/orders`, `/admin/users`).
- Uses reusable React components (`Navbar`, `Hero`, `Categories`, `FoodMenu`, `FoodCard`, `Cart`, `OrderForm`, `Footer`).
- Uses `CartContext` for shopping cart state and `AuthContext` for logged-in user state.

## 3. How the Frontend Connects to the Backend
All API calls go through a single helper file: `src/lib/api.js`.
- It reads the backend URL from `.env.local` (`NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`).
- Every `fetch()` request includes `credentials: "include"` so the browser automatically sends and receives FastAPI's HTTP-only authentication cookie.
- FastAPI enables **CORS** (`CORSMiddleware`) specifically for `http://localhost:3000` with `allow_credentials=True`.

## 4. How the SQLite Database Works
- SQLite stores all data in a single file (`backend/foodie_express.db`)—no separate database server is required.
- **SQLAlchemy ORM** defines four connected tables in `backend/app/models.py`:
  1. `users` — registered customers and seeded admins (`password_hash`, `role`)
  2. `products` — food items on the menu
  3. `orders` — customer orders linked to `users.id`
  4. `order_items` — individual dishes inside each order linked to `orders.id` and `products.id`
- Tables and the 12 default menu dishes are created automatically when FastAPI starts.

## 5. How Login and Registration Work
1. **Registration (`/register` -> `POST /auth/register`):**
   - Validates full name, email, and matching passwords.
   - Rejects duplicate emails.
   - Hashes the password with **Argon2** (`pwdlib`)—plaintext passwords are never saved.
   - Always forces `role = "customer"` on the backend.
   - Sets an **HTTP-only cookie** containing a signed JWT token (`exp` expiration included).
2. **Login (`/login` -> `POST /auth/login`):**
   - Sends email, password, and the selected login type (`customer` or `admin`).
   - FastAPI verifies the Argon2 password hash against SQLite.
   - FastAPI compares the user's real stored database role with the selected login type and blocks mismatches.
   - Redirects verified admins to `/admin` and verified customers to `/customer/dashboard`.
3. **Why HTTP-only cookies?**
   - Unlike `localStorage`, browser JavaScript cannot read an HTTP-only cookie, protecting your session token from XSS attacks.

## 6. How Role-Based Access Works
- **Frontend (`ProtectedRoute.jsx`):** Checks `useAuth()` and redirects unauthenticated visitors to `/login`, customers away from `/admin/*`, and admins away from `/customer/dashboard`, `/orders`, and `/profile`.
- **Backend (`dependencies.py`):** Every protected endpoint independently checks `get_current_user`, `require_customer`, or `require_admin` using the database user's actual `role`.
  - Customers can only view and place **their own** orders.
  - Customers get `403 Forbidden` if they try to call any `/admin/*` endpoint.
  - Visitors without a cookie get `401 Unauthorized` on `/customer/*` and `/admin/*`.

---

## 7. Windows Setup Instructions (Command Prompt)

Open **Command Prompt (`cmd`)** inside the `Project-5-NextJS` folder.

### Step A: Install Backend Dependencies & Create Virtual Environment
```bat
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

### Step B: Configure Backend Environment File
Copy `.env.example` to `.env`:
```bat
copy .env.example .env
```
Open `backend\.env` in Notepad or VS Code and replace the placeholder values:
- Set `JWT_SECRET_KEY` to a long random secret string (at least 16 characters).
- Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to your chosen initial administrator credentials.

### Step C: Create the First Admin Account
With the virtual environment activated inside `backend\`:
```bat
python seed_admin.py
```
> You can safely run `python seed_admin.py` multiple times—it skips creation if that admin email already exists.

### Step D: Start the FastAPI Backend (`http://localhost:8000`)
Inside `Project-5-NextJS\backend` (with `.venv` activated):
```bat
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
- API Health Check: http://localhost:8000/health
- Interactive Swagger Docs: http://localhost:8000/docs

### Step E: Configure & Start the Next.js Frontend (`http://localhost:3000`)
Open a **second Command Prompt** inside `Project-5-NextJS`:
```bat
npm install
```
Make sure `.env.local` exists in `Project-5-NextJS\` with:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```
Start Next.js (if running inside a OneDrive folder on Windows and `.next` causes a `readlink` error, remove `.next` first):
```bat
rmdir /s /q .next 2>nul
npm run dev
```
Open **http://localhost:3000** in Google Chrome.

---

## 8. Testing Customer & Admin Flows

1. **Public Browsing:** Visit `http://localhost:3000` and `/menu` without logging in—search dishes, filter categories, and add items to your cart.
2. **Customer Registration & Login:** Go to `/register`, create a customer account, confirm automatic sign-in and redirect to `/customer/dashboard`, place an order on `/cart`, check `/orders` and `/profile`, then click **Logout**.
3. **Admin Login & Operations:** Go to `/login`, choose **Login as Admin**, enter the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend\.env`, confirm redirect to `/admin`, manage products at `/admin/products`, update order status at `/admin/orders`, and inspect registered customers at `/admin/users`.

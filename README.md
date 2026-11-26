# BatchBite – Home Food Business Management Platform

A production-style, full-stack **MERN** application designed for home bakers, tiffin creators, and artisan chefs who prepare food in planned batches with strict capacity limits and order cutoff deadlines.

---

## 🌟 Why BatchBite?

Home-based food businesses operate differently from conventional on-demand restaurants:
- They cook or bake in **limited planned batches** (e.g., 20 boxes of artisan brownies for Saturday pickup).
- They need **strict order cutoff deadlines** (e.g., Friday 6 PM) to procure fresh ingredients without waste.
- They cannot afford overselling or unorganized orders scattered across WhatsApp messages or Instagram DMs.

**BatchBite** solves this problem by giving home food entrepreneurs a focused platform to publish batch drops, enforce capacity limits in real-time, generate automated bake sheets, and manage pre-orders from placement to pickup.

---

## 🎨 Visual Design & Theme

- **Palette**: Warm cream background (`#FAF7F2`, `#FFFFFF`), vibrant culinary orange (`#E65100`, `#FF7A00`), deep forest green (`#1B4332`, `#2D6A4F`), and warm border tones (`#E8DED1`).
- **Typography**: Clean modern typography powered by *Outfit* for headings, *Plus Jakarta Sans* for clean body UI, and *Playfair Display* for artisanal accents.
- **Experience**: Responsive food cards, live countdown timers, capacity progress bars, customer cart drawer, visual order timeline stepper, and dedicated owner dashboard sidebar.

---

## 🏗️ Architecture & Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Bootstrap 5.3, Bootstrap Icons, React Router v6, Axios, Canvas Confetti, Vite |
| **Backend** | Node.js, Express.js, JWT (`jsonwebtoken`), Password Hashing (`bcryptjs`), Multer |
| **Database** | MongoDB with Mongoose ODM (Atomic operations, relational references, snapshot schemas) |

---

## 👥 Two Separate Experiences

### 1. Customer Storefront
- **Browse Active Batches**: Discover open pre-order drops with live countdown timer to the cutoff deadline.
- **Dietary & Category Filtering**: Filter by Vegetarian, Vegan, Gluten-Free, Eggless, Dairy-Free, or search by keyword.
- **Real-Time Stock Counter**: Badges update dynamically (`Only 4 left in this batch`).
- **Interactive Pre-Order Cart**: Batch-aware cart preventing accidental mixing of different pickup locations or dates.
- **Checkout & Pickup Details**: Specify customer contact, time window preference, special dietary or packaging notes.
- **Order Confirmation & Live Tracker**: Celebratory visual confirmation with a 5-step status tracker:
  `Order Placed` ➔ `Confirmed` ➔ `In Kitchen Prep` ➔ `Ready for Pickup` ➔ `Completed`.
- **My Pre-Orders Portal**: View order receipts and cancel eligible orders with automatic stock restoral.

### 2. Business Owner Admin Panel
- **Executive Operations Dashboard**: Total confirmed sales, total orders, pending approvals, active in-kitchen prep, capacity utilization progress bars, 7-day sales breakdown, and recent orders.
- **Food Product Catalog (CRUD)**: Add, edit, activate/deactivate, or delete food items with unit pricing, dietary tags, allergens, and photo uploads / URL support.
- **Batch Scheduling Wizard**: Create planned batches with title, description, order deadline cutoff, prep date, pickup date & time window, pickup instructions, and multi-product allocation with defined capacity limits.
- **Order Management & Lifecycle Transitions**: Transition orders (`Pending` ➔ `Confirmed` ➔ `Preparing` ➔ `Ready` ➔ `Completed` / `Cancelled` / `Rejected`) with internal kitchen notes.
- **Production Bake Sheet ("Prep Report")**:
  - Automatically calculates total units of each product to prepare across all confirmed customer orders.
  - Interactive packaging station checklist (tick off boxes as they are packed).
  - **One-Click CSV Export** of customer orders for offline preparation and packing labels.
- **Kitchen Profile & Pickup Settings**: Manage kitchen studio address, phone, contact instructions, branding banner, and social links.

---

## 🛡️ Business Rules & Concurrency Protection

1. **Order Cutoff Deadlines**: Pre-orders automatically reject after the batch's order deadline (`now > batch.orderDeadline`).
2. **Atomic Stock Decrement**: Uses atomic `$inc` checks on MongoDB to guarantee that two concurrent customers cannot reserve more than the batch capacity.
3. **Snapshot Pricing**: Order line items freeze the product name and unit price at checkout time, ensuring future catalog price edits do not alter past historical orders.
4. **Stock Restoration on Cancellation**: When a customer or owner cancels/rejects an order, reserved inventory is automatically and atomically credited back to the batch.
5. **Role-Based Authorization**: JWT middleware validates `customer` vs `owner` roles, preventing unauthorized access.

---

## 📁 Project Directory Structure

```
BatchBite/
├── server/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Register, Login, Profile
│   │   ├── businessController.js # Kitchen Profile & Storefront
│   │   ├── productController.js  # Food Products CRUD & Images
│   │   ├── batchController.js    # Batch creation, scheduling & stock
│   │   ├── orderController.js    # Order placement, atomic stock & lifecycle
│   │   └── analyticsController.js# Stats, Bake Sheet, CSV Export
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification & role authorization
│   │   ├── uploadMiddleware.js   # Multer image upload filter
│   │   └── errorHandler.js       # Centralized error handler
│   ├── models/
│   │   ├── User.js               # Customers and Kitchen Owners
│   │   ├── Business.js           # Kitchen info & pickup instructions
│   │   ├── Product.js            # Food items catalog
│   │   ├── Batch.js              # Scheduled drops & item capacities
│   │   └── Order.js              # Order receipts, status history & snapshots
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── businessRoutes.js
│   │   ├── productRoutes.js
│   │   ├── batchRoutes.js
│   │   ├── orderRoutes.js
│   │   └── analyticsRoutes.js
│   ├── utils/
│   │   ├── seedData.js           # Sample bakeries, customers & bakes
│   │   └── seedRunner.js         # Automated MongoDB database populator
│   ├── uploads/                  # Static file uploads
│   ├── .env                      # Server environment configuration
│   ├── .env.example
│   ├── package.json
│   └── server.js                 # Express application entry
│
├── client/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   └── axiosInstance.js  # Axios with JWT bearer interceptors
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── ProtectedRoute.jsx
│   │   │   │   ├── StatusBadge.jsx
│   │   │   │   └── CountdownTimer.jsx
│   │   │   ├── customer/
│   │   │   │   ├── BatchCard.jsx
│   │   │   │   ├── ProductCard.jsx
│   │   │   │   ├── CartDrawer.jsx
│   │   │   │   └── OrderStatusTracker.jsx
│   │   │   └── owner/
│   │   │       ├── OwnerSidebar.jsx
│   │   │       ├── StatCard.jsx
│   │   │       ├── BatchFormModal.jsx
│   │   │       ├── ProductFormModal.jsx
│   │   │       └── OrderStatusModal.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # Authentication state & persistent login
│   │   │   └── CartContext.jsx   # Batch-aware cart state & totals
│   │   ├── pages/
│   │   │   ├── customer/
│   │   │   │   ├── HomePage.jsx
│   │   │   │   ├── MenuPage.jsx
│   │   │   │   ├── CheckoutPage.jsx
│   │   │   │   ├── OrderConfirmationPage.jsx
│   │   │   │   ├── CustomerOrdersPage.jsx
│   │   │   │   └── TrackOrderPage.jsx
│   │   │   ├── owner/
│   │   │   │   ├── OwnerDashboardPage.jsx
│   │   │   │   ├── OwnerProductsPage.jsx
│   │   │   │   ├── OwnerBatchesPage.jsx
│   │   │   │   ├── OwnerOrdersPage.jsx
│   │   │   │   ├── OwnerPrepReportPage.jsx
│   │   │   │   ├── OwnerAnalyticsPage.jsx
│   │   │   │   └── OwnerProfilePage.jsx
│   │   │   └── auth/
│   │   │       ├── LoginPage.jsx
│   │   │       └── RegisterPage.jsx
│   │   ├── styles/
│   │   │   └── custom.css        # Warm culinary design system styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
│
├── setup.bat                     # Windows 1-click installer and seeder
├── run_all.bat                   # Windows 1-click concurrent server launcher
├── package.json
└── README.md
```

---

## 🚀 Quick Setup & Installation

### Prerequisites
1. **Node.js** (v18.0 or higher)
2. **MongoDB** installed and running on default port `27017`

---

### Option A: 1-Click Automated Setup (Windows)
1. Double-click **`setup.bat`** in the project root folder. It will:
   - Install backend dependencies
   - Connect to MongoDB and seed demo bakeries, products, batches and orders
   - Install frontend dependencies
2. Double-click **`run_all.bat`** to start both the backend (Port 5000) and frontend (Port 5173).

---

### Option B: Manual Setup

#### 1. Setup Backend
```bash
cd server
npm install
npm run seed       # Seeds realistic sample data into MongoDB
npm start          # Runs on http://localhost:5000
```

#### 2. Setup Frontend
```bash
cd ../client
npm install
npm run dev        # Runs on http://localhost:5173
```

Open **`http://localhost:5173`** in your browser.

---

## 🔑 Demo Login Accounts

| Role | Name | Email | Password | Business |
|---|---|---|---|---|
| **Kitchen Owner** | Chef Clara Bennett | `owner@sweetcrust.com` | `password123` | Sweet Crust Artisan Bakes |
| **Kitchen Owner** | Maya Patel | `maya@tiffinbox.com` | `password123` | Mama Maya Homestyle Tiffins |
| **Customer** | Alex Rivera | `customer@batchbite.com` | `password123` | - |
| **Customer** | Sarah Chen | `sarah@batchbite.com` | `password123` | - |

*(Note: The login page includes convenient **1-Click Demo Fill** buttons to switch between Owner and Customer testing instantly without typing credentials).*

---

## 🧪 Testing the User Journeys

### User Journey 1: Customer Pre-Order Flow
1. Navigate to **`http://localhost:5173`**.
2. Click **"Explore Active Drops"** or **"Browse Batches & Menu"**.
3. View the **"Saturday Artisan Pastry & Sourdough Drop"**. Note the live countdown timer and remaining items indicator.
4. Add `1x Country Sourdough Loaf` and `2x Signature Brownie Box` to the cart.
5. Click **"Review Pre-Order"** to open the Cart Drawer.
6. Click **"Proceed to Checkout"**.
7. If not logged in, log in with `customer@batchbite.com` / `password123`.
8. Review the pickup window, fill in any special kitchen notes, check the agreement box, and click **"Confirm Pre-Order"**.
9. Celebrate the confetti confirmation! Note the generated order number (e.g. `BB-20261118-XXXX`) and live status tracker.
10. Navigate to **"My Pre-Orders"** to view receipt history.

### User Journey 2: Kitchen Owner Fulfillment & Bake Sheet
1. Log in as owner: `owner@sweetcrust.com` / `password123`.
2. Inspect the **Owner Dashboard**:
   - Total sales and pending approvals update in real-time.
   - Batch capacity bar shows exact remaining vs reserved units.
3. Click **"Customer Orders"**:
   - Click **"Update"** on the customer's order.
   - Transition status from `Pending` ➔ `Confirmed` ➔ `Preparing` ➔ `Ready` with internal kitchen notes.
4. Click **"Prep & Bake Sheet"**:
   - See aggregated production quantities (total Brownie boxes and Sourdough loaves to bake).
   - Use the interactive packaging station checklist to tick off customer boxes.
   - Click **"Export Orders CSV"** to download the packing list spreadsheet.
5. Click **"Food Batches"** ➔ **"Schedule New Batch"** to test creating a brand new batch with customized stock allocation.
6. Click **"Food Products"** to test adding new pastries with photo URLs and dietary preferences.

### User Journey 3: Stock Rollback on Cancellation
1. Log in as Customer `customer@batchbite.com`.
2. In **"My Pre-Orders"**, find an active order.
3. Click **"Cancel Order"**.
4. Confirm cancellation. Notice the order immediately moves to `Cancelled` and its reserved stock is returned to the batch menu.

---

## 📡 API Reference Overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register customer or kitchen owner |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Private | Fetch logged-in user profile |
| `GET` | `/api/business/public` | Public | List active home food businesses |
| `GET` | `/api/business/me` | Owner | Get owner's business profile |
| `PUT` | `/api/business/me` | Owner | Update business pickup settings & bio |
| `GET` | `/api/products/public` | Public | Browse food items |
| `POST` | `/api/products` | Owner | Create a new food product |
| `GET` | `/api/products/owner/list` | Owner | List all owner products with filters |
| `PUT` | `/api/products/:id` | Owner | Update product details |
| `DELETE` | `/api/products/:id` | Owner | Delete product |
| `PATCH` | `/api/products/:id/toggle-status` | Owner | Toggle active/deactivated status |
| `POST` | `/api/products/upload-image` | Owner | Upload food photo via Multer |
| `GET` | `/api/batches/public` | Public | List open batches accepting pre-orders |
| `GET` | `/api/batches/:id` | Public | View single batch details & remaining stock |
| `POST` | `/api/batches` | Owner | Schedule & publish a new batch offering |
| `GET` | `/api/batches/owner/list` | Owner | List owner's scheduled batches |
| `PATCH` | `/api/batches/:id/status` | Owner | Update batch lifecycle status |
| `POST` | `/api/orders` | Customer | Place pre-order with atomic reservation & server pricing |
| `GET` | `/api/orders/my` | Customer | List logged-in customer's orders |
| `POST` | `/api/orders/:id/cancel` | Customer | Cancel eligible order & release reserved stock |
| `GET` | `/api/orders/business` | Owner | List customer orders for owner's kitchen |
| `PATCH` | `/api/orders/:id/status` | Owner | Transition order status (`Pending` ➔ `Completed` / `Cancelled`) |
| `GET` | `/api/analytics/dashboard` | Owner | Get dashboard sales metrics & capacity stats |
| `GET` | `/api/analytics/prep-report/:batchId` | Owner | Aggregated bake quantities & packaging checklist |
| `GET` | `/api/analytics/export-csv/:batchId` | Owner | Export batch orders to CSV spreadsheet |

---

## 📄 License
MIT License. Built for independent home-based food creators and artisanal bakers.

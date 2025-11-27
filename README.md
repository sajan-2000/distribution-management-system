# Distribution Management System (DMS)

A complete MERN stack application for managing product distribution, orders, and payments with role-based access control.

## 🚀 Tech Stack

- **Backend:**
  - Node.js + Express.js
  - MongoDB Atlas
  - JWT Authentication
  - Razorpay Payment Integration

- **Frontend:**
  - React 18
  - Vite
  - React Router
  - Axios

## 📁 Project Structure

```
distribution-management-system/
├── backend/
│   ├── src/
│   │   ├── app.js                 # Express app setup
│   │   ├── server.js              # Server entry point
│   │   ├── config/
│   │   │   ├── db.js              # MongoDB connection
│   │   │   └── env.js             # Environment config
│   │   ├── models/                # MongoDB models
│   │   │   ├── User.js
│   │   │   ├── Product.js
│   │   │   ├── Order.js
│   │   │   └── Payment.js
│   │   ├── controllers/           # Request handlers
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── orderController.js
│   │   │   └── paymentController.js
│   │   ├── services/              # Business logic layer
│   │   │   ├── authService.js
│   │   │   ├── productService.js
│   │   │   ├── orderService.js
│   │   │   ├── paymentService.js
│   │   │   └── notificationService.js
│   │   ├── routes/
│   │   │   ├── index.js           # Main route aggregator
│   │   │   ├── authRoutes.js
│   │   │   ├── productRoutes.js
│   │   │   ├── orderRoutes.js
│   │   │   └── paymentRoutes.js
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.js
│   │   │   └── errorMiddleware.js
│   │   └── utils/
│   │       ├── jwt.js
│   │       ├── apiResponse.js
│   │       ├── logger.js
│   │       └── razorpayClient.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx
    │   ├── pages/
    │   │   ├── auth/
    │   │   ├── customer/
    │   │   └── admin/
    │   ├── components/
    │   │   └── Layout/
    │   ├── services/              # API services
    │   ├── context/               # React Context
    │   └── hooks/                 # Custom hooks
    └── package.json
```

## 🔧 Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- MongoDB Atlas account (or local MongoDB)
- Razorpay test account

### 1. MongoDB Atlas Setup

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Create a database user
4. Whitelist your IP address (or use `0.0.0.0/0` for development)
5. Get your connection string (format: `mongodb+srv://username:password@cluster.mongodb.net/dbname`)

### 2. Razorpay Test Keys Setup

1. Sign up at [Razorpay](https://razorpay.com/)
2. Go to Dashboard → Settings → API Keys
3. Generate Test Keys
4. Copy `Key ID` and `Key Secret`

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dms?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
CLIENT_URL=http://localhost:5173

# Razorpay Test Mode Keys
RAZORPAY_KEY_ID=your_test_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
RAZORPAY_WEBHOOK_SECRET=optional_webhook_secret
```

Run the backend:

```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### 4. Frontend Setup

```bash
cd frontend
npm install
```

Run the frontend:

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 🔐 Authentication & Roles

### User Roles

- **Customer:** Can create orders, view their orders, and make payments
- **Admin:** Can manage products, view all orders, and update order statuses

### Default Admin User

To create an admin user, you can either:

1. Use MongoDB Compass or Atlas UI to manually update a user's role to `"admin"`
2. Or register a user and update it via MongoDB:

```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

## 📋 Features

### Customer Features

- ✅ User registration and login
- ✅ Browse products
- ✅ Create orders with cart functionality
- ✅ View order history with real-time status updates (polling)
- ✅ Checkout and payment via Razorpay
- ✅ Order status tracking

### Admin Features

- ✅ Product CRUD operations
- ✅ View all orders with filters
- ✅ Update order status (Pending → Processing → Dispatched → Delivered)
- ✅ Handle "On Hold" orders (insufficient stock)
- ✅ Stock management

## 💳 Payment Flow

1. **Customer creates order** → Order created with status "Pending" or "On Hold" (if stock insufficient)
2. **Customer clicks "Pay Now"** → Frontend calls `/api/payments/create-order`
3. **Backend creates Razorpay order** → Returns Razorpay order ID and key
4. **Frontend opens Razorpay checkout** → Customer completes payment
5. **Payment success** → Frontend calls `/api/payments/verify` with payment details
6. **Backend verifies signature** → Updates order payment status to "Paid"
7. **Admin processes order** → Updates status through lifecycle

## 🔄 Order Lifecycle

```
Pending → Processing → Dispatched → Delivered
   ↓
On Hold (if stock insufficient)
```

- **Pending:** Order created, payment pending or completed
- **On Hold:** Insufficient stock (admin must update stock first)
- **Processing:** Stock decremented, order being prepared
- **Dispatched:** Order shipped
- **Delivered:** Order completed
- **Rejected:** Order cancelled

## 🏗️ Architecture

### Backend Architecture

- **Layered Architecture:**
  - **Routes:** Define endpoints and mount controllers
  - **Controllers:** Handle HTTP requests/responses, call services
  - **Services:** Contain all business logic
  - **Models:** MongoDB schemas

- **Key Principles:**
  - All business logic in service layer
  - Controllers are thin and delegate to services
  - Single route index file (`routes/index.js`) aggregates all routes
  - Main app only mounts `/api` route

### Frontend Architecture

- **Component-based:** Reusable components with clear separation
- **Context API:** Global auth state management
- **Custom Hooks:** Reusable logic (useAuth, useOrdersPolling)
- **Protected Routes:** Role-based route protection
- **API Services:** Centralized API calls

## 🔔 Notification Service

The `notificationService.js` is a stub service ready for future integration:

- Currently logs notifications
- Ready for email integration (SendGrid, AWS SES, Nodemailer)
- Ready for SMS integration (Twilio, AWS SNS)
- Can be extended for push notifications and WebSockets

## 🚀 Future Improvements

- [ ] Email notifications via notificationService
- [ ] WebSocket integration for real-time order updates
- [ ] Analytics and reporting dashboard
- [ ] Inventory management with low stock alerts
- [ ] Order cancellation and refund handling
- [ ] Multi-currency support
- [ ] Advanced search and filtering
- [ ] Export orders to CSV/PDF
- [ ] Customer reviews and ratings
- [ ] Admin user management

## 📝 API Endpoints

### Auth
- `POST /api/auth/register` - Register customer
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get current user profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)
- `PATCH /api/products/:id/stock` - Update stock (Admin)

### Orders
- `POST /api/orders` - Create order (Customer)
- `GET /api/orders` - Get all orders (Admin) or customer orders
- `GET /api/orders/my-orders` - Get customer's orders
- `GET /api/orders/:id` - Get order by ID
- `PATCH /api/orders/:id/status` - Update order status (Admin)

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify` - Verify payment signature
- `POST /api/payments/webhook` - Razorpay webhook handler

## 🐛 Troubleshooting

### Backend Issues

- **MongoDB Connection Error:** Check your `MONGODB_URI` in `.env`
- **Razorpay Error:** Verify your test keys are correct
- **JWT Error:** Ensure `JWT_SECRET` is set in `.env`

### Frontend Issues

- **API Calls Failing:** Check backend is running on port 5000
- **Razorpay Checkout Not Opening:** Ensure Razorpay script is loaded
- **Auth Issues:** Clear localStorage and login again

## 📄 License

This project is for educational purposes.

## 👨‍💻 Development

### Backend Development

```bash
cd backend
npm run dev  # Uses node --watch for auto-reload
```

### Frontend Development

```bash
cd frontend
npm run dev  # Vite dev server with HMR
```

### Production Build

```bash
# Backend
cd backend
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

---
# 🏍️ Rent Kadai - Vehicle Rental Platform

A full-stack B2C vehicle (bike/scooty/cruiser) rental web application built with React, Node.js, Express, and MongoDB.

![Rent Kadai](https://img.shields.io/badge/Status-Active-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

### 👤 User Features
- 🏠 Browse available vehicles with category tabs (Bike, Scooty, Cruiser)
- 🔍 Advanced search and filtering options
- 🔐 Register/Login with JWT authentication
- 📅 Book vehicles for specific date/time ranges
- 💳 Multiple payment options (UPI, Card, NetBanking, Wallet)
- 📋 View booking history with status tracking
- ❌ Cancel bookings before start time
- 💰 Dynamic price calculation based on duration

### 👨‍💼 Admin Features
- 📊 Interactive dashboard with Chart.js analytics
- 📈 Revenue breakdown by vehicle category (Bike, Scooty, Cruiser, Other)
- 🏍️ Add, edit, delete vehicles with image URLs
- 📝 View and manage all bookings
- ✅ Update booking status (Pending, Confirmed, Completed, Cancelled)
- 💵 View payment statistics and transaction history
- 🔄 Process refunds for cancelled bookings

### 🚗 Vehicle Categories
- **Scooty**: Activa, Jupiter, Access, Fascino, Ntorq, Dio, Destini, Pleasure, Burgman
- **Bike**: Pulsar, Apache RTR 160, FZ, Splendor, Shine, Unicorn, Hornet, MT-15, NS200
- **Cruiser**: Classic 350, Bullet, Meteor, Avenger, Hunter 350, GT 650

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, React Router v6, Axios, Chart.js
- **Backend**: Node.js, Express.js, express-validator
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens), bcryptjs
- **Styling**: Plain CSS with responsive design

## 📁 Project Structure

```
RentKadai/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── vehicleController.js
│   │   ├── bookingController.js
│   │   └── paymentController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Vehicle.js
│   │   ├── Booking.js
│   │   └── Payment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── vehicleRoutes.js
│   │   ├── bookingRoutes.js
│   │   └── paymentRoutes.js
│   ├── utils/
│   │   └── seeder.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Footer/
    │   │   ├── Loading/
    │   │   ├── Navbar/
    │   │   ├── ProtectedRoute/
    │   │   └── VehicleCard/
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Admin/
    │   │   ├── Dashboard/
    │   │   ├── Home/
    │   │   ├── Login/
    │   │   ├── MyBookings/
    │   │   ├── Payment/
    │   │   ├── Register/
    │   │   └── VehicleDetails/
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   ├── bookingService.js
    │   │   ├── paymentService.js
    │   │   └── vehicleService.js
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables in `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/rentkadai
   JWT_SECRET=your_secret_key
   JWT_EXPIRE=7d
   ```

4. Seed the database with sample vehicles:
   ```bash
   node utils/seeder.js
   ```

5. Start the server:
   ```bash
   npm run dev
   ```
   Server runs on http://localhost:5000

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open http://localhost:3000 in your browser

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/updateprofile` | Update profile |

### Vehicles
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vehicles` | Get all vehicles |
| GET | `/api/vehicles/:id` | Get single vehicle |
| GET | `/api/vehicles/available` | Get available vehicles for date range |
| POST | `/api/vehicles` | Create vehicle (Admin) |
| PUT | `/api/vehicles/:id` | Update vehicle (Admin) |
| DELETE | `/api/vehicles/:id` | Delete vehicle (Admin) |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings/my` | Get user's bookings |
| GET | `/api/bookings/:id` | Get single booking |
| PUT | `/api/bookings/:id/cancel` | Cancel booking |
| GET | `/api/bookings` | Get all bookings (Admin) |
| PUT | `/api/bookings/:id/status` | Update booking status (Admin) |
| POST | `/api/bookings/calculate-price` | Calculate rental price |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/process` | Process payment |
| GET | `/api/payments/my` | Get user's payments |
| GET | `/api/payments/booking/:bookingId` | Get payment by booking |
| GET | `/api/payments` | Get all payments (Admin) |
| POST | `/api/payments/:id/refund` | Refund payment (Admin) |

## 💳 Payment Methods

The platform supports the following payment methods (mock implementation):
- **UPI**: Enter UPI ID (e.g., user@upi)
- **Card**: Enter card number, expiry, CVV
- **NetBanking**: Select from popular banks
- **Wallet**: Choose from Paytm, PhonePe, Amazon Pay, etc.

## 📊 Admin Dashboard

The admin dashboard includes:
- Total vehicles, bookings, users, and revenue stats
- Interactive bar chart showing revenue by category
- Booking status distribution pie chart
- Recent bookings table with quick actions

## 🎨 Screenshots

### Home Page
- Category tabs for easy browsing
- Filter by price range and availability
- Grid layout of vehicle cards

### Vehicle Details
- High-quality vehicle images
- Specifications and features
- Date/time picker for booking
- Real-time price calculation

### Payment Page
- Order summary with booking details
- Multiple payment method options
- Secure payment processing
- Success confirmation with transaction ID

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

Made with ❤️ for Rent Kadai

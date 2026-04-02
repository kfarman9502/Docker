# 🏨 GrandVista Hotel Management System
### MCA Major Project — Full Stack: HTML + CSS + JavaScript + Node.js + MySQL

---

## 📦 Project Structure

```
hotel-management/
├── index.html       ← Frontend (main UI)
├── style.css        ← Styling (Dark Luxury Theme)
├── app.js           ← Frontend Logic (JS)
├── server.js        ← Node.js + Express Backend (API)
├── schema.sql       ← MySQL Database Schema + Seed Data
├── package.json     ← Node.js Dependencies
└── README.md        ← This file
```

---

## 🚀 How to Run

### Step 1: Setup MySQL Database
```sql
mysql -u root -p < schema.sql
```
This creates the `grandvista_hms` database with all tables, seed rooms, and staff.

### Step 2: Create `.env` File
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=grandvista_hms
PORT=3000
```

### Step 3: Install Node.js Dependencies
```bash
npm install
```

### Step 4: Start the Backend Server
```bash
node server.js
# or for development with auto-reload:
npm run dev
```

### Step 5: Open the Frontend
Open `index.html` directly in browser OR visit:
```
http://localhost:3000
```

---

## 🎯 Modules

| Module | Description |
|--------|-------------|
| **Dashboard** | Live stats, room status grid, today's arrivals |
| **Room Management** | Add/Edit/Delete rooms, filter by type & status |
| **Reservations** | New bookings with auto date & price calculation |
| **Guest Directory** | Guest profiles with ID verification |
| **Check-In / Out** | Front desk operations, live checked-in list |
| **Billing** | Invoice generation, GST calculation, payment |
| **Restaurant** | Menu, food orders by room or table |
| **Staff Management** | HR records, departments, shifts, salary |
| **Reports** | Occupancy stats, revenue summary, bar chart |
| **Settings** | Hotel info, database configuration |

---

## 🗄️ Database Tables

| Table | Purpose |
|-------|---------|
| `rooms` | Room inventory with type, price, status |
| `guests` | Guest profiles with ID documents |
| `bookings` | Reservation records (Reserved→Checked-In→Checked-Out) |
| `food_orders` | Restaurant and room service orders |
| `invoices` | Auto-generated bills on checkout |
| `staff` | Employee records |
| `users` | Admin authentication |

---

## 🔗 REST API Endpoints

### Rooms
- `GET    /api/rooms`           — List all rooms
- `POST   /api/rooms`           — Add new room
- `PUT    /api/rooms/:id`       — Update room
- `DELETE /api/rooms/:id`       — Delete room

### Guests
- `GET    /api/guests`          — List guests (search param)
- `POST   /api/guests`          — Add guest
- `PUT    /api/guests/:id`      — Update guest
- `DELETE /api/guests/:id`      — Delete guest

### Bookings
- `GET    /api/bookings`        — List bookings (status, search params)
- `POST   /api/bookings`        — Create booking
- `POST   /api/bookings/:id/checkin`   — Check-in guest
- `POST   /api/bookings/:id/checkout`  — Check-out & generate invoice
- `POST   /api/bookings/:id/cancel`    — Cancel booking

### Invoices
- `GET    /api/invoices`        — All invoices
- `POST   /api/invoices/:id/pay` — Mark invoice paid

### Food Orders
- `GET    /api/food-orders`     — All food orders
- `POST   /api/food-orders`     — Place order
- `POST   /api/food-orders/:id/deliver` — Mark delivered

### Staff
- `GET    /api/staff`           — All staff
- `POST   /api/staff`           — Add staff
- `PUT    /api/staff/:id`       — Update staff
- `DELETE /api/staff/:id`       — Remove staff

### Reports
- `GET    /api/reports/summary` — Dashboard stats

---

## 💡 Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MySQL (with mysql2 driver)
- **Fonts:** Cormorant Garamond + DM Sans
- **Design:** Dark luxury hotel theme

---

## 🎓 MCA Project Notes

- Demonstrates CRUD operations across 6+ entities
- Uses MySQL transactions for booking integrity
- Implements database views & stored procedures
- REST API architecture (frontend-backend separation)
- Data persists in localStorage for demo without backend

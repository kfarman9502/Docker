// ============================================================
// GrandVista HMS - Node.js + Express Backend Server
// Run: npm install && node server.js
// ============================================================

const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static('.'));

// ===== DATABASE CONFIG =====
const DB_NAME = process.env.DB_NAME || 'grandvista_hms';
const PORT = process.env.PORT || 3000;
const dbBaseConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '112233',
  waitForConnections: true,
  connectionLimit: 10,
};

const defaultAdminHash = '$2b$10$9XjDlv0pJXvqb6jJ0VRqmuJpFRQWKPDsT2PBi5uVr2xE6P0HakpFe';
let pool;

const roomSeedData = [
  ['101', 1, 'Standard', 2500, 2, 'Available', 'WiFi, AC, TV'],
  ['102', 1, 'Standard', 2500, 2, 'Available', 'WiFi, AC, TV'],
  ['103', 1, 'Standard', 2500, 2, 'Available', 'WiFi, AC, TV'],
  ['104', 1, 'Standard', 2500, 2, 'Available', 'WiFi, AC, TV'],
  ['105', 1, 'Deluxe', 4500, 2, 'Available', 'WiFi, AC, TV, Mini Bar, Balcony'],
  ['106', 1, 'Deluxe', 4500, 2, 'Available', 'WiFi, AC, TV, Mini Bar, Balcony'],
  ['107', 1, 'Deluxe', 4500, 3, 'Available', 'WiFi, AC, TV, Mini Bar, Balcony'],
  ['108', 1, 'Suite', 8000, 4, 'Available', 'WiFi, AC, TV, Mini Bar, Jacuzzi, Balcony'],
  ['109', 1, 'Suite', 8000, 4, 'Available', 'WiFi, AC, TV, Mini Bar, Jacuzzi, Balcony'],
  ['110', 1, 'Presidential', 18000, 6, 'Available', 'WiFi, AC, TV, Mini Bar, Jacuzzi, Private Pool, Butler'],
  ['201', 2, 'Standard', 2500, 2, 'Available', 'WiFi, AC, TV'],
  ['202', 2, 'Standard', 2500, 2, 'Available', 'WiFi, AC, TV'],
  ['203', 2, 'Standard', 2500, 2, 'Available', 'WiFi, AC, TV'],
  ['204', 2, 'Standard', 2500, 2, 'Available', 'WiFi, AC, TV'],
  ['205', 2, 'Deluxe', 4500, 2, 'Available', 'WiFi, AC, TV, Mini Bar, Balcony'],
  ['206', 2, 'Deluxe', 4500, 2, 'Available', 'WiFi, AC, TV, Mini Bar, Balcony'],
  ['207', 2, 'Deluxe', 4500, 3, 'Available', 'WiFi, AC, TV, Mini Bar, Balcony'],
  ['208', 2, 'Suite', 8000, 4, 'Available', 'WiFi, AC, TV, Mini Bar, Jacuzzi, Balcony'],
  ['209', 2, 'Suite', 8000, 4, 'Available', 'WiFi, AC, TV, Mini Bar, Jacuzzi, Balcony'],
  ['210', 2, 'Presidential', 18000, 6, 'Available', 'WiFi, AC, TV, Mini Bar, Jacuzzi, Private Pool, Butler'],
  ['301', 3, 'Standard', 2800, 2, 'Available', 'WiFi, AC, TV, City View'],
  ['302', 3, 'Standard', 2800, 2, 'Available', 'WiFi, AC, TV, City View'],
  ['303', 3, 'Deluxe', 4800, 2, 'Available', 'WiFi, AC, TV, Mini Bar, City View'],
  ['304', 3, 'Deluxe', 4800, 2, 'Available', 'WiFi, AC, TV, Mini Bar, City View'],
  ['305', 3, 'Suite', 8500, 4, 'Available', 'WiFi, AC, TV, Mini Bar, Jacuzzi, City View'],
  ['401', 4, 'Deluxe', 5000, 2, 'Available', 'WiFi, AC, TV, Mini Bar, Pool View'],
  ['402', 4, 'Deluxe', 5000, 2, 'Available', 'WiFi, AC, TV, Mini Bar, Pool View'],
  ['403', 4, 'Suite', 9000, 4, 'Available', 'WiFi, AC, TV, Mini Bar, Jacuzzi, Pool View'],
  ['404', 4, 'Suite', 9000, 4, 'Available', 'WiFi, AC, TV, Mini Bar, Jacuzzi, Pool View'],
  ['405', 4, 'Presidential', 20000, 6, 'Available', 'WiFi, AC, TV, Mini Bar, Jacuzzi, Private Terrace, Butler'],
  ['501', 5, 'Suite', 10000, 4, 'Available', 'WiFi, AC, TV, Panoramic View, Jacuzzi'],
  ['502', 5, 'Presidential', 22000, 6, 'Available', 'WiFi, AC, TV, Panoramic View, Private Pool, Butler'],
];

const staffSeedData = [
  ['Rajesh Kumar', 'Front Desk', 'Manager', '9876543210', 45000, 'Morning (6AM-2PM)', 'Active', '2022-01-15'],
  ['Priya Sharma', 'Housekeeping', 'Supervisor', '9876543211', 28000, 'Morning (6AM-2PM)', 'Active', '2022-03-01'],
  ['Amit Singh', 'Restaurant', 'Head Chef', '9876543212', 55000, 'Afternoon (2PM-10PM)', 'Active', '2021-08-10'],
  ['Sunita Devi', 'Security', 'Guard', '9876543213', 22000, 'Night (10PM-6AM)', 'Active', '2023-01-05'],
  ['Vikram Patel', 'Management', 'General Mgr', '9876543214', 80000, 'Morning (6AM-2PM)', 'Active', '2020-05-20'],
  ['Neha Gupta', 'Front Desk', 'Receptionist', '9876543215', 25000, 'Afternoon (2PM-10PM)', 'Active', '2023-06-01'],
];

async function initializeDatabase() {
  const setupConnection = await mysql.createConnection(dbBaseConfig);

  try {
    await setupConnection.query(`
      CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`
      CHARACTER SET utf8mb4
      COLLATE utf8mb4_unicode_ci
    `);
    await setupConnection.query(`USE \`${DB_NAME}\``);

    const schemaStatements = [
      `CREATE TABLE IF NOT EXISTS rooms (
        id INT AUTO_INCREMENT PRIMARY KEY,
        room_number VARCHAR(10) NOT NULL UNIQUE,
        floor TINYINT NOT NULL DEFAULT 1,
        type ENUM('Standard','Deluxe','Suite','Presidential') NOT NULL DEFAULT 'Standard',
        price_per_night DECIMAL(10,2) NOT NULL,
        capacity TINYINT NOT NULL DEFAULT 2,
        status ENUM('Available','Occupied','Reserved','Maintenance') NOT NULL DEFAULT 'Available',
        amenities TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_status (status),
        INDEX idx_type (type)
      ) ENGINE=InnoDB`,
      `CREATE TABLE IF NOT EXISTS guests (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(15) NOT NULL,
        email VARCHAR(100),
        id_type ENUM('Aadhaar','Passport','PAN','Voter ID','Driving License') DEFAULT 'Aadhaar',
        id_number VARCHAR(50),
        nationality VARCHAR(50) DEFAULT 'Indian',
        address TEXT,
        visit_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_phone (phone),
        INDEX idx_name (name)
      ) ENGINE=InnoDB`,
      `CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        booking_id VARCHAR(20) NOT NULL UNIQUE,
        guest_id INT NOT NULL,
        room_id INT NOT NULL,
        check_in DATE NOT NULL,
        check_out DATE NOT NULL,
        nights TINYINT NOT NULL,
        adults TINYINT DEFAULT 1,
        children TINYINT DEFAULT 0,
        special_requests TEXT,
        amount DECIMAL(10,2) NOT NULL,
        status ENUM('Reserved','Checked-In','Checked-Out','Cancelled') NOT NULL DEFAULT 'Reserved',
        actual_checkin DATETIME,
        actual_checkout DATETIME,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE RESTRICT,
        FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE RESTRICT,
        INDEX idx_status (status),
        INDEX idx_check_in (check_in),
        INDEX idx_check_out (check_out)
      ) ENGINE=InnoDB`,
      `CREATE TABLE IF NOT EXISTS food_orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(20) NOT NULL UNIQUE,
        booking_id VARCHAR(20),
        location VARCHAR(50) DEFAULT 'Restaurant',
        items_json JSON NOT NULL,
        total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
        status ENUM('Pending','Preparing','Delivered','Cancelled') NOT NULL DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE SET NULL,
        INDEX idx_booking (booking_id),
        INDEX idx_status (status)
      ) ENGINE=InnoDB`,
      `CREATE TABLE IF NOT EXISTS invoices (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice_id VARCHAR(20) NOT NULL UNIQUE,
        booking_id VARCHAR(20) NOT NULL,
        room_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
        food_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
        gst_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
        total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
        status ENUM('Pending','Paid','Refunded') NOT NULL DEFAULT 'Pending',
        paid_at DATETIME,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE RESTRICT,
        INDEX idx_status (status)
      ) ENGINE=InnoDB`,
      `CREATE TABLE IF NOT EXISTS staff (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        department ENUM('Front Desk','Housekeeping','Restaurant','Security','Maintenance','Management') NOT NULL DEFAULT 'Front Desk',
        role VARCHAR(100),
        phone VARCHAR(15),
        salary DECIMAL(10,2) DEFAULT 0,
        shift VARCHAR(50),
        status ENUM('Active','Inactive','On Leave') DEFAULT 'Active',
        joined_at DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_dept (department)
      ) ENGINE=InnoDB`,
      `CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(100),
        role ENUM('superadmin','admin','receptionist','manager') DEFAULT 'receptionist',
        is_active BOOLEAN DEFAULT TRUE,
        last_login DATETIME,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB`,
    ];

    for (const statement of schemaStatements) {
      await setupConnection.query(statement);
    }

    await setupConnection.query(
      `INSERT IGNORE INTO rooms
      (room_number, floor, type, price_per_night, capacity, status, amenities)
      VALUES ?`,
      [roomSeedData]
    );

    await setupConnection.query(
      `INSERT IGNORE INTO users
      (username, password_hash, full_name, role)
      VALUES ?`,
      [[['admin', defaultAdminHash, 'Super Admin', 'superadmin']]]
    );

    await setupConnection.query(
      `INSERT IGNORE INTO staff
      (name, department, role, phone, salary, shift, status, joined_at)
      VALUES ?`,
      [staffSeedData]
    );

    console.log(`MySQL ready: database "${DB_NAME}" and tables are available.`);
  } finally {
    await setupConnection.end();
  }

  pool = mysql.createPool({
    ...dbBaseConfig,
    database: DB_NAME,
  });

  const conn = await pool.getConnection();
  conn.release();
  console.log('MySQL connected successfully');
}

// ===== MIDDLEWARE =====
async function dbMiddleware(req, res, next) {
  req.db = pool;
  next();
}
app.use(dbMiddleware);

// ============================================================
// ROOMS API
// ============================================================

app.get('/api/rooms', async (req, res) => {
  try {
    const [rows] = await req.db.query('SELECT * FROM rooms ORDER BY floor, room_number');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/rooms/:id', async (req, res) => {
  try {
    const [rows] = await req.db.query('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Room not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/rooms', async (req, res) => {
  const { room_number, floor, type, price_per_night, capacity, status, amenities } = req.body;
  if (!room_number || !type || !price_per_night) {
    return res.status(400).json({ success: false, message: 'room_number, type, price_per_night are required' });
  }
  try {
    const [result] = await req.db.query(
      'INSERT INTO rooms (room_number, floor, type, price_per_night, capacity, status, amenities) VALUES (?,?,?,?,?,?,?)',
      [room_number, floor || 1, type, price_per_night, capacity || 2, status || 'Available', amenities || '']
    );
    res.json({ success: true, message: 'Room created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/rooms/:id', async (req, res) => {
  const { room_number, floor, type, price_per_night, capacity, status, amenities } = req.body;
  try {
    await req.db.query(
      'UPDATE rooms SET room_number=?, floor=?, type=?, price_per_night=?, capacity=?, status=?, amenities=? WHERE id=?',
      [room_number, floor, type, price_per_night, capacity, status, amenities, req.params.id]
    );
    res.json({ success: true, message: 'Room updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/rooms/:id', async (req, res) => {
  try {
    await req.db.query('DELETE FROM rooms WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Room deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
// GUESTS API
// ============================================================

app.get('/api/guests', async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM guests ORDER BY created_at DESC';
    let params = [];
    if (search) {
      query = 'SELECT * FROM guests WHERE name LIKE ? OR phone LIKE ? ORDER BY created_at DESC';
      params = [`%${search}%`, `%${search}%`];
    }
    const [rows] = await req.db.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/guests', async (req, res) => {
  const { name, phone, email, id_type, id_number, nationality, address } = req.body;
  if (!name || !phone) return res.status(400).json({ success: false, message: 'name and phone are required' });
  try {
    const [result] = await req.db.query(
      'INSERT INTO guests (name, phone, email, id_type, id_number, nationality, address) VALUES (?,?,?,?,?,?,?)',
      [name, phone, email || '', id_type || 'Aadhaar', id_number || '', nationality || 'Indian', address || '']
    );
    res.json({ success: true, message: 'Guest created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/guests/:id', async (req, res) => {
  const { name, phone, email, id_type, id_number, nationality, address } = req.body;
  try {
    await req.db.query(
      'UPDATE guests SET name=?, phone=?, email=?, id_type=?, id_number=?, nationality=?, address=? WHERE id=?',
      [name, phone, email, id_type, id_number, nationality, address, req.params.id]
    );
    res.json({ success: true, message: 'Guest updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/guests/:id', async (req, res) => {
  try {
    await req.db.query('DELETE FROM guests WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Guest deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
// BOOKINGS API
// ============================================================

app.get('/api/bookings', async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = `
      SELECT b.*, r.room_number, r.type as room_type, r.price_per_night,
             g.name as guest_name, g.phone as guest_phone
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN guests g ON b.guest_id = g.id
      WHERE 1=1
    `;
    const params = [];
    if (status) {
      query += ' AND b.status = ?';
      params.push(status);
    }
    if (search) {
      query += ' AND (g.name LIKE ? OR r.room_number LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    query += ' ORDER BY b.created_at DESC';
    const [rows] = await req.db.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/bookings', async (req, res) => {
  const { guest_id, room_id, check_in, check_out, adults, children, special_requests } = req.body;
  if (!guest_id || !room_id || !check_in || !check_out) {
    return res.status(400).json({ success: false, message: 'guest_id, room_id, check_in, check_out are required' });
  }

  const nights = Math.ceil((new Date(check_out) - new Date(check_in)) / 86400000);
  if (nights <= 0) {
    return res.status(400).json({ success: false, message: 'check_out must be after check_in' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[room]] = await conn.query('SELECT * FROM rooms WHERE id = ? FOR UPDATE', [room_id]);
    if (!room) throw new Error('Room not found');
    if (room.status !== 'Available') throw new Error('Room is not available');

    const amount = nights * room.price_per_night;
    const booking_id = 'BK' + Date.now().toString(36).toUpperCase();

    await conn.query(
      'INSERT INTO bookings (booking_id, guest_id, room_id, check_in, check_out, nights, adults, children, special_requests, amount, status) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      [booking_id, guest_id, room_id, check_in, check_out, nights, adults || 1, children || 0, special_requests || '', amount, 'Reserved']
    );
    await conn.query('UPDATE rooms SET status = ? WHERE id = ?', ['Reserved', room_id]);
    await conn.commit();

    res.json({ success: true, message: 'Booking confirmed', booking_id, amount });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/bookings/:id/checkin', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[booking]] = await conn.query('SELECT * FROM bookings WHERE booking_id = ?', [req.params.id]);
    if (!booking) throw new Error('Booking not found');
    if (booking.status !== 'Reserved') throw new Error('Booking is not in Reserved status');

    await conn.query('UPDATE bookings SET status = ?, actual_checkin = NOW() WHERE booking_id = ?', ['Checked-In', req.params.id]);
    await conn.query('UPDATE rooms SET status = ? WHERE id = ?', ['Occupied', booking.room_id]);
    await conn.commit();

    res.json({ success: true, message: 'Check-in successful' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/bookings/:id/checkout', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[booking]] = await conn.query(
      'SELECT b.*, r.price_per_night FROM bookings b JOIN rooms r ON b.room_id = r.id WHERE b.booking_id = ?',
      [req.params.id]
    );
    if (!booking) throw new Error('Booking not found');
    if (booking.status !== 'Checked-In') throw new Error('Guest is not checked in');

    const [[foodRow]] = await conn.query(
      'SELECT COALESCE(SUM(total_amount),0) as food_total FROM food_orders WHERE booking_id = ?',
      [req.params.id]
    );
    const foodTotal = foodRow.food_total;
    const invoiceId = 'INV' + Date.now().toString(36).toUpperCase();
    const gst = Math.round((booking.amount + foodTotal) * 0.18);
    const grandTotal = booking.amount + foodTotal + gst;

    await conn.query('UPDATE bookings SET status = ?, actual_checkout = NOW() WHERE booking_id = ?', ['Checked-Out', req.params.id]);
    await conn.query('UPDATE rooms SET status = ? WHERE id = ?', ['Available', booking.room_id]);
    await conn.query(
      'INSERT INTO invoices (invoice_id, booking_id, room_amount, food_amount, gst_amount, total_amount, status) VALUES (?,?,?,?,?,?,?)',
      [invoiceId, req.params.id, booking.amount, foodTotal, gst, grandTotal, 'Pending']
    );
    await conn.commit();

    res.json({ success: true, message: 'Check-out complete', invoice_id: invoiceId, grand_total: grandTotal });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/bookings/:id/cancel', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[booking]] = await conn.query('SELECT * FROM bookings WHERE booking_id = ?', [req.params.id]);
    if (!booking) throw new Error('Booking not found');

    await conn.query('UPDATE bookings SET status = ? WHERE booking_id = ?', ['Cancelled', req.params.id]);
    await conn.query('UPDATE rooms SET status = ? WHERE id = ?', ['Available', booking.room_id]);
    await conn.commit();

    res.json({ success: true, message: 'Booking cancelled' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

// ============================================================
// INVOICES API
// ============================================================

app.get('/api/invoices', async (req, res) => {
  try {
    const [rows] = await req.db.query(`
      SELECT i.*, b.booking_id, b.check_in, b.check_out, b.nights,
             g.name as guest_name, r.room_number, r.type as room_type
      FROM invoices i
      JOIN bookings b ON i.booking_id = b.booking_id
      JOIN guests g ON b.guest_id = g.id
      JOIN rooms r ON b.room_id = r.id
      ORDER BY i.created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/invoices/:id/pay', async (req, res) => {
  try {
    await req.db.query('UPDATE invoices SET status = ?, paid_at = NOW() WHERE invoice_id = ?', ['Paid', req.params.id]);
    res.json({ success: true, message: 'Invoice marked as paid' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
// STAFF API
// ============================================================

app.get('/api/staff', async (req, res) => {
  try {
    const [rows] = await req.db.query('SELECT * FROM staff ORDER BY name');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/staff', async (req, res) => {
  const { name, department, role, phone, salary, shift } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'name is required' });
  try {
    const [result] = await req.db.query(
      'INSERT INTO staff (name, department, role, phone, salary, shift) VALUES (?,?,?,?,?,?)',
      [name, department || 'Front Desk', role || '', phone || '', salary || 0, shift || 'Morning (6AM-2PM)']
    );
    res.json({ success: true, message: 'Staff created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/staff/:id', async (req, res) => {
  const { name, department, role, phone, salary, shift } = req.body;
  try {
    await req.db.query(
      'UPDATE staff SET name=?, department=?, role=?, phone=?, salary=?, shift=? WHERE id=?',
      [name, department, role, phone, salary, shift, req.params.id]
    );
    res.json({ success: true, message: 'Staff updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/staff/:id', async (req, res) => {
  try {
    await req.db.query('DELETE FROM staff WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Staff deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
// FOOD ORDERS API
// ============================================================

app.get('/api/food-orders', async (req, res) => {
  try {
    const [rows] = await req.db.query('SELECT * FROM food_orders ORDER BY created_at DESC LIMIT 50');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/food-orders', async (req, res) => {
  const { booking_id, location, items } = req.body;
  if (!items || !items.length) return res.status(400).json({ success: false, message: 'items are required' });

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const order_id = 'FO' + Date.now().toString(36).toUpperCase();

  try {
    await req.db.query(
      'INSERT INTO food_orders (order_id, booking_id, location, items_json, total_amount, status) VALUES (?,?,?,?,?,?)',
      [order_id, booking_id || null, location || 'Restaurant', JSON.stringify(items), total, 'Pending']
    );
    res.json({ success: true, message: 'Order placed', order_id, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/food-orders/:id/deliver', async (req, res) => {
  try {
    await req.db.query('UPDATE food_orders SET status = ? WHERE order_id = ?', ['Delivered', req.params.id]);
    res.json({ success: true, message: 'Order delivered' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
// REPORTS API
// ============================================================

app.get('/api/reports/summary', async (req, res) => {
  try {
    const [[rooms]] = await req.db.query('SELECT COUNT(*) as total, SUM(status="Available") as available, SUM(status="Occupied") as occupied, SUM(status="Maintenance") as maintenance FROM rooms');
    const [[revenue]] = await req.db.query('SELECT COALESCE(SUM(total_amount),0) as total_revenue FROM invoices WHERE status="Paid"');
    const [[bookings]] = await req.db.query('SELECT COUNT(*) as total_bookings, SUM(status="Checked-Out") as completed FROM bookings');
    const [[guests]] = await req.db.query('SELECT COUNT(*) as total FROM guests');
    const [[staff]] = await req.db.query('SELECT COUNT(*) as total FROM staff');

    res.json({
      success: true,
      data: {
        rooms,
        revenue: revenue.total_revenue,
        bookings,
        guests: guests.total,
        staff: staff.total,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ===== START SERVER =====
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`GrandVista HMS Server running at http://localhost:${PORT}`);
      console.log(`MySQL user: ${dbBaseConfig.user} | Database: ${DB_NAME}`);
    });
  } catch (err) {
    console.error('Server startup failed:', err.message);
    process.exit(1);
  }
}

startServer();

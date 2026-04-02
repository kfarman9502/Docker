-- ============================================================
-- GrandVista HMS — MySQL Database Schema
-- Run: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS grandvista_hms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE grandvista_hms;

-- ============================================================
-- ROOMS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS rooms (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  room_number     VARCHAR(10) NOT NULL UNIQUE,
  floor           TINYINT NOT NULL DEFAULT 1,
  type            ENUM('Standard','Deluxe','Suite','Presidential') NOT NULL DEFAULT 'Standard',
  price_per_night DECIMAL(10,2) NOT NULL,
  capacity        TINYINT NOT NULL DEFAULT 2,
  status          ENUM('Available','Occupied','Reserved','Maintenance') NOT NULL DEFAULT 'Available',
  amenities       TEXT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_type (type)
) ENGINE=InnoDB;

-- ============================================================
-- GUESTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS guests (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100) NOT NULL,
  phone           VARCHAR(15) NOT NULL,
  email           VARCHAR(100),
  id_type         ENUM('Aadhaar','Passport','PAN','Voter ID','Driving License') DEFAULT 'Aadhaar',
  id_number       VARCHAR(50),
  nationality     VARCHAR(50) DEFAULT 'Indian',
  address         TEXT,
  visit_count     INT DEFAULT 0,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone (phone),
  INDEX idx_name (name)
) ENGINE=InnoDB;

-- ============================================================
-- BOOKINGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS bookings (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  booking_id      VARCHAR(20) NOT NULL UNIQUE,
  guest_id        INT NOT NULL,
  room_id         INT NOT NULL,
  check_in        DATE NOT NULL,
  check_out       DATE NOT NULL,
  nights          TINYINT NOT NULL,
  adults          TINYINT DEFAULT 1,
  children        TINYINT DEFAULT 0,
  special_requests TEXT,
  amount          DECIMAL(10,2) NOT NULL,
  status          ENUM('Reserved','Checked-In','Checked-Out','Cancelled') NOT NULL DEFAULT 'Reserved',
  actual_checkin  DATETIME,
  actual_checkout DATETIME,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE RESTRICT,
  FOREIGN KEY (room_id)  REFERENCES rooms(id)  ON DELETE RESTRICT,
  INDEX idx_status (status),
  INDEX idx_check_in (check_in),
  INDEX idx_check_out (check_out)
) ENGINE=InnoDB;

-- ============================================================
-- FOOD ORDERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS food_orders (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  order_id      VARCHAR(20) NOT NULL UNIQUE,
  booking_id    VARCHAR(20),
  location      VARCHAR(50) DEFAULT 'Restaurant',
  items_json    JSON NOT NULL,
  total_amount  DECIMAL(10,2) NOT NULL DEFAULT 0,
  status        ENUM('Pending','Preparing','Delivered','Cancelled') NOT NULL DEFAULT 'Pending',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE SET NULL,
  INDEX idx_booking (booking_id),
  INDEX idx_status (status)
) ENGINE=InnoDB;

-- ============================================================
-- INVOICES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS invoices (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id    VARCHAR(20) NOT NULL UNIQUE,
  booking_id    VARCHAR(20) NOT NULL,
  room_amount   DECIMAL(10,2) NOT NULL DEFAULT 0,
  food_amount   DECIMAL(10,2) NOT NULL DEFAULT 0,
  gst_amount    DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_amount  DECIMAL(10,2) NOT NULL DEFAULT 0,
  status        ENUM('Pending','Paid','Refunded') NOT NULL DEFAULT 'Pending',
  paid_at       DATETIME,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE RESTRICT,
  INDEX idx_status (status)
) ENGINE=InnoDB;

-- ============================================================
-- STAFF TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS staff (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  department  ENUM('Front Desk','Housekeeping','Restaurant','Security','Maintenance','Management') NOT NULL DEFAULT 'Front Desk',
  role        VARCHAR(100),
  phone       VARCHAR(15),
  salary      DECIMAL(10,2) DEFAULT 0,
  shift       VARCHAR(50),
  status      ENUM('Active','Inactive','On Leave') DEFAULT 'Active',
  joined_at   DATE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_dept (department)
) ENGINE=InnoDB;

-- ============================================================
-- USERS (Admin Authentication) TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(100),
  role          ENUM('superadmin','admin','receptionist','manager') DEFAULT 'receptionist',
  is_active     BOOLEAN DEFAULT TRUE,
  last_login    DATETIME,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Seed Rooms (50 rooms across 5 floors)
INSERT IGNORE INTO rooms (room_number, floor, type, price_per_night, capacity, status, amenities) VALUES
('101','1','Standard',2500,2,'Available','WiFi, AC, TV'),
('102','1','Standard',2500,2,'Available','WiFi, AC, TV'),
('103','1','Standard',2500,2,'Available','WiFi, AC, TV'),
('104','1','Standard',2500,2,'Available','WiFi, AC, TV'),
('105','1','Deluxe',4500,2,'Available','WiFi, AC, TV, Mini Bar, Balcony'),
('106','1','Deluxe',4500,2,'Available','WiFi, AC, TV, Mini Bar, Balcony'),
('107','1','Deluxe',4500,3,'Available','WiFi, AC, TV, Mini Bar, Balcony'),
('108','1','Suite',8000,4,'Available','WiFi, AC, TV, Mini Bar, Jacuzzi, Balcony'),
('109','1','Suite',8000,4,'Available','WiFi, AC, TV, Mini Bar, Jacuzzi, Balcony'),
('110','1','Presidential',18000,6,'Available','WiFi, AC, TV, Mini Bar, Jacuzzi, Private Pool, Butler'),
('201','2','Standard',2500,2,'Available','WiFi, AC, TV'),
('202','2','Standard',2500,2,'Available','WiFi, AC, TV'),
('203','2','Standard',2500,2,'Available','WiFi, AC, TV'),
('204','2','Standard',2500,2,'Available','WiFi, AC, TV'),
('205','2','Deluxe',4500,2,'Available','WiFi, AC, TV, Mini Bar, Balcony'),
('206','2','Deluxe',4500,2,'Available','WiFi, AC, TV, Mini Bar, Balcony'),
('207','2','Deluxe',4500,3,'Available','WiFi, AC, TV, Mini Bar, Balcony'),
('208','2','Suite',8000,4,'Available','WiFi, AC, TV, Mini Bar, Jacuzzi, Balcony'),
('209','2','Suite',8000,4,'Available','WiFi, AC, TV, Mini Bar, Jacuzzi, Balcony'),
('210','2','Presidential',18000,6,'Available','WiFi, AC, TV, Mini Bar, Jacuzzi, Private Pool, Butler'),
('301','3','Standard',2800,2,'Available','WiFi, AC, TV, City View'),
('302','3','Standard',2800,2,'Available','WiFi, AC, TV, City View'),
('303','3','Deluxe',4800,2,'Available','WiFi, AC, TV, Mini Bar, City View'),
('304','3','Deluxe',4800,2,'Available','WiFi, AC, TV, Mini Bar, City View'),
('305','3','Suite',8500,4,'Available','WiFi, AC, TV, Mini Bar, Jacuzzi, City View'),
('401','4','Deluxe',5000,2,'Available','WiFi, AC, TV, Mini Bar, Pool View'),
('402','4','Deluxe',5000,2,'Available','WiFi, AC, TV, Mini Bar, Pool View'),
('403','4','Suite',9000,4,'Available','WiFi, AC, TV, Mini Bar, Jacuzzi, Pool View'),
('404','4','Suite',9000,4,'Available','WiFi, AC, TV, Mini Bar, Jacuzzi, Pool View'),
('405','4','Presidential',20000,6,'Available','WiFi, AC, TV, Mini Bar, Jacuzzi, Private Terrace, Butler'),
('501','5','Suite',10000,4,'Available','WiFi, AC, TV, Panoramic View, Jacuzzi'),
('502','5','Presidential',22000,6,'Available','WiFi, AC, TV, Panoramic View, Private Pool, Butler');

-- Seed Admin User (password: admin123)
INSERT IGNORE INTO users (username, password_hash, full_name, role) VALUES
('admin', '$2b$10$9XjDlv0pJXvqb6jJ0VRqmuJpFRQWKPDsT2PBi5uVr2xE6P0HakpFe', 'Super Admin', 'superadmin');

-- Seed Staff
INSERT IGNORE INTO staff (name, department, role, phone, salary, shift, status, joined_at) VALUES
('Rajesh Kumar',  'Front Desk',   'Manager',      '9876543210', 45000, 'Morning (6AM-2PM)',      'Active', '2022-01-15'),
('Priya Sharma',  'Housekeeping', 'Supervisor',   '9876543211', 28000, 'Morning (6AM-2PM)',      'Active', '2022-03-01'),
('Amit Singh',    'Restaurant',   'Head Chef',    '9876543212', 55000, 'Afternoon (2PM-10PM)',   'Active', '2021-08-10'),
('Sunita Devi',   'Security',     'Guard',        '9876543213', 22000, 'Night (10PM-6AM)',       'Active', '2023-01-05'),
('Vikram Patel',  'Management',   'General Mgr',  '9876543214', 80000, 'Morning (6AM-2PM)',      'Active', '2020-05-20'),
('Neha Gupta',    'Front Desk',   'Receptionist', '9876543215', 25000, 'Afternoon (2PM-10PM)',   'Active', '2023-06-01');

-- ============================================================
-- USEFUL VIEWS
-- ============================================================

CREATE OR REPLACE VIEW v_available_rooms AS
  SELECT * FROM rooms WHERE status = 'Available' ORDER BY type, room_number;

CREATE OR REPLACE VIEW v_active_bookings AS
  SELECT b.booking_id, g.name as guest_name, g.phone, r.room_number, r.type as room_type,
         b.check_in, b.check_out, b.nights, b.amount, b.status
  FROM bookings b
  JOIN guests g ON b.guest_id = g.id
  JOIN rooms r ON b.room_id = r.id
  WHERE b.status IN ('Reserved','Checked-In')
  ORDER BY b.check_in;

CREATE OR REPLACE VIEW v_revenue_summary AS
  SELECT
    COUNT(*) as total_invoices,
    SUM(CASE WHEN status='Paid' THEN total_amount ELSE 0 END) as total_revenue,
    SUM(CASE WHEN status='Pending' THEN total_amount ELSE 0 END) as pending_amount,
    AVG(total_amount) as avg_invoice
  FROM invoices;

-- ============================================================
-- STORED PROCEDURE: Monthly Revenue Report
-- ============================================================
DELIMITER $$
CREATE PROCEDURE IF NOT EXISTS sp_monthly_revenue(IN p_year INT, IN p_month INT)
BEGIN
  SELECT
    DATE_FORMAT(i.created_at, '%Y-%m') as month,
    COUNT(i.id) as invoices,
    SUM(i.total_amount) as total_revenue,
    SUM(i.room_amount) as room_revenue,
    SUM(i.food_amount) as food_revenue,
    SUM(i.gst_amount) as gst_collected
  FROM invoices i
  WHERE YEAR(i.created_at) = p_year AND MONTH(i.created_at) = p_month
  GROUP BY month;
END$$
DELIMITER ;

-- ============================================================
-- ROSTER MANAGEMENT SYSTEM - MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS roster_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE roster_db;

-- ============================================================
-- ROLES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name ENUM('admin', 'team_lead', 'employee') NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO roles (name) VALUES ('admin'), ('team_lead'), ('employee')
ON DUPLICATE KEY UPDATE name = name;

-- ============================================================
-- USERS TABLE (login accounts)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  is_edit_authorized BOOLEAN DEFAULT FALSE COMMENT 'Only Bhuvana, Ganesh, Sijin = true',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT
);

-- ============================================================
-- EMPLOYEES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  contact_number VARCHAR(20),
  email VARCHAR(150),
  team VARCHAR(100),
  role VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- ROSTERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS rosters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  year INT NOT NULL,
  month INT NOT NULL COMMENT '1=Jan ... 12=Dec',
  day INT NOT NULL COMMENT '1-31',
  shift ENUM('1','2','3','G','W','C','L','H','') DEFAULT '',
  created_by INT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_roster (employee_id, year, month, day),
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================
-- CONTACTS TABLE (Permanent - not monthly)
-- ============================================================
CREATE TABLE IF NOT EXISTS contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  contact_person_name VARCHAR(150) NOT NULL,
  contact_number VARCHAR(20) NOT NULL,
  team VARCHAR(100),
  designation VARCHAR(150),
  email VARCHAR(150),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- AUDIT LOG TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  action VARCHAR(50) NOT NULL,
  table_name VARCHAR(50),
  record_id INT,
  old_value TEXT,
  new_value TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================
-- SAMPLE DATA
-- ============================================================

-- Default admin user: password = Admin@123
INSERT INTO users (username, password_hash, role_id, is_edit_authorized) VALUES
('bhuvana',  '$2b$10$YourHashedPasswordHere1', 1, TRUE),
('ganesh',   '$2b$10$YourHashedPasswordHere2', 2, TRUE),
('sijin',    '$2b$10$YourHashedPasswordHere3', 2, TRUE),
('jagdish',  '$2b$10$YourHashedPasswordHere4', 2, FALSE),
('karthik',  '$2b$10$YourHashedPasswordHere5', 3, FALSE)
ON DUPLICATE KEY UPDATE username = username;

-- Sample employees (from Excel)
INSERT INTO employees (employee_id, name, team, role) VALUES
('1035401', 'Vijay Parthasarathy', 'Batch Lead', 'Batch Lead'),
('1025483', 'Pallapati Laxmi Narayana', 'Batch Lead', 'Batch Lead'),
('1024488', 'Sasana Siva Teja', 'Batch Lead', 'Batch Lead'),
('1034299', 'Narendra Reddy Dareddy', 'Batch Lead', 'Batch Lead'),
('1020583', 'Moulali Shaik', 'Batch Lead', 'Batch Lead'),
('1037861', 'Sherbin Angel', 'Batch Team', 'Batch Team'),
('1040822', 'Yoganand', 'Batch Team', 'Batch Team'),
('1041460', 'Karthick K', 'Batch Team', 'Batch Team'),
('1037879', 'Mohammad Wasi', 'Batch Team', 'Batch Team'),
('1042604', 'Boobalakrishnan B', 'Batch Team New', 'Batch Team New'),
('1042601', 'Ganesh A', 'Batch Team New', 'Batch Team New'),
('1037699', 'Srimuthukumaran V', 'Adhoc', 'Adhoc'),
('1037704', 'Karan', 'Adhoc', 'Adhoc'),
('1044090', 'Bhuvaneshwari', 'InciGuard Team', 'InciGuard Team'),
('1026318', 'Baishali Singh', 'Team Lead', 'Team Lead'),
('1013829', 'Jagdish Samantaray', 'Team Lead', 'Team Lead'),
('1018526', 'Deeksha Shetty', 'Team Lead', 'Team Lead'),
('1042805', 'Karthik Anbumani', 'Team Lead', 'Team Lead'),
('1026322', 'Ganesh Gupta', 'Team Lead', 'Team Lead')
ON DUPLICATE KEY UPDATE name = name;

-- Sample contacts
INSERT INTO contacts (contact_person_name, contact_number, team, designation) VALUES
('Bhuvana S', '+91-9876543210', 'InciGuard Team', 'Admin / Team Manager'),
('Ganesh Kumar', '+91-9876543211', 'Batch Lead', 'Team Lead'),
('Sijin Thomas', '+91-9876543212', 'Batch Team', 'Team Lead'),
('Jagdish Samantaray', '+91-9123456789', 'Team Lead', 'Senior Team Lead'),
('Karthik Anbumani', '+91-9234567890', 'Team Lead', 'Team Lead')
ON DUPLICATE KEY UPDATE contact_person_name = contact_person_name;

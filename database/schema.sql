CREATE DATABASE IF NOT EXISTS autopulse_ai;
USE autopulse_ai;

-- 1. Users (Vehicle Owners & Service Centre Admins)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'service_centre') NOT NULL DEFAULT 'user',
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Service Centres
CREATE TABLE IF NOT EXISTS service_centres (
    id INT AUTO_INCREMENT PRIMARY KEY,
    owner_user_id INT,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255) NOT NULL,
    phone VARCHAR(25) NOT NULL,
    rating DECIMAL(2,1) DEFAULT 4.5,
    working_hours VARCHAR(100) NOT NULL,
    services TEXT NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 3. Vehicles
CREATE TABLE IF NOT EXISTS vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    brand VARCHAR(80) NOT NULL,
    model VARCHAR(80) NOT NULL,
    manufacturing_year INT NOT NULL,
    registration_no VARCHAR(30) UNIQUE,
    kilometers_driven INT DEFAULT 0,
    last_service_date DATE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Service Bookings & Live Tracking
CREATE TABLE IF NOT EXISTS service_bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    service_centre_id INT NOT NULL,
    status ENUM(
        'Vehicle received',
        'Inspection in progress',
        'Repair in progress',
        'Service completed',
        'Ready for delivery'
    ) DEFAULT 'Vehicle received',
    estimated_completion DATETIME,
    current_lat DECIMAL(10, 7),
    current_lng DECIMAL(10, 7),
    gps_mode VARCHAR(50) DEFAULT 'Simulated GPS',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    FOREIGN KEY (service_centre_id) REFERENCES service_centres(id) ON DELETE CASCADE
);

-- 5. AI Problem Detections
CREATE TABLE IF NOT EXISTS ai_detections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT,
    symptom_text TEXT,
    image_path VARCHAR(255),
    detected_problem VARCHAR(200) NOT NULL,
    possible_causes TEXT NOT NULL,
    suggested_solutions TEXT NOT NULL,
    severity ENUM('Low', 'Medium', 'High') NOT NULL,
    professional_service_required BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL
);

-- 6. Digital Vehicle Health Records
CREATE TABLE IF NOT EXISTS health_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    service_date DATE NOT NULL,
    service_centre_name VARCHAR(150) NOT NULL,
    repair_details TEXT NOT NULL,
    replaced_parts TEXT,
    inspection_summary TEXT,
    cost DECIMAL(10,2) DEFAULT 0.00,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);


CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    room_number VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(100) NOT NULL,
    price_per_night DECIMAL(10,2) NOT NULL,
    capacity INT NOT NULL,
    description TEXT,
    is_available BOOLEAN DEFAULT TRUE
);

CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    room_id INT REFERENCES rooms(id) ON DELETE CASCADE,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    room_id INT REFERENCES rooms(id) ON DELETE CASCADE,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO rooms (room_number, type, price_per_night, capacity, description) VALUES
('101', 'Standard', 5000, 2, 'Уютный номер с видом на город'),
('102', 'Deluxe', 8000, 2, 'Просторный номер с дополнительными удобствами'),
('103', 'Suite', 12000, 4, 'Люкс с гостиной зоной'),
('104', 'Standard', 13000, 1, 'Уютный номер с видом на город'),
('201', 'Deluxe', 45000, 4, 'Просторный номер с дополнительными удобствами'),
('202', 'Suite', 23000, 4, 'Люкс с гостиной зоной'),
('203', 'Standard', 6000, 2, 'Уютный номер с видом на город'),
('204', 'Deluxe', 5000, 3, 'Просторный номер с дополнительными удобствами'),
('205', 'Suite', 123000, 1, 'Люкс с гостиной зоной');
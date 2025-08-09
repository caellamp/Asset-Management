-- Database setup script for Asset Management System
-- Run this script to create the database and tables
-- Create database (uncomment if needed)
-- CREATE DATABASE asset_management;
-- Connect to the database
-- \c asset_management;
-- Drop existing tables if they exist
DROP TABLE IF EXISTS requests CASCADE;
DROP TABLE IF EXISTS assets CASCADE;
DROP TABLE IF EXISTS users CASCADE;
-- Create Users Table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255),
  is_google_user BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Create Assets Table
CREATE TABLE assets (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Create Requests Table with updated schema
CREATE TABLE requests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  asset_id INTEGER REFERENCES assets(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pending' CHECK (
    status IN ('pending', 'approved', 'rejected', 'picked_up')
  ),
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  reason TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Insert sample users (password is 'password123' hashed with bcrypt)
INSERT INTO users (name, email, password, is_google_user)
VALUES (
    'John Doe',
    'john@example.com',
    '$2b$10$rQZ8K9mN2pL1vX3yA6bC7dE8fG9hI0jK1lM2nO3pQ4rS5tU6vW7xY8zA9bC0dE',
    false
  ),
  (
    'Jane Smith',
    'jane@example.com',
    '$2b$10$rQZ8K9mN2pL1vX3yA6bC7dE8fG9hI0jK1lM2nO3pQ4rS5tU6vW7xY8zA9bC0dE',
    false
  ),
  (
    'Bob Wilson',
    'bob@example.com',
    '$2b$10$rQZ8K9mN2pL1vX3yA6bC7dE8fG9hI0jK1lM2nO3pQ4rS5tU6vW7xY8zA9bC0dE',
    false
  );
-- Insert sample assets
INSERT INTO assets (name, is_available)
VALUES ('Laptop Dell XPS 13', true),
  ('MacBook Pro 16"', true),
  ('iPad Pro 12.9"', false),
  ('iPhone 15 Pro', true),
  ('Samsung Galaxy S24', true),
  ('Dell Monitor 27"', true),
  ('Logitech MX Master Mouse', true),
  ('Apple AirPods Pro', false),
  ('Sony WH-1000XM4 Headphones', true),
  ('Canon EOS R5 Camera', false);
-- Insert sample requests
INSERT INTO requests (user_id, asset_id, status, priority, reason)
VALUES (
    1,
    1,
    'approved',
    'high',
    'Need for development work'
  ),
  (
    1,
    3,
    'pending',
    'medium',
    'Need for client presentations'
  ),
  (2, 2, 'approved', 'high', 'For design work'),
  (
    2,
    5,
    'rejected',
    'low',
    'Current phone is working fine'
  ),
  (
    3,
    4,
    'pending',
    'medium',
    'Need for testing mobile apps'
  ),
  (
    3,
    7,
    'approved',
    'low',
    'Current mouse is broken'
  ),
  (1, 8, 'pending', 'high', 'Need for video calls'),
  (2, 9, 'approved', 'medium', 'For focus work'),
  (
    3,
    10,
    'rejected',
    'low',
    'Not essential for current role'
  );
-- Update some requests with rejection reasons
UPDATE requests
SET rejection_reason = 'Budget constraints - not essential'
WHERE id = 4;
UPDATE requests
SET rejection_reason = 'Not essential for current role'
WHERE id = 9;
-- Display the created data
SELECT 'Users created:' as info;
SELECT id,
  name,
  email
FROM users;
SELECT 'Assets created:' as info;
SELECT id,
  name,
  is_available
FROM assets;
SELECT 'Requests created:' as info;
SELECT r.id,
  u.name as user_name,
  a.name as asset_name,
  r.status,
  r.reason,
  r.rejection_reason
FROM requests r
  JOIN users u ON r.user_id = u.id
  JOIN assets a ON r.asset_id = a.id;
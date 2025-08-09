-- Sample data for testing the Asset Management System
-- Insert sample users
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
-- schema.sql
-- Create DB and use it (the init script will skip these lines)
CREATE DATABASE IF NOT EXISTS cinema_app
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE cinema_app;

-- Clean (dev only)
DROP TABLE IF EXISTS reservations;
DROP TABLE IF EXISTS movies;
DROP TABLE IF EXISTS cinemas;
DROP TABLE IF EXISTS users;

-- Users
CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Cinemas
CREATE TABLE IF NOT EXISTS cinemas (
  cinema_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(100) NOT NULL,
  description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Movies
CREATE TABLE IF NOT EXISTS movies (
  movie_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  cinema_id INT NOT NULL,
  duration INT,
  rating DECIMAL(2,1),
  CONSTRAINT fk_movies_cinema
    FOREIGN KEY (cinema_id) REFERENCES cinemas(cinema_id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Reservations
CREATE TABLE IF NOT EXISTS reservations (
  reservation_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  movie_id INT NOT NULL,
  cinema_id INT NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  seat_numbers VARCHAR(50) NOT NULL,
  CONSTRAINT fk_res_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_res_movie
    FOREIGN KEY (movie_id) REFERENCES movies(movie_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_res_cinema
    FOREIGN KEY (cinema_id) REFERENCES cinemas(cinema_id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sample data
INSERT INTO cinemas (name, location, description) VALUES
('Cinema One', 'Athens', 'Biggest cinema in Athens'),
('Movie Planet', 'Thessaloniki', 'Premium sound system');

INSERT INTO movies (title, cinema_id, duration, rating) VALUES
('Inception', 1, 148, 8.8),
('Interstellar', 1, 169, 8.6),
('Blade Runner 2049', 2, 164, 8.0);

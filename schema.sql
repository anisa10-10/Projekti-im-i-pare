
CREATE DATABASE IF NOT EXISTS airwatch_kosova;
USE airwatch_kosova;

CREATE TABLE app_user (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    CHECK (role IN ('user', 'admin'))
);

CREATE TABLE station (
    station_id INT AUTO_INCREMENT PRIMARY KEY,
    city VARCHAR(100) NOT NULL UNIQUE,
    latitude DECIMAL(9,6) NOT NULL,
    longitude DECIMAL(9,6) NOT NULL
);

CREATE TABLE air_quality (
    measurement_id INT AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    aqi INT NOT NULL,
    pm25 DECIMAL(8,2) NOT NULL,
    pm10 DECIMAL(8,2) NOT NULL,
    measured_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (aqi BETWEEN 0 AND 500),
    CHECK (pm25 >= 0),
    CHECK (pm10 >= 0),
    FOREIGN KEY (station_id)
        REFERENCES station(station_id)
);

CREATE TABLE alert (
    alert_id INT AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    message VARCHAR(255) NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'medium',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (severity IN ('low', 'medium', 'high')),
    FOREIGN KEY (station_id)
        REFERENCES station(station_id)
);

CREATE TABLE saved_station (
    user_id INT NOT NULL,
    station_id INT NOT NULL,
    PRIMARY KEY (user_id, station_id),
    FOREIGN KEY (user_id)
        REFERENCES app_user(user_id),
    FOREIGN KEY (station_id)
        REFERENCES station(station_id)
);

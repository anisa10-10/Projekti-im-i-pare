
USE airwatch_kosova;

INSERT INTO app_user (name, email, role) VALUES
('Arta', 'arta@example.com', 'admin'),
('Lira', 'lira@example.com', 'user'),
('Dion', 'dion@example.com', 'user'),
('Era', 'era@example.com', 'user'),
('Noar', 'noar@example.com', 'user');

INSERT INTO station (city, latitude, longitude) VALUES
('Prishtine', 42.662900, 21.165500),
('Prizren', 42.213900, 20.739700),
('Peje', 42.659100, 20.288300),
('Gjakove', 42.380300, 20.430800),
('Gjilan', 42.463500, 21.469400);

INSERT INTO air_quality
(station_id, aqi, pm25, pm10) VALUES
(1, 85, 22.50, 35.20),
(2, 65, 18.20, 29.40),
(3, 42, 10.50, 17.30),
(4, 110, 35.60, 52.10),
(5, 72, 20.10, 31.50);

INSERT INTO alert (station_id, message, severity) VALUES
(1, 'Kontrollo cilesine e ajrit', 'medium'),
(2, 'Cilesia e ajrit eshte normale', 'low'),
(3, 'Niveli i ndotjes eshte i ulet', 'low'),
(4, 'Niveli i AQI eshte i larte', 'high'),
(5, 'Monitorim i vazhdueshem', 'medium');

INSERT INTO saved_station (user_id, station_id) VALUES
(1, 1),
(1, 2),
(2, 1),
(3, 3),
(4, 5);

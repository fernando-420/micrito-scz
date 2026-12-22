-- Se ejecuta UNA vez como root: crea las bases y el usuario de la aplicación (datos de desarrollo local).
CREATE DATABASE IF NOT EXISTS micrito_scz      CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS micrito_scz_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'micrito'@'localhost' IDENTIFIED BY 'micrito123';
GRANT ALL PRIVILEGES ON `micrito\_scz%`.* TO 'micrito'@'localhost';
ALTER USER 'root'@'localhost' IDENTIFIED BY 'root123';
FLUSH PRIVILEGES;

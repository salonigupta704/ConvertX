CREATE DATABASE IF NOT EXISTS convertx_db CHARACTER SET utf8mb4;
USE convertx_db;

CREATE TABLE IF NOT EXISTS conversion_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  conversion_type VARCHAR(50)  NOT NULL,
  from_unit       VARCHAR(100) NOT NULL,
  to_unit         VARCHAR(100) NOT NULL,
  input_value     DOUBLE NOT NULL,
  result_value    DOUBLE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  conversion_type VARCHAR(50)  NOT NULL,
  from_unit       VARCHAR(100) NOT NULL,
  to_unit         VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_fav (conversion_type, from_unit, to_unit)
);

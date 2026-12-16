CREATE DATABASE IF NOT EXISTS hirehub_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hirehub_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('employer', 'job_seeker', 'admin') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employer_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  company VARCHAR(150) NOT NULL,
  location VARCHAR(150),
  job_type VARCHAR(50),
  salary VARCHAR(100),
  description TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_jobs_employer FOREIGN KEY (employer_id)
    REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_jobs_employer (employer_id),
  INDEX idx_jobs_created (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  applicant_id INT NOT NULL,
  resume_path VARCHAR(255) NOT NULL,
  status ENUM('pending', 'reviewed', 'shortlisted', 'rejected')
    NOT NULL DEFAULT 'pending',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_application (job_id, applicant_id),
  CONSTRAINT fk_applications_job FOREIGN KEY (job_id)
    REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_applications_applicant FOREIGN KEY (applicant_id)
    REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_applications_job (job_id),
  INDEX idx_applications_status (status)
) ENGINE=InnoDB;

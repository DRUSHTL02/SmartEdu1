-- ==============================================================
-- SmartEdu Platform - Database Schema
-- MySQL 8.x Compatible
-- ==============================================================

-- 1. Create database if it does not already exist
CREATE DATABASE IF NOT EXISTS smartedu_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE smartedu_db;

-- 2. USERS TABLE
-- Stores credentials and roles for Students, Parents, and Tutors
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('Student', 'Parent', 'Tutor') NOT NULL DEFAULT 'Student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. ENROLLMENTS TABLE
-- Tracks a student's course enrollment (Class, Board, Type, and Fee)
CREATE TABLE IF NOT EXISTS enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    class_number INT NOT NULL,
    board ENUM('CBSE', 'ICSE', 'State Board') NOT NULL,
    class_type ENUM('Group', 'Individual') NOT NULL,
    total_fee DECIMAL(10, 2) NOT NULL,
    status ENUM('active', 'completed', 'cancelled') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_enrollments_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. ENROLLMENT_SUBJECTS TABLE
-- Normalizes the list of subjects selected for each enrollment
CREATE TABLE IF NOT EXISTS enrollment_subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    enrollment_id INT NOT NULL,
    subject_name VARCHAR(100) NOT NULL,
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE,
    INDEX idx_enrollment_subjects_enrollment (enrollment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. TESTS TABLE
-- Defines assessments (Weekly 30m, Monthly 50m, Unit 70m, Board Mock 100m)
CREATE TABLE IF NOT EXISTS tests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    class_number INT NOT NULL,
    subject VARCHAR(100) NOT NULL,
    test_type ENUM('weekly', 'monthly', 'unit', 'mock') NOT NULL,
    title VARCHAR(200) NOT NULL,
    duration_minutes INT NOT NULL,
    total_marks INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tests_class_subject (class_number, subject, test_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. QUESTIONS TABLE
-- Stores questions belonging to a test
CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    test_id INT NOT NULL,
    question_text TEXT NOT NULL,
    marks INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
    INDEX idx_questions_test (test_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. QUESTION_OPTIONS TABLE
-- Multiple choice options for each question
-- NOTE: `is_correct` is authoritative and must NEVER be exposed in student APIs
CREATE TABLE IF NOT EXISTS question_options (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    INDEX idx_options_question (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. TEST_ATTEMPTS TABLE
-- Tracks when a student starts and submits a test, and their final score
CREATE TABLE IF NOT EXISTS test_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    test_id INT NOT NULL,
    user_id INT NOT NULL,
    score DECIMAL(5, 2) DEFAULT 0,
    total_marks INT NOT NULL,
    status ENUM('in_progress', 'completed') NOT NULL DEFAULT 'in_progress',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_attempts_user_test (user_id, test_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. ATTEMPT_ANSWERS TABLE
-- Records the student's selected answer for each question and server-graded correctness
CREATE TABLE IF NOT EXISTS attempt_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    attempt_id INT NOT NULL,
    question_id INT NOT NULL,
    selected_option_id INT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (attempt_id) REFERENCES test_attempts(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    FOREIGN KEY (selected_option_id) REFERENCES question_options(id) ON DELETE SET NULL,
    INDEX idx_answers_attempt (attempt_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

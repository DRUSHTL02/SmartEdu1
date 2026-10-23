-- ==============================================================
-- SmartEdu Platform - Initial Seed Data
-- Safe initial sample tests, questions, and options
-- ==============================================================

USE smartedu_db;

-- 1. Insert Initial Tests (matches SmartEdu categories & questionBank.js)
-- Weekly (60 min, 30 marks), Monthly (90 min, 50 marks), Unit (120 min, 70 marks), Mock (180 min, 100 marks)

INSERT INTO tests (id, class_number, subject, test_type, title, duration_minutes, total_marks) VALUES
(1, 10, 'Mathematics', 'weekly', 'Class 10 - Mathematics Weekly Test', 60, 30),
(2, 10, 'Mathematics', 'monthly', 'Class 10 - Mathematics Monthly Test', 90, 50),
(3, 10, 'Mathematics', 'unit', 'Class 10 - Mathematics Unit Assessment', 120, 70),
(4, 10, 'Mathematics', 'mock', 'Class 10 - Mathematics Board Pattern Mock Exam', 180, 100)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- 2. Insert Sample Questions for Weekly Test (Test ID: 1)
INSERT INTO questions (id, test_id, question_text, marks) VALUES
(1, 1, 'What is the sum of 2 + 2?', 1),
(2, 1, 'What is the value of 5 * 6?', 1)
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

-- Options for Question 1 (2 + 2) -> Option '4' is correct
INSERT INTO question_options (question_id, option_text, is_correct) VALUES
(1, '3', FALSE),
(1, '4', TRUE),
(1, '5', FALSE),
(1, '6', FALSE);

-- Options for Question 2 (5 * 6) -> Option '30' is correct
INSERT INTO question_options (question_id, option_text, is_correct) VALUES
(2, '25', FALSE),
(2, '30', TRUE),
(2, '35', FALSE),
(2, '40', FALSE);

-- 3. Insert Sample Questions for Monthly Test (Test ID: 2)
INSERT INTO questions (id, test_id, question_text, marks) VALUES
(3, 2, 'Solve for x: x² - 4 = 0', 2)
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

-- Options for Question 3 -> Option '±2' is correct
INSERT INTO question_options (question_id, option_text, is_correct) VALUES
(3, '2', FALSE),
(3, '-2', FALSE),
(3, '±2', TRUE),
(3, '0', FALSE);

-- 4. Insert Sample Questions for Mock Exam (Test ID: 4)
INSERT INTO questions (id, test_id, question_text, marks) VALUES
(4, 4, 'According to the quadratic formula, the discriminant is given by:', 2)
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

-- Options for Question 4 -> Option 'b² - 4ac' is correct
INSERT INTO question_options (question_id, option_text, is_correct) VALUES
(4, 'b² - 4ac', TRUE),
(4, 'b² + 4ac', FALSE),
(4, '4ac - b²', FALSE),
(4, '2a / b', FALSE);

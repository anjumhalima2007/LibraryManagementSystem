-- Optional Sample Data for Library Management System (MySQL 8.0)
USE library_db;

INSERT INTO books (isbn, title, author, category, publisher, publication_year, total_copies, available_copies, shelf_location)
VALUES
  ('978-0132350884', 'Clean Code', 'Robert C. Martin', 'Computer Science', 'Prentice Hall', 2008, 5, 3, 'CS-A1'),
  ('978-0134685991', 'Effective Java', 'Joshua Bloch', 'Computer Science', 'Addison-Wesley', 2018, 4, 3, 'CS-A2'),
  ('978-0201633610', 'Design Patterns', 'Erich Gamma et al.', 'Software Engineering', 'Addison-Wesley', 1994, 3, 2, 'CS-B1'),
  ('978-0262046305', 'Introduction to Algorithms', 'Thomas H. Cormen', 'Algorithms', 'MIT Press', 2022, 2, 0, 'CS-C1'),
  ('978-0596007126', 'Head First Design Patterns', 'Eric Freeman', 'Software Engineering', 'O''Reilly Media', 2004, 4, 4, 'CS-B2'),
  ('978-0135957059', 'The Pragmatic Programmer', 'David Thomas & Andrew Hunt', 'Software Engineering', 'Addison-Wesley', 2019, 3, 2, 'CS-A3'),
  ('978-1491950357', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 'Distributed Systems', 'O''Reilly Media', 2017, 3, 2, 'CS-D1'),
  ('978-0062316097', 'Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', 'History', 'Harper', 2015, 4, 4, 'HIS-A1'),
  ('978-0140449136', 'The Odyssey', 'Homer', 'Classics', 'Penguin Classics', 1996, 3, 3, 'LIT-A4'),
  ('978-0735619678', 'Code Complete', 'Steve McConnell', 'Software Engineering', 'Microsoft Press', 2004, 2, 2, 'CS-B4')
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO students (student_code, full_name, email, phone, department, academic_year)
VALUES
  ('23110010001', 'Aarav Sharma', 'aarav.sharma@snuchennai.edu.in', '+91-9876543210', 'Computer Science', '3rd Year'),
  ('23110010002', 'Meera Nair', 'meera.nair@snuchennai.edu.in', '+91-9876543211', 'Information Technology', '2nd Year'),
  ('23110010003', 'Rohan Verma', 'rohan.verma@snuchennai.edu.in', '+91-9876543212', 'Data Science', '4th Year'),
  ('23110010004', 'Ananya Iyer', 'ananya.iyer@snuchennai.edu.in', '+91-9876543213', 'Electronics', '1st Year'),
  ('23110010005', 'Kabir Patel', 'kabir.patel@snuchennai.edu.in', '+91-9876543214', 'Computer Science', '2nd Year'),
  ('23110010006', 'Priya Menon', 'priya.menon@snuchennai.edu.in', '+91-9876543215', 'History', '3rd Year')
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

-- Sample issued records (including overdue, active, and returned)
INSERT INTO book_issues (book_id, student_id, issue_date, due_date, return_date, status, fine_amount, notes)
SELECT b.id, s.id, DATE_SUB(CURDATE(), INTERVAL 22 DAY), DATE_SUB(CURDATE(), INTERVAL 8 DAY), NULL, 'ISSUED', 0.00, 'Overdue reference book'
FROM books b, students s WHERE b.isbn = '978-0262046305' AND s.student_code = '23110010001'
UNION ALL
SELECT b.id, s.id, DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_SUB(CURDATE(), INTERVAL 4 DAY), NULL, 'ISSUED', 0.00, 'Course assignment'
FROM books b, students s WHERE b.isbn = '978-0262046305' AND s.student_code = '23110010003'
UNION ALL
SELECT b.id, s.id, DATE_SUB(CURDATE(), INTERVAL 6 DAY), DATE_ADD(CURDATE(), INTERVAL 8 DAY), NULL, 'ISSUED', 0.00, 'Midterm prep'
FROM books b, students s WHERE b.isbn = '978-0132350884' AND s.student_code = '23110010002'
UNION ALL
SELECT b.id, s.id, DATE_SUB(CURDATE(), INTERVAL 4 DAY), DATE_ADD(CURDATE(), INTERVAL 10 DAY), NULL, 'ISSUED', 0.00, NULL
FROM books b, students s WHERE b.isbn = '978-0132350884' AND s.student_code = '23110010005'
UNION ALL
SELECT b.id, s.id, DATE_SUB(CURDATE(), INTERVAL 3 DAY), DATE_ADD(CURDATE(), INTERVAL 11 DAY), NULL, 'ISSUED', 0.00, NULL
FROM books b, students s WHERE b.isbn = '978-0134685991' AND s.student_code = '23110010001'
UNION ALL
SELECT b.id, s.id, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 4 DAY), NULL, 'ISSUED', 0.00, NULL
FROM books b, students s WHERE b.isbn = '978-0201633610' AND s.student_code = '23110010004'
UNION ALL
SELECT b.id, s.id, DATE_SUB(CURDATE(), INTERVAL 2 DAY), DATE_ADD(CURDATE(), INTERVAL 12 DAY), NULL, 'ISSUED', 0.00, 'Thesis research'
FROM books b, students s WHERE b.isbn = '978-0135957059' AND s.student_code = '23110010003'
UNION ALL
SELECT b.id, s.id, DATE_SUB(CURDATE(), INTERVAL 1 DAY), DATE_ADD(CURDATE(), INTERVAL 13 DAY), NULL, 'ISSUED', 0.00, NULL
FROM books b, students s WHERE b.isbn = '978-1491950357' AND s.student_code = '23110010002'
UNION ALL
SELECT b.id, s.id, DATE_SUB(CURDATE(), INTERVAL 30 DAY), DATE_SUB(CURDATE(), INTERVAL 16 DAY), DATE_SUB(CURDATE(), INTERVAL 13 DAY), 'RETURNED', 15.00, 'Returned 3 days late'
FROM books b, students s WHERE b.isbn = '978-0596007126' AND s.student_code = '23110010006'
UNION ALL
SELECT b.id, s.id, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), DATE_SUB(CURDATE(), INTERVAL 7 DAY), 'RETURNED', 0.00, 'Returned on time'
FROM books b, students s WHERE b.isbn = '978-0062316097' AND s.student_code = '23110010005';

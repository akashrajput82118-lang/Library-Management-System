
-- Drop existing foreign key
ALTER TABLE issued_books
DROP FOREIGN KEY issued_books_ibfk_2;

-- Change student ID to BIGINT
ALTER TABLE students
MODIFY COLUMN student_id BIGINT NOT NULL;

ALTER TABLE issued_books
MODIFY COLUMN student_id BIGINT NOT NULL;

-- Recreate foreign key
ALTER TABLE issued_books
ADD CONSTRAINT fk_issued_books_student
FOREIGN KEY (student_id)
REFERENCES students(student_id);

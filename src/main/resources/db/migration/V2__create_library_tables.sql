
-- 1. Admins table
CREATE TABLE admins (
    admin_id INT NOT NULL,
    username VARCHAR(250) NOT NULL,
    password_hash VARCHAR(250) NOT NULL,
    PRIMARY KEY (admin_id),
    UNIQUE KEY uk_admins_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- 2. Books table
CREATE TABLE books (
    book_id INT NOT NULL,
    title VARCHAR(250) NOT NULL,
    author VARCHAR(250) NOT NULL,
    category VARCHAR(250),
    total_copies INT NOT NULL,
    available_copies INT NOT NULL,
    PRIMARY KEY (book_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- 3. Students table
CREATE TABLE students (
    student_id INT NOT NULL,
    name VARCHAR(250) NOT NULL,
    email VARCHAR(250) NOT NULL,
    phone VARCHAR(15),
    department VARCHAR(250),
    user_id BIGINT,
    PRIMARY KEY (student_id),
    UNIQUE KEY uk_students_email (email),
    UNIQUE KEY uk_students_user_id (user_id),
    CONSTRAINT fk_students_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- 4. Issued books table
CREATE TABLE issued_books (
    issue_id INT NOT NULL AUTO_INCREMENT,
    book_id INT NOT NULL,
    student_id INT NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE,
    status VARCHAR(20) NOT NULL,
    PRIMARY KEY (issue_id),
    CONSTRAINT fk_issued_books_book
        FOREIGN KEY (book_id)
        REFERENCES books(book_id),
    CONSTRAINT fk_issued_books_student
        FOREIGN KEY (student_id)
        REFERENCES students(student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

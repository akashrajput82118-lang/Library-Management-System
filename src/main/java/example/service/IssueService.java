
package example.service;

import example.dto.IssueRequest;
import example.entity.Book;
import example.entity.IssuedBook;
import example.entity.Student;
import example.entity.User;
import example.exception.ApiException;
import example.repository.BookRepository;
import example.repository.IssuedBookRepository;
import example.repository.StudentRepository;
import example.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class IssueService {

    public static final int LOAN_PERIOD_DAYS = 14;

    private final IssuedBookRepository issueRepository;
    private final BookRepository bookRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public IssueService(
            IssuedBookRepository issueRepository,
            BookRepository bookRepository,
            StudentRepository studentRepository,
            UserRepository userRepository) {

        this.issueRepository = issueRepository;
        this.bookRepository = bookRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
    }

    // ADMIN: Issue book to any student
    @Transactional
    public IssuedBook issueBook(IssueRequest request) {

        Student student = studentRepository.findById(request.studentId())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Student not found with id: " + request.studentId()
                ));

        return issueBookInternal(request.bookId(), student);
    }

    // USER: Issue book to own student profile
    @Transactional
    public IssuedBook issueBookForUser(Integer bookId, String email) {

        Student student = getStudentForUser(email);

        return issueBookInternal(bookId, student);
    }

    // USER: Get own issue history
    @Transactional(readOnly = true)
    public List<IssuedBook> getIssuesForUser(String email) {

        Student student = getStudentForUser(email);

        return issueRepository.findByStudentIdOrderByIssueIdDesc(
                student.getStudentId()
        );
    }

    // ADMIN: Return any issued book
    @Transactional
    public IssuedBook returnBook(Integer issueId) {

        return returnBookInternal(issueId);
    }

    // USER: Return only own issued book
    @Transactional
    public IssuedBook returnBookForUser(Integer issueId, String email) {

        Student student = getStudentForUser(email);

        IssuedBook issue = issueRepository.findByIdForUpdate(issueId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Issue record not found with id: " + issueId
                ));

        if (!issue.getStudentId().equals(student.getStudentId())) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to return another student's book."
            );
        }

        return returnBookInternal(issue);
    }

    // Common issue logic
    private IssuedBook issueBookInternal(
            Integer bookId,
            Student student) {

        Book book = bookRepository.findByIdForUpdate(bookId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Book not found with id: " + bookId
                ));

        if (book.getAvailableCopies() <= 0) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "No copies of this book are currently available."
            );
        }

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        LocalDate today = LocalDate.now();

        IssuedBook issue = new IssuedBook();
        issue.setBookId(book.getBookId());
        issue.setStudentId(student.getStudentId());
        issue.setIssueDate(today);
        issue.setDueDate(today.plusDays(LOAN_PERIOD_DAYS));
        issue.setReturnDate(null);
        issue.setStatus(IssuedBook.STATUS_ISSUED);

        return issueRepository.save(issue);
    }

    // Common return logic
    private IssuedBook returnBookInternal(Integer issueId) {

        IssuedBook issue = issueRepository.findByIdForUpdate(issueId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Issue record not found with id: " + issueId
                ));

        return returnBookInternal(issue);
    }

    private IssuedBook returnBookInternal(IssuedBook issue) {

        if (IssuedBook.STATUS_RETURNED.equals(issue.getStatus())) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "This book has already been returned."
            );
        }

        Book book = bookRepository.findByIdForUpdate(issue.getBookId())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Book not found with id: " + issue.getBookId()
                ));

        if (book.getAvailableCopies() >= book.getTotalCopies()) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Available copies cannot exceed total copies."
            );
        }

        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        issue.setReturnDate(LocalDate.now());
        issue.setStatus(IssuedBook.STATUS_RETURNED);

        return issueRepository.save(issue);
    }

    // Find logged-in user's student profile
    private Student getStudentForUser(String email) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.UNAUTHORIZED,
                        "User account not found."
                ));

        return studentRepository.findByUser_UserId(user.getUserId())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Student profile not found. Please create your profile first."
                ));
    }
}

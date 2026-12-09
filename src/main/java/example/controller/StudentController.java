
package example.controller;

import example.dto.StudentProfileRequest;
import example.dto.StudentRequest;
import example.entity.Student;
import example.entity.User;
import example.exception.ApiException;
import example.repository.IssuedBookRepository;
import example.repository.StudentRepository;
import example.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;
import java.util.Set;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private static final Set<String> SORTABLE_FIELDS = Set.of(
            "studentId", "name", "email", "phone", "department"
    );

    private final StudentRepository studentRepository;
    private final IssuedBookRepository issueRepository;
    private final UserRepository userRepository;

    public StudentController(
            StudentRepository studentRepository,
            IssuedBookRepository issueRepository,
            UserRepository userRepository) {
        this.studentRepository = studentRepository;
        this.issueRepository = issueRepository;
        this.userRepository = userRepository;
    }

    // NORMAL USER: View own student profile
    @GetMapping("/me")
    public Student getMyProfile(Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        return studentRepository.findByUser_UserId(user.getUserId())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Student profile not found. Please create your profile first."
                ));
    }

    // NORMAL USER: Create own student profile
    @PostMapping("/me")
    @ResponseStatus(HttpStatus.CREATED)
    public Student createMyProfile(
            @Valid @RequestBody StudentProfileRequest request,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        if (studentRepository.existsByUser_UserId(user.getUserId())) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "You already have a student profile."
            );
        }

        if (studentRepository.existsById(request.studentId())) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "This Student ID is already registered."
            );
        }

        if (studentRepository.existsByEmailIgnoreCase(user.getEmail())) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Your registered email is already linked to another student record. Contact admin."
            );
        }

        Student student = new Student();

        student.setStudentId(request.studentId());
        student.setName(user.getName());
        student.setEmail(user.getEmail().trim().toLowerCase(Locale.ROOT));
        student.setPhone(trimToNull(request.phone()));
        student.setDepartment(trimToNull(request.department()));
        student.setUser(user);

        return studentRepository.save(student);
    }

    // ADMIN: Get all students
    @GetMapping
    public List<Student> getAllStudents(
            @RequestParam(required = false) String q) {

        if (q == null || q.isBlank()) {
            return studentRepository.findAll(
                    Sort.by("studentId").ascending());
        }

        String term = q.trim();

        return studentRepository
                .findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                        term, term);
    }

    // ADMIN: Search students
    @GetMapping("/search")
    public List<Student> searchStudents(@RequestParam String q) {

        String term = q.trim();

        return studentRepository
                .findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                        term, term);
    }

    // ADMIN: Paginated students
    @GetMapping("/page")
    public Page<Student> getStudentsPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "studentId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,
            @RequestParam(required = false) String q) {

        if (page < 0 || size < 1 || size > 100) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Page must be 0 or greater and size must be between 1 and 100"
            );
        }

        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid sort field. Allowed: " + SORTABLE_FIELDS
            );
        }

        Sort sort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        if (q == null || q.isBlank()) {
            return studentRepository.findAll(pageable);
        }

        String term = q.trim();

        return studentRepository
                .findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                        term, term, pageable);
    }

    // ADMIN: Get student by ID
    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> notFound(id));
    }

    // ADMIN: Add student
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student addStudent(
            @Valid @RequestBody StudentRequest request) {

        if (studentRepository.existsById(request.studentId())) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Student ID " + request.studentId() + " already exists"
            );
        }

        String email = normalizeEmail(request.email());

        if (studentRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "This email address is already used by another student"
            );
        }

        Student student = new Student();
        student.setStudentId(request.studentId());

        applyRequest(student, request, email);

        return studentRepository.save(student);
    }

    // ADMIN: Update student
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentRequest request) {

        Student existing = studentRepository.findById(id)
                .orElseThrow(() -> notFound(id));

        if (!existing.getStudentId().equals(request.studentId())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Student ID cannot be changed."
            );
        }

        String email = normalizeEmail(request.email());

        studentRepository.findByEmailIgnoreCase(email)
                .filter(other -> !other.getStudentId().equals(id))
                .ifPresent(other -> {
                    throw new ApiException(
                            HttpStatus.CONFLICT,
                            "This email address is already used by another student"
                    );
                });

        applyRequest(existing, request, email);

        return studentRepository.save(existing);
    }

    // ADMIN: Delete student
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStudent(@PathVariable Long id) {

        if (!studentRepository.existsById(id)) {
            throw notFound(id);
        }

        if (issueRepository.existsByStudentId(id)) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this student because issue records exist. Return/clean the related issues first."
            );
        }

        studentRepository.deleteById(id);
    }

    private User getAuthenticatedUser(Authentication authentication) {

        if (authentication == null || authentication.getName() == null) {
            throw new ApiException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required."
            );
        }

        return userRepository.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.UNAUTHORIZED,
                        "Authenticated user account not found."
                ));
    }

    private void applyRequest(
            Student student,
            StudentRequest request,
            String normalizedEmail) {

        student.setName(request.name().trim());
        student.setEmail(normalizedEmail);
        student.setPhone(trimToNull(request.phone()));
        student.setDepartment(trimToNull(request.department()));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private ApiException notFound(Long id) {
        return new ApiException(
                HttpStatus.NOT_FOUND,
                "Student not found with id: " + id
        );
    }
}

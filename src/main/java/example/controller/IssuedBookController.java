
package example.controller;

import example.dto.IssueRequest;
import example.dto.IssueResponse;
import example.dto.UserIssueRequest;
import example.entity.IssuedBook;
import example.exception.ApiException;
import example.repository.IssuedBookRepository;
import example.service.IssueMapper;
import example.service.IssueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/api/issues")
public class IssuedBookController {

    private final IssuedBookRepository issueRepository;
    private final IssueService issueService;
    private final IssueMapper issueMapper;

    public IssuedBookController(
            IssuedBookRepository issueRepository,
            IssueService issueService,
            IssueMapper issueMapper) {

        this.issueRepository = issueRepository;
        this.issueService = issueService;
        this.issueMapper = issueMapper;
    }

    // ADMIN: Get all issue records
    @GetMapping
    public List<IssueResponse> getAllIssues(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long studentId) {

        String normalizedStatus = normalizeStatus(status);

        List<IssuedBook> issues;

        if (normalizedStatus != null && studentId != null) {
            issues = issueRepository
                    .findByStudentIdAndStatusOrderByIssueIdDesc(
                            studentId, normalizedStatus);
        } else if (normalizedStatus != null) {
            issues = issueRepository
                    .findByStatusOrderByIssueIdDesc(normalizedStatus);
        } else if (studentId != null) {
            issues = issueRepository
                    .findByStudentIdOrderByIssueIdDesc(studentId);
        } else {
            issues = issueRepository.findAllByOrderByIssueIdDesc();
        }

        return issueMapper.toResponses(issues);
    }

    // ADMIN: Get one issue record
    @GetMapping("/{id}")
    public IssueResponse getIssue(@PathVariable Integer id) {

        IssuedBook issue = issueRepository.findById(id)
                .orElseThrow(() -> notFound(id));

        return issueMapper.toResponse(issue);
    }

    // ADMIN: Issue book to any student
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public IssueResponse issueBook(
            @Valid @RequestBody IssueRequest request) {

        IssuedBook issue = issueService.issueBook(request);

        return issueMapper.toResponse(issue);
    }

    // ADMIN: Return any issued book
    @PutMapping("/{id}/return")
    public IssueResponse returnBook(@PathVariable Integer id) {

        IssuedBook issue = issueService.returnBook(id);

        return issueMapper.toResponse(issue);
    }

    // USER: View own issue history
    @GetMapping("/me")
    public List<IssueResponse> getMyIssues(
            Authentication authentication) {

        List<IssuedBook> issues =
                issueService.getIssuesForUser(authentication.getName());

        return issueMapper.toResponses(issues);
    }

    // USER: Issue a book to own student profile
    @PostMapping("/me")
    @ResponseStatus(HttpStatus.CREATED)
    public IssueResponse issueBookForMe(
            @Valid @RequestBody UserIssueRequest request,
            Authentication authentication) {

        IssuedBook issue = issueService.issueBookForUser(
                request.bookId(),
                authentication.getName()
        );

        return issueMapper.toResponse(issue);
    }

    // USER: Return only own issued book
    @PutMapping("/me/{id}/return")
    public IssueResponse returnMyBook(
            @PathVariable Integer id,
            Authentication authentication) {

        IssuedBook issue = issueService.returnBookForUser(
                id,
                authentication.getName()
        );

        return issueMapper.toResponse(issue);
    }

    private String normalizeStatus(String status) {

        if (status == null || status.isBlank()) {
            return null;
        }

        String normalized = status.trim().toUpperCase();

        if (!Objects.equals(normalized, IssuedBook.STATUS_ISSUED)
                && !Objects.equals(normalized, IssuedBook.STATUS_RETURNED)) {

            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid status. Use ISSUED or RETURNED"
            );
        }

        return normalized;
    }

    private ApiException notFound(Integer id) {

        return new ApiException(
                HttpStatus.NOT_FOUND,
                "Issue record not found with id: " + id
        );
    }
}

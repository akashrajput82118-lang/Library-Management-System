
package example.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record UserIssueRequest(

        @NotNull(message = "Book ID is required")
        @Min(value = 1, message = "Book ID must be greater than 0")
        Integer bookId

) {}

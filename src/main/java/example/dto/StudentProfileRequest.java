
package example.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StudentProfileRequest(

        @NotNull(message = "Student ID is required")
        @Min(value = 1, message = "Student ID must be greater than 0")
        Long studentId,

        @Size(max = 15, message = "Phone number cannot exceed 15 characters")
        String phone,

        @Size(max = 250, message = "Department cannot exceed 250 characters")
        String department

) {
}

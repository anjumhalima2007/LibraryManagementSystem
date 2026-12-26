package com.library.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record IssueBookRequest(
    @NotNull(message = "Please select a book.")
    Long bookId,

    @NotNull(message = "Please select a student.")
    Long studentId,

    LocalDate issueDate,

    @NotNull(message = "Due / expected return date is required.")
    LocalDate dueDate,

    @Size(max = 500, message = "Notes must be at most 500 characters.")
    String notes
) {}

package com.library.dto;

import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ReturnBookRequest(
    LocalDate returnDate,

    @Size(max = 500, message = "Notes must be at most 500 characters.")
    String notes
) {}

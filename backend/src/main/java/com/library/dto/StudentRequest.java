package com.library.dto;

import jakarta.validation.constraints.*;

public record StudentRequest(
    @NotBlank(message = "Registration number is required.")
    @Pattern(regexp = "^\\d{11}$", message = "Registration number must be exactly 11 digits.")
    String studentCode,

    @NotBlank(message = "Full name is required.")
    @Size(max = 150, message = "Full name must be at most 150 characters.")
    String fullName,

    @NotBlank(message = "Email address is required.")
    @Email(message = "Enter a valid email address.")
    @Pattern(
        regexp = "^[A-Za-z0-9._%+-]+@snuchennai\\.edu\\.in$",
        message = "Email must be in the format name@snuchennai.edu.in."
    )
    @Size(max = 160, message = "Email must be at most 160 characters.")
    String email,

    @Size(max = 30, message = "Phone number must be at most 30 characters.")
    String phone,

    @NotBlank(message = "Department is required.")
    @Size(max = 120, message = "Department must be at most 120 characters.")
    String department,

    @Size(max = 30, message = "Academic year must be at most 30 characters.")
    String academicYear
) {}

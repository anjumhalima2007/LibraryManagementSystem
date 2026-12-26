package com.library.dto;

import jakarta.validation.constraints.*;

public record BookRequest(
    @NotBlank(message = "ISBN is required.")
    @Size(max = 32, message = "ISBN must be at most 32 characters.")
    String isbn,

    @NotBlank(message = "Book title is required.")
    @Size(max = 200, message = "Title must be at most 200 characters.")
    String title,

    @NotBlank(message = "Author name is required.")
    @Size(max = 150, message = "Author must be at most 150 characters.")
    String author,

    @NotBlank(message = "Category is required.")
    @Size(max = 100, message = "Category must be at most 100 characters.")
    String category,

    @Size(max = 150, message = "Publisher must be at most 150 characters.")
    String publisher,

    @Min(value = 1400, message = "Publication year must be 1400 or later.")
    @Max(value = 2100, message = "Publication year must be 2100 or earlier.")
    Integer publicationYear,

    @NotNull(message = "Total copies is required.")
    @Min(value = 0, message = "Total copies cannot be negative.")
    @Max(value = 10000, message = "Total copies cannot exceed 10,000.")
    Integer totalCopies,

    @Size(max = 50, message = "Shelf location must be at most 50 characters.")
    String shelfLocation
) {}

package com.library.dto;

import java.time.LocalDateTime;

public record BookResponse(
    Long id,
    String isbn,
    String title,
    String author,
    String category,
    String publisher,
    Integer publicationYear,
    Integer totalCopies,
    Integer availableCopies,
    Integer borrowedCopies,
    boolean available,
    String shelfLocation,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}

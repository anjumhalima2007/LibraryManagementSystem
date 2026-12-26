package com.library.dto;

import java.util.List;

public record BookAvailabilityResponse(
    BookResponse book,
    boolean available,
    int availableCopies,
    int totalCopies,
    int activeIssuesCount,
    List<BookIssueResponse> activeIssues
) {}

package com.library.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
    long totalBookTitles,
    long totalBookCopies,
    long availableBookCopies,
    long totalStudents,
    long currentlyBorrowedBooks,
    long overdueBooks,
    BigDecimal totalFinesCollected,
    BigDecimal finePerDay,
    String currencySymbol,
    int defaultLoanDays,
    List<BookIssueResponse> recentlyBorrowedBooks
) {}

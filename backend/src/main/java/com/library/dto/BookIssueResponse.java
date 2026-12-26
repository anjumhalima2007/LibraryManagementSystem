package com.library.dto;

import com.library.entity.IssueStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record BookIssueResponse(
    Long id,
    Long bookId,
    String bookTitle,
    String bookAuthor,
    String bookIsbn,
    int bookAvailableCopies,
    int bookTotalCopies,
    Long studentId,
    String studentCode,
    String studentName,
    String studentEmail,
    LocalDate issueDate,
    LocalDate dueDate,
    LocalDate returnDate,
    IssueStatus status,
    boolean overdue,
    long daysOverdue,
    BigDecimal fineAmount,
    BigDecimal estimatedFine,
    BigDecimal finePerDay,
    String notes,
    LocalDateTime createdAt
) {}

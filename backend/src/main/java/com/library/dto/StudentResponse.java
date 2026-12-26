package com.library.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record StudentResponse(
    Long id,
    String studentCode,
    String fullName,
    String email,
    String phone,
    String department,
    String academicYear,
    long activeBorrowedCount,
    BigDecimal totalFines,
    LocalDateTime registeredAt,
    LocalDateTime updatedAt
) {}

package com.library.service;

import com.library.dto.BookIssueResponse;
import com.library.entity.BookIssue;
import com.library.entity.IssueStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Component
public class IssueMapper {

    @Value("${library.fine-per-day:5.00}")
    private BigDecimal finePerDay;

    public BigDecimal getFinePerDay() {
        return finePerDay.setScale(2, RoundingMode.HALF_UP);
    }

    public long calculateDaysOverdue(LocalDate dueDate, LocalDate referenceDate) {
        if (dueDate == null || referenceDate == null || !referenceDate.isAfter(dueDate)) {
            return 0;
        }
        return ChronoUnit.DAYS.between(dueDate, referenceDate);
    }

    public BigDecimal calculateFine(LocalDate dueDate, LocalDate referenceDate) {
        long days = calculateDaysOverdue(dueDate, referenceDate);
        return getFinePerDay().multiply(BigDecimal.valueOf(days)).setScale(2, RoundingMode.HALF_UP);
    }

    public BookIssueResponse toResponse(BookIssue issue) {
        LocalDate referenceDate = issue.getStatus() == IssueStatus.RETURNED
            ? issue.getReturnDate()
            : LocalDate.now();
        long daysOverdue = calculateDaysOverdue(issue.getDueDate(), referenceDate);
        boolean overdue = issue.getStatus() == IssueStatus.ISSUED && daysOverdue > 0;
        BigDecimal estimatedFine = issue.getStatus() == IssueStatus.RETURNED
            ? issue.getFineAmount().setScale(2, RoundingMode.HALF_UP)
            : calculateFine(issue.getDueDate(), LocalDate.now());

        return new BookIssueResponse(
            issue.getId(),
            issue.getBook().getId(),
            issue.getBook().getTitle(),
            issue.getBook().getAuthor(),
            issue.getBook().getIsbn(),
            issue.getBook().getAvailableCopies(),
            issue.getBook().getTotalCopies(),
            issue.getStudent().getId(),
            issue.getStudent().getStudentCode(),
            issue.getStudent().getFullName(),
            issue.getStudent().getEmail(),
            issue.getIssueDate(),
            issue.getDueDate(),
            issue.getReturnDate(),
            issue.getStatus(),
            overdue,
            daysOverdue,
            issue.getFineAmount().setScale(2, RoundingMode.HALF_UP),
            estimatedFine,
            getFinePerDay(),
            issue.getNotes(),
            issue.getCreatedAt()
        );
    }
}

package com.library.service;

import com.library.dto.BookIssueResponse;
import com.library.dto.DashboardResponse;
import com.library.entity.IssueStatus;
import com.library.repository.BookIssueRepository;
import com.library.repository.BookRepository;
import com.library.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final BookRepository bookRepository;
    private final StudentRepository studentRepository;
    private final BookIssueRepository issueRepository;
    private final IssueMapper issueMapper;

    @Value("${library.currency-symbol:\u20B9}")
    private String currencySymbol;

    @Value("${library.default-loan-days:14}")
    private int defaultLoanDays;

    public DashboardService(BookRepository bookRepository,
                            StudentRepository studentRepository,
                            BookIssueRepository issueRepository,
                            IssueMapper issueMapper) {
        this.bookRepository = bookRepository;
        this.studentRepository = studentRepository;
        this.issueRepository = issueRepository;
        this.issueMapper = issueMapper;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getSummary() {
        long totalTitles = bookRepository.count();
        long totalCopies = safeLong(bookRepository.sumTotalCopies());
        long availableCopies = safeLong(bookRepository.sumAvailableCopies());
        long totalStudents = studentRepository.count();
        long currentlyBorrowed = issueRepository.countByStatus(IssueStatus.ISSUED);
        long overdue = issueRepository.countByStatusAndDueDateBefore(IssueStatus.ISSUED, LocalDate.now());
        BigDecimal totalFines = issueRepository.sumAllCollectedFines();

        List<BookIssueResponse> recentIssues = issueRepository
            .findRecentWithDetails(PageRequest.of(0, 8))
            .stream()
            .map(issueMapper::toResponse)
            .toList();

        return new DashboardResponse(
            totalTitles,
            totalCopies,
            availableCopies,
            totalStudents,
            currentlyBorrowed,
            overdue,
            totalFines == null ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP) : totalFines.setScale(2, RoundingMode.HALF_UP),
            issueMapper.getFinePerDay(),
            currencySymbol,
            defaultLoanDays,
            recentIssues
        );
    }

    private long safeLong(Long value) {
        return value == null ? 0L : value;
    }
}

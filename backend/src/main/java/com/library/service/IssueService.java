package com.library.service;

import com.library.dto.BookIssueResponse;
import com.library.dto.IssueBookRequest;
import com.library.dto.ReturnBookRequest;
import com.library.entity.Book;
import com.library.entity.BookIssue;
import com.library.entity.IssueStatus;
import com.library.entity.Student;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookIssueRepository;
import com.library.repository.BookRepository;
import com.library.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
public class IssueService {

    private final BookIssueRepository issueRepository;
    private final BookRepository bookRepository;
    private final StudentRepository studentRepository;
    private final IssueMapper issueMapper;

    public IssueService(BookIssueRepository issueRepository,
                        BookRepository bookRepository,
                        StudentRepository studentRepository,
                        IssueMapper issueMapper) {
        this.issueRepository = issueRepository;
        this.bookRepository = bookRepository;
        this.studentRepository = studentRepository;
        this.issueMapper = issueMapper;
    }

    @Transactional(readOnly = true)
    public List<BookIssueResponse> getIssues(String statusFilter, String query) {
        String filter = statusFilter == null ? "ALL" : statusFilter.trim().toUpperCase(Locale.ROOT);
        List<BookIssue> issues = switch (filter) {
            case "ISSUED", "PENDING", "ACTIVE" -> issueRepository.findByStatusWithDetails(IssueStatus.ISSUED);
            case "OVERDUE" -> issueRepository.findOverdueWithDetails(LocalDate.now());
            case "RETURNED" -> issueRepository.findByStatusWithDetails(IssueStatus.RETURNED);
            default -> issueRepository.findAllWithDetails();
        };

        String q = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        return issues.stream()
            .filter(i -> q.isEmpty()
                || i.getBook().getTitle().toLowerCase(Locale.ROOT).contains(q)
                || i.getBook().getAuthor().toLowerCase(Locale.ROOT).contains(q)
                || i.getBook().getIsbn().toLowerCase(Locale.ROOT).contains(q)
                || i.getStudent().getFullName().toLowerCase(Locale.ROOT).contains(q)
                || i.getStudent().getStudentCode().toLowerCase(Locale.ROOT).contains(q))
            .map(issueMapper::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<BookIssueResponse> getPendingReturns() {
        return getIssues("ISSUED", null);
    }

    @Transactional(readOnly = true)
    public BookIssueResponse getIssueById(Long id) {
        BookIssue issue = issueRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Issue record not found with ID: " + id));
        return issueMapper.toResponse(issue);
    }

    @Transactional
    public BookIssueResponse issueBook(IssueBookRequest request) {
        Book book = bookRepository.findByIdForUpdate(request.bookId())
            .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + request.bookId()));

        Student student = studentRepository.findById(request.studentId())
            .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + request.studentId()));

        LocalDate issueDate = request.issueDate() != null ? request.issueDate() : LocalDate.now();
        if (request.dueDate().isBefore(issueDate)) {
            throw new IllegalArgumentException("Expected return date cannot be earlier than the issue date.");
        }

        if (book.getAvailableCopies() <= 0) {
            throw new BusinessRuleException(
                "Cannot issue '" + book.getTitle() + "' because no copies are currently available."
            );
        }

        if (issueRepository.existsByBookIdAndStudentIdAndStatus(book.getId(), student.getId(), IssueStatus.ISSUED)) {
            throw new BusinessRuleException(
                student.getFullName() + " already has an unreturned copy of '" + book.getTitle() + "'."
            );
        }

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        BookIssue issue = new BookIssue();
        issue.setBook(book);
        issue.setStudent(student);
        issue.setIssueDate(issueDate);
        issue.setDueDate(request.dueDate());
        issue.setStatus(IssueStatus.ISSUED);
        issue.setFineAmount(BigDecimal.ZERO);
        issue.setNotes(trimToNull(request.notes()));

        return issueMapper.toResponse(issueRepository.save(issue));
    }

    @Transactional
    public BookIssueResponse returnBook(Long issueId, ReturnBookRequest request) {
        BookIssue issue = issueRepository.findByIdWithDetails(issueId)
            .orElseThrow(() -> new ResourceNotFoundException("Issue record not found with ID: " + issueId));

        if (issue.getStatus() == IssueStatus.RETURNED) {
            throw new BusinessRuleException("This book has already been returned on " + issue.getReturnDate() + ".");
        }

        LocalDate returnDate = (request != null && request.returnDate() != null)
            ? request.returnDate()
            : LocalDate.now();

        if (returnDate.isBefore(issue.getIssueDate())) {
            throw new IllegalArgumentException("Return date cannot be earlier than the issue date (" + issue.getIssueDate() + ").");
        }

        Book book = bookRepository.findByIdForUpdate(issue.getBook().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Book not found."));

        BigDecimal fine = issueMapper.calculateFine(issue.getDueDate(), returnDate);

        issue.setReturnDate(returnDate);
        issue.setStatus(IssueStatus.RETURNED);
        issue.setFineAmount(fine);

        if (request != null && request.notes() != null && !request.notes().isBlank()) {
            String note = request.notes().trim();
            issue.setNotes(issue.getNotes() == null || issue.getNotes().isBlank()
                ? note
                : issue.getNotes() + " | Return: " + note);
        }

        int updatedAvailable = Math.min(book.getTotalCopies(), book.getAvailableCopies() + 1);
        book.setAvailableCopies(updatedAvailable);
        bookRepository.save(book);

        return issueMapper.toResponse(issueRepository.save(issue));
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}

package com.library.service;

import com.library.dto.BookAvailabilityResponse;
import com.library.dto.BookIssueResponse;
import com.library.dto.BookRequest;
import com.library.dto.BookResponse;
import com.library.entity.Book;
import com.library.entity.IssueStatus;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookIssueRepository;
import com.library.repository.BookRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookService {

    private final BookRepository bookRepository;
    private final BookIssueRepository issueRepository;
    private final IssueMapper issueMapper;

    public BookService(BookRepository bookRepository,
                       BookIssueRepository issueRepository,
                       IssueMapper issueMapper) {
        this.bookRepository = bookRepository;
        this.issueRepository = issueRepository;
        this.issueMapper = issueMapper;
    }

    @Transactional(readOnly = true)
    public List<BookResponse> getBooks(String query, Boolean availableOnly, String category) {
        List<Book> books = (query == null || query.isBlank())
            ? bookRepository.findAllByOrderByTitleAsc()
            : bookRepository.searchBooks(query.trim());

        return books.stream()
            .filter(b -> availableOnly == null || !availableOnly || b.getAvailableCopies() > 0)
            .filter(b -> category == null || category.isBlank() || category.equalsIgnoreCase("ALL")
                || b.getCategory().equalsIgnoreCase(category.trim()))
            .map(this::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<String> getCategories() {
        return bookRepository.findDistinctCategories();
    }

    @Transactional(readOnly = true)
    public BookResponse getBookById(Long id) {
        return toResponse(findBook(id));
    }

    @Transactional(readOnly = true)
    public BookAvailabilityResponse checkAvailability(Long id) {
        Book book = findBook(id);
        List<BookIssueResponse> activeIssues = issueRepository.findActiveByBookIdWithDetails(id)
            .stream()
            .map(issueMapper::toResponse)
            .toList();

        return new BookAvailabilityResponse(
            toResponse(book),
            book.getAvailableCopies() > 0,
            book.getAvailableCopies(),
            book.getTotalCopies(),
            activeIssues.size(),
            activeIssues
        );
    }

    @Transactional
    public BookResponse createBook(BookRequest request) {
        String isbn = request.isbn().trim();
        if (bookRepository.existsByIsbnIgnoreCase(isbn)) {
            throw new BusinessRuleException("A book with ISBN '" + isbn + "' already exists.");
        }

        Book book = new Book();
        applyRequest(book, request, isbn);
        book.setAvailableCopies(request.totalCopies());
        return toResponse(bookRepository.save(book));
    }

    @Transactional
    public BookResponse updateBook(Long id, BookRequest request) {
        Book book = bookRepository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + id));

        String isbn = request.isbn().trim();
        if (bookRepository.existsByIsbnIgnoreCaseAndIdNot(isbn, id)) {
            throw new BusinessRuleException("Another book already uses ISBN '" + isbn + "'.");
        }

        int activeBorrowed = Math.toIntExact(issueRepository.countByBookIdAndStatus(id, IssueStatus.ISSUED));
        if (request.totalCopies() < activeBorrowed) {
            throw new BusinessRuleException(
                "Total copies cannot be less than currently borrowed copies (" + activeBorrowed + ")."
            );
        }

        applyRequest(book, request, isbn);
        book.setAvailableCopies(request.totalCopies() - activeBorrowed);
        return toResponse(bookRepository.save(book));
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = findBook(id);
        long activeIssues = issueRepository.countByBookIdAndStatus(id, IssueStatus.ISSUED);
        if (activeIssues > 0) {
            throw new BusinessRuleException(
                "Cannot delete '" + book.getTitle() + "' while " + activeIssues
                    + " copy/copies are currently issued to students."
            );
        }
        if (issueRepository.existsByBookId(id)) {
            throw new BusinessRuleException(
                "Cannot delete '" + book.getTitle() + "' because it has borrowing history records. "
                    + "Update total copies to 0 to retire it instead."
            );
        }
        bookRepository.delete(book);
    }

    private Book findBook(Long id) {
        return bookRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + id));
    }

    private void applyRequest(Book book, BookRequest request, String isbn) {
        book.setIsbn(isbn);
        book.setTitle(request.title().trim());
        book.setAuthor(request.author().trim());
        book.setCategory(request.category().trim());
        book.setPublisher(trimToNull(request.publisher()));
        book.setPublicationYear(request.publicationYear());
        book.setTotalCopies(request.totalCopies());
        book.setShelfLocation(trimToNull(request.shelfLocation()));
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    public BookResponse toResponse(Book book) {
        int borrowed = Math.max(0, book.getTotalCopies() - book.getAvailableCopies());
        return new BookResponse(
            book.getId(),
            book.getIsbn(),
            book.getTitle(),
            book.getAuthor(),
            book.getCategory(),
            book.getPublisher(),
            book.getPublicationYear(),
            book.getTotalCopies(),
            book.getAvailableCopies(),
            borrowed,
            book.getAvailableCopies() > 0,
            book.getShelfLocation(),
            book.getCreatedAt(),
            book.getUpdatedAt()
        );
    }
}

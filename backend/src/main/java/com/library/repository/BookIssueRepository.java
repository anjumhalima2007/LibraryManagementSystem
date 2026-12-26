package com.library.repository;

import com.library.entity.BookIssue;
import com.library.entity.IssueStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookIssueRepository extends JpaRepository<BookIssue, Long> {

    @EntityGraph(attributePaths = {"book", "student"})
    @Query("SELECT bi FROM BookIssue bi ORDER BY bi.issueDate DESC, bi.id DESC")
    List<BookIssue> findAllWithDetails();

    @EntityGraph(attributePaths = {"book", "student"})
    @Query("SELECT bi FROM BookIssue bi WHERE bi.status = :status ORDER BY bi.dueDate ASC, bi.id DESC")
    List<BookIssue> findByStatusWithDetails(@Param("status") IssueStatus status);

    @EntityGraph(attributePaths = {"book", "student"})
    @Query("SELECT bi FROM BookIssue bi WHERE bi.status = 'ISSUED' AND bi.dueDate < :today ORDER BY bi.dueDate ASC")
    List<BookIssue> findOverdueWithDetails(@Param("today") LocalDate today);

    @EntityGraph(attributePaths = {"book", "student"})
    @Query("SELECT bi FROM BookIssue bi WHERE bi.id = :id")
    Optional<BookIssue> findByIdWithDetails(@Param("id") Long id);

    @EntityGraph(attributePaths = {"book", "student"})
    @Query("SELECT bi FROM BookIssue bi WHERE bi.student.id = :studentId ORDER BY bi.issueDate DESC, bi.id DESC")
    List<BookIssue> findByStudentIdWithDetails(@Param("studentId") Long studentId);

    @EntityGraph(attributePaths = {"book", "student"})
    @Query("SELECT bi FROM BookIssue bi WHERE bi.book.id = :bookId AND bi.status = 'ISSUED' ORDER BY bi.dueDate ASC")
    List<BookIssue> findActiveByBookIdWithDetails(@Param("bookId") Long bookId);

    @EntityGraph(attributePaths = {"book", "student"})
    @Query("SELECT bi FROM BookIssue bi ORDER BY bi.createdAt DESC, bi.id DESC")
    List<BookIssue> findRecentWithDetails(Pageable pageable);

    long countByStatus(IssueStatus status);

    long countByStatusAndDueDateBefore(IssueStatus status, LocalDate date);

    long countByBookIdAndStatus(Long bookId, IssueStatus status);

    long countByStudentIdAndStatus(Long studentId, IssueStatus status);

    boolean existsByBookId(Long bookId);

    boolean existsByStudentId(Long studentId);

    boolean existsByBookIdAndStudentIdAndStatus(Long bookId, Long studentId, IssueStatus status);

    @Query("SELECT COALESCE(SUM(bi.fineAmount), 0) FROM BookIssue bi WHERE bi.student.id = :studentId")
    BigDecimal sumFinesByStudentId(@Param("studentId") Long studentId);

    @Query("SELECT COALESCE(SUM(bi.fineAmount), 0) FROM BookIssue bi")
    BigDecimal sumAllCollectedFines();

    @Query("SELECT bi.student.id, COUNT(bi) FROM BookIssue bi WHERE bi.status = 'ISSUED' GROUP BY bi.student.id")
    List<Object[]> countActiveIssuesPerStudent();

    @Query("SELECT bi.student.id, COALESCE(SUM(bi.fineAmount), 0) FROM BookIssue bi GROUP BY bi.student.id")
    List<Object[]> sumFinesPerStudent();
}

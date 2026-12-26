package com.library.repository;

import com.library.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByStudentCodeIgnoreCase(String studentCode);

    boolean existsByStudentCodeIgnoreCaseAndIdNot(String studentCode, Long id);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    @Query("""
        SELECT s FROM Student s
        WHERE LOWER(s.fullName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(s.studentCode) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(s.email) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(s.department) LIKE LOWER(CONCAT('%', :q, '%'))
           OR (:numericId IS NOT NULL AND s.id = :numericId)
        ORDER BY s.fullName ASC
    """)
    List<Student> searchStudents(@Param("q") String query, @Param("numericId") Long numericId);

    List<Student> findAllByOrderByFullNameAsc();
}

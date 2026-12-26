package com.library.service;

import com.library.dto.BookIssueResponse;
import com.library.dto.StudentDetailResponse;
import com.library.dto.StudentRequest;
import com.library.dto.StudentResponse;
import com.library.entity.IssueStatus;
import com.library.entity.Student;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookIssueRepository;
import com.library.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final BookIssueRepository issueRepository;
    private final IssueMapper issueMapper;

    public StudentService(StudentRepository studentRepository,
                          BookIssueRepository issueRepository,
                          IssueMapper issueMapper) {
        this.studentRepository = studentRepository;
        this.issueRepository = issueRepository;
        this.issueMapper = issueMapper;
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getStudents(String query) {
        List<Student> students;
        if (query == null || query.isBlank()) {
            students = studentRepository.findAllByOrderByFullNameAsc();
        } else {
            String trimmed = query.trim();
            Long numericId = parseLongOrNull(trimmed);
            students = studentRepository.searchStudents(trimmed, numericId);
        }

        Map<Long, Long> activeCounts = new HashMap<>();
        for (Object[] row : issueRepository.countActiveIssuesPerStudent()) {
            activeCounts.put((Long) row[0], (Long) row[1]);
        }

        Map<Long, BigDecimal> fineTotals = new HashMap<>();
        for (Object[] row : issueRepository.sumFinesPerStudent()) {
            fineTotals.put((Long) row[0], (BigDecimal) row[1]);
        }

        return students.stream()
            .map(s -> toResponse(
                s,
                activeCounts.getOrDefault(s.getId(), 0L),
                fineTotals.getOrDefault(s.getId(), BigDecimal.ZERO)
            ))
            .toList();
    }

    @Transactional(readOnly = true)
    public StudentDetailResponse getStudentDetails(Long id) {
        Student student = findStudent(id);
        List<BookIssueResponse> allIssues = issueRepository.findByStudentIdWithDetails(id)
            .stream()
            .map(issueMapper::toResponse)
            .toList();

        List<BookIssueResponse> activeIssues = allIssues.stream()
            .filter(i -> i.status() == IssueStatus.ISSUED)
            .toList();
        BigDecimal totalFines = issueRepository.sumFinesByStudentId(id);

        return new StudentDetailResponse(
            toResponse(student, activeIssues.size(), totalFines),
            activeIssues,
            allIssues
        );
    }

    @Transactional
    public StudentResponse createStudent(StudentRequest request) {
        String code = request.studentCode().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();

        if (studentRepository.existsByStudentCodeIgnoreCase(code)) {
            throw new BusinessRuleException("Registration number '" + code + "' is already registered.");
        }
        if (studentRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessRuleException("Email '" + email + "' is already registered to another student.");
        }

        Student student = new Student();
        applyRequest(student, request, code, email);
        Student saved = studentRepository.save(student);
        return toResponse(saved, 0L, BigDecimal.ZERO);
    }

    @Transactional
    public StudentResponse updateStudent(Long id, StudentRequest request) {
        Student student = findStudent(id);
        String code = request.studentCode().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();

        if (studentRepository.existsByStudentCodeIgnoreCaseAndIdNot(code, id)) {
            throw new BusinessRuleException("Registration number '" + code + "' is already assigned to another student.");
        }
        if (studentRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new BusinessRuleException("Email '" + email + "' is already registered to another student.");
        }

        applyRequest(student, request, code, email);
        Student saved = studentRepository.save(student);
        long activeCount = issueRepository.countByStudentIdAndStatus(id, IssueStatus.ISSUED);
        BigDecimal totalFines = issueRepository.sumFinesByStudentId(id);
        return toResponse(saved, activeCount, totalFines);
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = findStudent(id);
        long activeCount = issueRepository.countByStudentIdAndStatus(id, IssueStatus.ISSUED);
        if (activeCount > 0) {
            throw new BusinessRuleException(
                "Cannot delete " + student.getFullName() + " while they still have "
                    + activeCount + " unreturned book(s)."
            );
        }
        if (issueRepository.existsByStudentId(id)) {
            throw new BusinessRuleException(
                "Cannot delete " + student.getFullName()
                    + " because they have borrowing history records."
            );
        }
        studentRepository.delete(student);
    }

    private Student findStudent(Long id) {
        return studentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + id));
    }

    private void applyRequest(Student student, StudentRequest request, String code, String email) {
        student.setStudentCode(code);
        student.setFullName(request.fullName().trim());
        student.setEmail(email);
        student.setPhone(trimToNull(request.phone()));
        student.setDepartment(request.department().trim());
        student.setAcademicYear(trimToNull(request.academicYear()));
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private Long parseLongOrNull(String value) {
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException ignored) {
            return null;
        }
    }

    private StudentResponse toResponse(Student student, long activeCount, BigDecimal totalFines) {
        return new StudentResponse(
            student.getId(),
            student.getStudentCode(),
            student.getFullName(),
            student.getEmail(),
            student.getPhone(),
            student.getDepartment(),
            student.getAcademicYear(),
            activeCount,
            totalFines == null ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP) : totalFines.setScale(2, RoundingMode.HALF_UP),
            student.getRegisteredAt(),
            student.getUpdatedAt()
        );
    }
}

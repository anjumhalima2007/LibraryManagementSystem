package com.library.config;

import com.library.entity.Book;
import com.library.entity.BookIssue;
import com.library.entity.IssueStatus;
import com.library.entity.Student;
import com.library.repository.BookIssueRepository;
import com.library.repository.BookRepository;
import com.library.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final BookRepository bookRepository;
    private final StudentRepository studentRepository;
    private final BookIssueRepository issueRepository;

    @Value("${library.seed.enabled:true}")
    private boolean seedEnabled;

    @Value("${library.fine-per-day:5.00}")
    private BigDecimal finePerDay;

    public DataInitializer(BookRepository bookRepository,
                           StudentRepository studentRepository,
                           BookIssueRepository issueRepository) {
        this.bookRepository = bookRepository;
        this.studentRepository = studentRepository;
        this.issueRepository = issueRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled || bookRepository.count() > 0 || studentRepository.count() > 0) {
            return;
        }

        Book b1 = createBook("978-0132350884", "Clean Code", "Robert C. Martin", "Computer Science", "Prentice Hall", 2008, 5, 3, "CS-A1");
        Book b2 = createBook("978-0134685991", "Effective Java", "Joshua Bloch", "Computer Science", "Addison-Wesley", 2018, 4, 3, "CS-A2");
        Book b3 = createBook("978-0201633610", "Design Patterns", "Erich Gamma et al.", "Software Engineering", "Addison-Wesley", 1994, 3, 2, "CS-B1");
        Book b4 = createBook("978-0262046305", "Introduction to Algorithms", "Thomas H. Cormen", "Algorithms", "MIT Press", 2022, 2, 0, "CS-C1");
        Book b5 = createBook("978-0596007126", "Head First Design Patterns", "Eric Freeman", "Software Engineering", "O'Reilly Media", 2004, 4, 4, "CS-B2");
        Book b6 = createBook("978-0135957059", "The Pragmatic Programmer", "David Thomas & Andrew Hunt", "Software Engineering", "Addison-Wesley", 2019, 3, 2, "CS-A3");
        Book b7 = createBook("978-1491950357", "Designing Data-Intensive Applications", "Martin Kleppmann", "Distributed Systems", "O'Reilly Media", 2017, 3, 2, "CS-D1");
        Book b8 = createBook("978-0062316097", "Sapiens: A Brief History of Humankind", "Yuval Noah Harari", "History", "Harper", 2015, 4, 4, "HIS-A1");
        Book b9 = createBook("978-0140449136", "The Odyssey", "Homer", "Classics", "Penguin Classics", 1996, 3, 3, "LIT-A4");
        Book b10 = createBook("978-0735619678", "Code Complete", "Steve McConnell", "Software Engineering", "Microsoft Press", 2004, 2, 2, "CS-B4");

        bookRepository.saveAll(List.of(b1, b2, b3, b4, b5, b6, b7, b8, b9, b10));

        Student s1 = createStudent("23110010001", "Aarav Sharma", "aarav.sharma@snuchennai.edu.in", "+91-9876543210", "Computer Science", "3rd Year");
        Student s2 = createStudent("23110010002", "Meera Nair", "meera.nair@snuchennai.edu.in", "+91-9876543211", "Information Technology", "2nd Year");
        Student s3 = createStudent("23110010003", "Rohan Verma", "rohan.verma@snuchennai.edu.in", "+91-9876543212", "Data Science", "4th Year");
        Student s4 = createStudent("23110010004", "Ananya Iyer", "ananya.iyer@snuchennai.edu.in", "+91-9876543213", "Electronics", "1st Year");
        Student s5 = createStudent("23110010005", "Kabir Patel", "kabir.patel@snuchennai.edu.in", "+91-9876543214", "Computer Science", "2nd Year");
        Student s6 = createStudent("23110010006", "Priya Menon", "priya.menon@snuchennai.edu.in", "+91-9876543215", "History", "3rd Year");

        studentRepository.saveAll(List.of(s1, s2, s3, s4, s5, s6));

        LocalDate today = LocalDate.now();
        issueRepository.saveAll(List.of(
            createIssue(b4, s1, today.minusDays(22), today.minusDays(8), null, IssueStatus.ISSUED, BigDecimal.ZERO, "Overdue reference book"),
            createIssue(b4, s3, today.minusDays(18), today.minusDays(4), null, IssueStatus.ISSUED, BigDecimal.ZERO, "Course assignment"),
            createIssue(b1, s2, today.minusDays(6), today.plusDays(8), null, IssueStatus.ISSUED, BigDecimal.ZERO, "Midterm prep"),
            createIssue(b1, s5, today.minusDays(4), today.plusDays(10), null, IssueStatus.ISSUED, BigDecimal.ZERO, null),
            createIssue(b2, s1, today.minusDays(3), today.plusDays(11), null, IssueStatus.ISSUED, BigDecimal.ZERO, null),
            createIssue(b3, s4, today.minusDays(10), today.plusDays(4), null, IssueStatus.ISSUED, BigDecimal.ZERO, null),
            createIssue(b6, s3, today.minusDays(2), today.plusDays(12), null, IssueStatus.ISSUED, BigDecimal.ZERO, "Thesis research"),
            createIssue(b7, s2, today.minusDays(1), today.plusDays(13), null, IssueStatus.ISSUED, BigDecimal.ZERO, null),
            createIssue(b5, s6, today.minusDays(30), today.minusDays(16), today.minusDays(13), IssueStatus.RETURNED, finePerDay.multiply(BigDecimal.valueOf(3)), "Returned 3 days late"),
            createIssue(b8, s5, today.minusDays(20), today.minusDays(6), today.minusDays(7), IssueStatus.RETURNED, BigDecimal.ZERO, "Returned on time")
        ));
    }

    private Book createBook(String isbn, String title, String author, String category,
                            String publisher, Integer year, int total, int available, String shelf) {
        Book book = new Book();
        book.setIsbn(isbn);
        book.setTitle(title);
        book.setAuthor(author);
        book.setCategory(category);
        book.setPublisher(publisher);
        book.setPublicationYear(year);
        book.setTotalCopies(total);
        book.setAvailableCopies(available);
        book.setShelfLocation(shelf);
        return book;
    }

    private Student createStudent(String code, String name, String email, String phone,
                                  String department, String academicYear) {
        Student student = new Student();
        student.setStudentCode(code);
        student.setFullName(name);
        student.setEmail(email);
        student.setPhone(phone);
        student.setDepartment(department);
        student.setAcademicYear(academicYear);
        return student;
    }

    private BookIssue createIssue(Book book, Student student, LocalDate issueDate, LocalDate dueDate,
                                  LocalDate returnDate, IssueStatus status, BigDecimal fine, String notes) {
        BookIssue issue = new BookIssue();
        issue.setBook(book);
        issue.setStudent(student);
        issue.setIssueDate(issueDate);
        issue.setDueDate(dueDate);
        issue.setReturnDate(returnDate);
        issue.setStatus(status);
        issue.setFineAmount(fine);
        issue.setNotes(notes);
        return issue;
    }
}

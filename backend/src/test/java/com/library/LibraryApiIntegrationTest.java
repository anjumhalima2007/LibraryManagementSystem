package com.library;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class LibraryApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullBookStudentIssueReturnAndFineWorkflow() throws Exception {
        // 1. Add a book with 1 copy
        String bookJson = """
            {
              "isbn": "978-0000000001",
              "title": "Domain-Driven Design",
              "author": "Eric Evans",
              "category": "Software Engineering",
              "publisher": "Addison-Wesley",
              "publicationYear": 2003,
              "totalCopies": 1,
              "shelfLocation": "CS-Z1"
            }
            """;

        MvcResult bookResult = mockMvc.perform(post("/api/books")
                .contentType(MediaType.APPLICATION_JSON)
                .content(bookJson))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.availableCopies").value(1))
            .andExpect(jsonPath("$.available").value(true))
            .andReturn();

        long bookId = objectMapper.readTree(bookResult.getResponse().getContentAsString()).get("id").asLong();

        // 2. Register two students (11-digit registration number & snuchennai.edu.in email)
        long student1Id = createStudent("23110010001", "Alice Test", "alice.test@snuchennai.edu.in");
        long student2Id = createStudent("23110010002", "Bob Test", "bob.test@snuchennai.edu.in");

        // 2b. Verify invalid registration number and email domain are rejected
        String invalidStudentJson = """
            {
              "studentCode": "STU-123",
              "fullName": "Bad Format",
              "email": "bad@example.com",
              "department": "Computer Science"
            }
            """;
        mockMvc.perform(post("/api/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidStudentJson))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors.studentCode", containsString("11 digits")))
            .andExpect(jsonPath("$.fieldErrors.email", containsString("snuchennai.edu.in")));

        // 3. Search book by author & check availability
        mockMvc.perform(get("/api/books").param("q", "Eric Evans"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(1)))
            .andExpect(jsonPath("$[0].title").value("Domain-Driven Design"));

        mockMvc.perform(get("/api/books/" + bookId + "/availability"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.available").value(true))
            .andExpect(jsonPath("$.availableCopies").value(1));

        // 4. Search student by 11-digit registration number
        mockMvc.perform(get("/api/students").param("q", "23110010001"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(1)))
            .andExpect(jsonPath("$[0].fullName").value("Alice Test"));

        // 5. Issue the single copy to student 1 (due 5 days ago so return incurs a 25.00 fine)
        LocalDate issueDate = LocalDate.now().minusDays(19);
        LocalDate dueDate = LocalDate.now().minusDays(5);
        String issueJson = """
            {
              "bookId": %d,
              "studentId": %d,
              "issueDate": "%s",
              "dueDate": "%s",
              "notes": "Integration test loan"
            }
            """.formatted(bookId, student1Id, issueDate, dueDate);

        MvcResult issueResult = mockMvc.perform(post("/api/issues")
                .contentType(MediaType.APPLICATION_JSON)
                .content(issueJson))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("ISSUED"))
            .andExpect(jsonPath("$.overdue").value(true))
            .andExpect(jsonPath("$.daysOverdue").value(5))
            .andExpect(jsonPath("$.estimatedFine").value(25.0))
            .andReturn();

        JsonNode issueNode = objectMapper.readTree(issueResult.getResponse().getContentAsString());
        long issueId = issueNode.get("id").asLong();

        // 6. Verify unavailable book cannot be issued again
        String secondIssueJson = """
            {
              "bookId": %d,
              "studentId": %d,
              "issueDate": "%s",
              "dueDate": "%s"
            }
            """.formatted(bookId, student2Id, LocalDate.now(), LocalDate.now().plusDays(14));

        mockMvc.perform(post("/api/issues")
                .contentType(MediaType.APPLICATION_JSON)
                .content(secondIssueJson))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.message", containsString("no copies are currently available")));

        // 7. Verify dashboard counts and properly encoded Rupee symbol
        mockMvc.perform(get("/api/dashboard"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalBookTitles").value(1))
            .andExpect(jsonPath("$.totalBookCopies").value(1))
            .andExpect(jsonPath("$.availableBookCopies").value(0))
            .andExpect(jsonPath("$.totalStudents").value(2))
            .andExpect(jsonPath("$.currentlyBorrowedBooks").value(1))
            .andExpect(jsonPath("$.overdueBooks").value(1))
            .andExpect(jsonPath("$.currencySymbol").value("\u20B9"));

        // 8. Verify cannot delete book or student with active borrow
        mockMvc.perform(delete("/api/books/" + bookId))
            .andExpect(status().isConflict());
        mockMvc.perform(delete("/api/students/" + student1Id))
            .andExpect(status().isConflict());

        // 9. Return the book today and verify 25.00 late fine & restored availability
        String returnJson = """
            {
              "returnDate": "%s",
              "notes": "Returned in good condition"
            }
            """.formatted(LocalDate.now());

        mockMvc.perform(post("/api/issues/" + issueId + "/return")
                .contentType(MediaType.APPLICATION_JSON)
                .content(returnJson))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("RETURNED"))
            .andExpect(jsonPath("$.fineAmount").value(25.0))
            .andExpect(jsonPath("$.bookAvailableCopies").value(1));

        // 10. Verify book is now available again and pending returns list is empty
        mockMvc.perform(get("/api/issues/pending"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(0)));

        mockMvc.perform(get("/api/books/" + bookId))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.availableCopies").value(1))
            .andExpect(jsonPath("$.available").value(true));
    }

    private long createStudent(String code, String name, String email) throws Exception {
        String studentJson = """
            {
              "studentCode": "%s",
              "fullName": "%s",
              "email": "%s",
              "phone": "9999999999",
              "department": "Computer Science",
              "academicYear": "2nd Year"
            }
            """.formatted(code, name, email);

        MvcResult result = mockMvc.perform(post("/api/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(studentJson))
            .andExpect(status().isCreated())
            .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }
}

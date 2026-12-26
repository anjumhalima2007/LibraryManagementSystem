package com.library.controller;

import com.library.dto.BookIssueResponse;
import com.library.dto.IssueBookRequest;
import com.library.dto.ReturnBookRequest;
import com.library.service.IssueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
public class IssueController {

    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @GetMapping
    public List<BookIssueResponse> getIssues(
        @RequestParam(required = false, defaultValue = "ALL") String status,
        @RequestParam(required = false) String q
    ) {
        return issueService.getIssues(status, q);
    }

    @GetMapping("/pending")
    public List<BookIssueResponse> getPendingReturns() {
        return issueService.getPendingReturns();
    }

    @GetMapping("/{id}")
    public BookIssueResponse getIssueById(@PathVariable Long id) {
        return issueService.getIssueById(id);
    }

    @PostMapping
    public ResponseEntity<BookIssueResponse> issueBook(@Valid @RequestBody IssueBookRequest request) {
        BookIssueResponse created = issueService.issueBook(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/{id}/return")
    public BookIssueResponse returnBook(
        @PathVariable Long id,
        @Valid @RequestBody(required = false) ReturnBookRequest request
    ) {
        return issueService.returnBook(id, request);
    }
}

package com.library.dto;

import java.util.List;

public record StudentDetailResponse(
    StudentResponse student,
    List<BookIssueResponse> activeIssues,
    List<BookIssueResponse> history
) {}

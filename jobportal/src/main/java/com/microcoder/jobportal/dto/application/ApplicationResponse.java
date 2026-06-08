package com.microcoder.jobportal.dto.application;

import com.microcoder.jobportal.model.ApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationResponse {

    private String id;
    private String jobId;
    private String jobTitle;
    private String company;
    private String applicantId;
    private String applicantName;
    private String applicantEmail;
    private String coverLetter;
    private ApplicationStatus status;
    private LocalDateTime appliedAt;
}
package com.microcoder.jobportal.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "applications")
public class Application {

    @Id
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

    private LocalDateTime updatedAt;
}
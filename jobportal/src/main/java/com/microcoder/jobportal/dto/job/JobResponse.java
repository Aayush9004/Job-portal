package com.microcoder.jobportal.dto.job;

import com.microcoder.jobportal.model.JobType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobResponse {

    private String id;
    private String title;
    private String description;
    private String company;
    private String location;
    private String salaryRange;
    private JobType jobType;
    private String recruiterId;
    private String recruiterName;
    private boolean active;
    private int applicantCount;
    private LocalDateTime createdAt;
}
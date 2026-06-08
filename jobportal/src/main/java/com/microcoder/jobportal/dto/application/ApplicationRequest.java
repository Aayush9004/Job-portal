package com.microcoder.jobportal.dto.application;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ApplicationRequest {

    @NotBlank(message = "Job ID is required")
    private String jobId;

    private String coverLetter;
}
package com.microcoder.jobportal.controller;

import com.microcoder.jobportal.dto.application.ApplicationRequest;
import com.microcoder.jobportal.dto.application.ApplicationResponse;
import com.microcoder.jobportal.model.ApplicationStatus;
import com.microcoder.jobportal.service.ApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/applications")
@RequiredArgsConstructor
@Tag(name = "Applications", description = "Job application endpoints")
public class ApplicationController {

    private final ApplicationService applicationService;

    // ─── JOBSEEKER ENDPOINTS ─────────────────────────────────────────────

    @PostMapping("/apply")
    @Operation(summary = "Apply to a job", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApplicationResponse> applyToJob(@Valid @RequestBody ApplicationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(applicationService.applyToJob(request));
    }

    @GetMapping("/my-applications")
    @Operation(summary = "Get all my applications", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<ApplicationResponse>> getMyApplications() {
        return ResponseEntity.ok(applicationService.getMyApplications());
    }

    @DeleteMapping("/withdraw/{applicationId}")
    @Operation(summary = "Withdraw a pending application", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> withdrawApplication(@PathVariable String applicationId) {
        applicationService.withdrawApplication(applicationId);
        return ResponseEntity.noContent().build();
    }

    // ─── RECRUITER ENDPOINTS ─────────────────────────────────────────────

    @GetMapping("/job/{jobId}")
    @Operation(summary = "Get all applications for a job", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<ApplicationResponse>> getApplicationsForJob(@PathVariable String jobId) {
        return ResponseEntity.ok(applicationService.getApplicationsForJob(jobId));
    }

    @PatchMapping("/status/{applicationId}")
    @Operation(summary = "Update application status", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApplicationResponse> updateApplicationStatus(
            @PathVariable String applicationId,
            @RequestParam ApplicationStatus status) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(applicationId, status));
    }
}
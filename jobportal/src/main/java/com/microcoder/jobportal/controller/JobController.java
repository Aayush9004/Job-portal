package com.microcoder.jobportal.controller;

import com.microcoder.jobportal.dto.job.JobRequest;
import com.microcoder.jobportal.dto.job.JobResponse;
import com.microcoder.jobportal.service.JobService;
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
@RequestMapping("/api/v1/jobs")
@RequiredArgsConstructor
@Tag(name = "Jobs", description = "Job posting and search endpoints")
public class JobController {

    private final JobService jobService;

    // ─── PUBLIC ENDPOINTS ───────────────────────────────────────────────

    @GetMapping("/public/all")
    @Operation(summary = "Get all active jobs", description = "Public endpoint, no auth required")
    public ResponseEntity<List<JobResponse>> getAllActiveJobs() {
        return ResponseEntity.ok(jobService.getAllActiveJobs());
    }

    @GetMapping("/public/{jobId}")
    @Operation(summary = "Get job by ID", description = "Public endpoint, no auth required")
    public ResponseEntity<JobResponse> getJobById(@PathVariable String jobId) {
        return ResponseEntity.ok(jobService.getJobById(jobId));
    }

    @GetMapping("/public/search/title")
    @Operation(summary = "Search jobs by title", description = "Public endpoint, no auth required")
    public ResponseEntity<List<JobResponse>> searchByTitle(@RequestParam String title) {
        return ResponseEntity.ok(jobService.searchByTitle(title));
    }

    @GetMapping("/public/search/location")
    @Operation(summary = "Search jobs by location", description = "Public endpoint, no auth required")
    public ResponseEntity<List<JobResponse>> searchByLocation(@RequestParam String location) {
        return ResponseEntity.ok(jobService.searchByLocation(location));
    }

    // ─── RECRUITER ENDPOINTS ─────────────────────────────────────────────

    @PostMapping("/recruiter/create")
    @Operation(summary = "Create a new job", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<JobResponse> createJob(@Valid @RequestBody JobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.createJob(request));
    }

    @GetMapping("/recruiter/my-jobs")
    @Operation(summary = "Get all jobs posted by current recruiter", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<JobResponse>> getMyPostedJobs() {
        return ResponseEntity.ok(jobService.getMyPostedJobs());
    }

    @PutMapping("/recruiter/update/{jobId}")
    @Operation(summary = "Update a job", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<JobResponse> updateJob(@PathVariable String jobId,
                                                 @Valid @RequestBody JobRequest request) {
        return ResponseEntity.ok(jobService.updateJob(jobId, request));
    }

    @DeleteMapping("/recruiter/delete/{jobId}")
    @Operation(summary = "Delete a job", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> deleteJob(@PathVariable String jobId) {
        jobService.deleteJob(jobId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/recruiter/toggle/{jobId}")
    @Operation(summary = "Toggle job active/inactive status", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<JobResponse> toggleJobStatus(@PathVariable String jobId) {
        return ResponseEntity.ok(jobService.toggleJobStatus(jobId));
    }
}
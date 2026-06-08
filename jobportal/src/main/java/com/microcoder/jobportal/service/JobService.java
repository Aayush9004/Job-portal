package com.microcoder.jobportal.service;

import com.microcoder.jobportal.dto.job.JobRequest;
import com.microcoder.jobportal.dto.job.JobResponse;
import com.microcoder.jobportal.exception.BadRequestException;
import com.microcoder.jobportal.exception.ResourceNotFoundException;
import com.microcoder.jobportal.exception.UnauthorizedException;
import com.microcoder.jobportal.model.Job;
import com.microcoder.jobportal.model.User;
import com.microcoder.jobportal.repository.JobRepository;
import com.microcoder.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    @CacheEvict(value = "jobs", allEntries = true)
    public JobResponse createJob(JobRequest request) {
        User recruiter = getCurrentUser();

        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .company(request.getCompany())
                .location(request.getLocation())
                .salaryRange(request.getSalaryRange())
                .jobType(request.getJobType())
                .recruiterId(recruiter.getId())
                .recruiterName(recruiter.getFullName())
                .active(true)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        return mapToResponse(jobRepository.save(job));
    }

    @Cacheable(value = "jobs", key = "'all_active'")
    public List<JobResponse> getAllActiveJobs() {
        return jobRepository.findByActiveTrue()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public JobResponse getJobById(String jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
        return mapToResponse(job);
    }

    public List<JobResponse> searchByTitle(String title) {
        return jobRepository.findByActiveTrueAndTitleContainingIgnoreCase(title)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<JobResponse> searchByLocation(String location) {
        return jobRepository.findByActiveTrueAndLocationContainingIgnoreCase(location)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<JobResponse> getMyPostedJobs() {
        User recruiter = getCurrentUser();
        return jobRepository.findByRecruiterId(recruiter.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @CacheEvict(value = "jobs", allEntries = true)
    public JobResponse updateJob(String jobId, JobRequest request) {
        User recruiter = getCurrentUser();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

        if (!job.getRecruiterId().equals(recruiter.getId())) {
            throw new UnauthorizedException("You are not authorized to update this job");
        }

        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setCompany(request.getCompany());
        job.setLocation(request.getLocation());
        job.setSalaryRange(request.getSalaryRange());
        job.setJobType(request.getJobType());
        job.setUpdatedAt(LocalDateTime.now());

        return mapToResponse(jobRepository.save(job));
    }

    @CacheEvict(value = "jobs", allEntries = true)
    public void deleteJob(String jobId) {
        User recruiter = getCurrentUser();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

        if (!job.getRecruiterId().equals(recruiter.getId())) {
            throw new UnauthorizedException("You are not authorized to delete this job");
        }

        jobRepository.delete(job);
    }

    @CacheEvict(value = "jobs", allEntries = true)
    public JobResponse toggleJobStatus(String jobId) {
        User recruiter = getCurrentUser();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

        if (!job.getRecruiterId().equals(recruiter.getId())) {
            throw new UnauthorizedException("You are not authorized to modify this job");
        }

        job.setActive(!job.isActive());
        job.setUpdatedAt(LocalDateTime.now());
        return mapToResponse(jobRepository.save(job));
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private JobResponse mapToResponse(Job job) {
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .company(job.getCompany())
                .location(job.getLocation())
                .salaryRange(job.getSalaryRange())
                .jobType(job.getJobType())
                .recruiterId(job.getRecruiterId())
                .recruiterName(job.getRecruiterName())
                .active(job.isActive())
                .applicantCount(job.getApplicantIds().size())
                .createdAt(job.getCreatedAt())
                .build();
    }
}
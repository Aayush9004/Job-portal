package com.microcoder.jobportal.service;

import com.microcoder.jobportal.dto.application.ApplicationRequest;
import com.microcoder.jobportal.dto.application.ApplicationResponse;
import com.microcoder.jobportal.exception.BadRequestException;
import com.microcoder.jobportal.exception.ResourceNotFoundException;
import com.microcoder.jobportal.exception.UnauthorizedException;
import com.microcoder.jobportal.model.Application;
import com.microcoder.jobportal.model.ApplicationStatus;
import com.microcoder.jobportal.model.Job;
import com.microcoder.jobportal.model.User;
import com.microcoder.jobportal.repository.ApplicationRepository;
import com.microcoder.jobportal.repository.JobRepository;
import com.microcoder.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public ApplicationResponse applyToJob(ApplicationRequest request) {
        User applicant = getCurrentUser();

        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + request.getJobId()));

        if (!job.isActive()) {
            throw new BadRequestException("This job is no longer accepting applications");
        }

        if (applicationRepository.existsByJobIdAndApplicantId(job.getId(), applicant.getId())) {
            throw new BadRequestException("You have already applied to this job");
        }

        Application application = Application.builder()
                .jobId(job.getId())
                .jobTitle(job.getTitle())
                .company(job.getCompany())
                .applicantId(applicant.getId())
                .applicantName(applicant.getFullName())
                .applicantEmail(applicant.getEmail())
                .coverLetter(request.getCoverLetter())
                .status(ApplicationStatus.PENDING)
                .appliedAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        applicationRepository.save(application);

        job.getApplicantIds().add(applicant.getId());
        jobRepository.save(job);

        applicant.getAppliedJobIds().add(job.getId());
        userRepository.save(applicant);

        return mapToResponse(application);
    }

    public List<ApplicationResponse> getMyApplications() {
        User applicant = getCurrentUser();
        return applicationRepository.findByApplicantId(applicant.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ApplicationResponse> getApplicationsForJob(String jobId) {
        User recruiter = getCurrentUser();

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

        if (!job.getRecruiterId().equals(recruiter.getId())) {
            throw new UnauthorizedException("You are not authorized to view these applications");
        }

        return applicationRepository.findByJobId(jobId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ApplicationResponse updateApplicationStatus(String applicationId, ApplicationStatus status) {
        User recruiter = getCurrentUser();

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + applicationId));

        Job job = jobRepository.findById(application.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (!job.getRecruiterId().equals(recruiter.getId())) {
            throw new UnauthorizedException("You are not authorized to update this application");
        }

        application.setStatus(status);
        application.setUpdatedAt(LocalDateTime.now());

        return mapToResponse(applicationRepository.save(application));
    }

    public void withdrawApplication(String applicationId) {
        User applicant = getCurrentUser();

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + applicationId));

        if (!application.getApplicantId().equals(applicant.getId())) {
            throw new UnauthorizedException("You are not authorized to withdraw this application");
        }

        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new BadRequestException("Only pending applications can be withdrawn");
        }

        Job job = jobRepository.findById(application.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        job.getApplicantIds().remove(applicant.getId());
        jobRepository.save(job);

        applicant.getAppliedJobIds().remove(job.getId());
        userRepository.save(applicant);

        applicationRepository.delete(application);
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private ApplicationResponse mapToResponse(Application application) {
        return ApplicationResponse.builder()
                .id(application.getId())
                .jobId(application.getJobId())
                .jobTitle(application.getJobTitle())
                .company(application.getCompany())
                .applicantId(application.getApplicantId())
                .applicantName(application.getApplicantName())
                .applicantEmail(application.getApplicantEmail())
                .coverLetter(application.getCoverLetter())
                .status(application.getStatus())
                .appliedAt(application.getAppliedAt())
                .build();
    }
}
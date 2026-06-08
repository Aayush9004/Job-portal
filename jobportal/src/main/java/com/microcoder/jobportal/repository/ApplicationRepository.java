package com.microcoder.jobportal.repository;

import com.microcoder.jobportal.model.Application;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends MongoRepository<Application, String> {
    List<Application> findByApplicantId(String applicantId);
    List<Application> findByJobId(String jobId);
    Optional<Application> findByJobIdAndApplicantId(String jobId, String applicantId);
    boolean existsByJobIdAndApplicantId(String jobId, String applicantId);
}
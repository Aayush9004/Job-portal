package com.microcoder.jobportal.repository;

import com.microcoder.jobportal.model.Job;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface JobRepository extends MongoRepository<Job, String> {
    List<Job> findByActiveTrue();
    List<Job> findByRecruiterId(String recruiterId);
    List<Job> findByActiveTrueAndLocationContainingIgnoreCase(String location);
    List<Job> findByActiveTrueAndTitleContainingIgnoreCase(String title);
}
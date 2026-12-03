package com.careeros.backend.repository;

import com.careeros.backend.model.ApprovalStatus;
import com.careeros.backend.model.Job;
import com.careeros.backend.model.JobStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface JobRepository extends MongoRepository<Job, String> {
    List<Job> findAllByOrderByCreatedAtDesc();
    List<Job> findByRecruiterIdOrderByCreatedAtDesc(String recruiterId);
    List<Job> findByStatusAndApprovalStatusOrderByCreatedAtDesc(JobStatus status, ApprovalStatus approvalStatus);
    long countByRecruiterIdAndStatus(String recruiterId, JobStatus status);
    long countByStatusAndApprovalStatus(JobStatus status, ApprovalStatus approvalStatus);
    long countByApprovalStatus(ApprovalStatus approvalStatus);
}

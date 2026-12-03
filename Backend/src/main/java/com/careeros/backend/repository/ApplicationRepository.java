package com.careeros.backend.repository;

import com.careeros.backend.model.Application;
import com.careeros.backend.model.ApplicationStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends MongoRepository<Application, String> {
    List<Application> findByStudentIdOrderByAppliedAtDesc(String studentId);
    List<Application> findByRecruiterIdOrderByAppliedAtDesc(String recruiterId);
    List<Application> findByJobIdOrderByAppliedAtDesc(String jobId);
    Optional<Application> findByJobIdAndStudentId(String jobId, String studentId);
    boolean existsByJobIdAndStudentId(String jobId, String studentId);
    void deleteByJobId(String jobId);
    long countByStudentId(String studentId);
    long countByRecruiterId(String recruiterId);
    long countByRecruiterIdAndStatus(String recruiterId, ApplicationStatus status);
    long countByStatus(ApplicationStatus status);
}

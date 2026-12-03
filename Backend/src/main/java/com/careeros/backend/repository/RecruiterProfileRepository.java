package com.careeros.backend.repository;

import com.careeros.backend.model.RecruiterProfile;
import com.careeros.backend.model.VerificationStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface RecruiterProfileRepository extends MongoRepository<RecruiterProfile, String> {
    Optional<RecruiterProfile> findByUserId(String userId);
    List<RecruiterProfile> findAllByOrderByUpdatedAtDesc();
    long countByVerificationStatus(VerificationStatus status);
}

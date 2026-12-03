package com.careeros.backend.repository;

import com.careeros.backend.model.StudentProfile;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface StudentProfileRepository extends MongoRepository<StudentProfile, String> {
    Optional<StudentProfile> findByUserId(String userId);
    List<StudentProfile> findByUserIdIn(List<String> userIds);
}

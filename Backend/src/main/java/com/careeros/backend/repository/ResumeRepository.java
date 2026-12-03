package com.careeros.backend.repository;

import com.careeros.backend.model.Resume;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends MongoRepository<Resume, String> {
    Optional<Resume> findByUserId(String userId);
    List<Resume> findByUserIdIn(List<String> userIds);
}

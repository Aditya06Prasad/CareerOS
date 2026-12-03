package com.careeros.backend.repository;

import com.careeros.backend.model.SecurityEvent;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SecurityEventRepository extends MongoRepository<SecurityEvent, String> {

    List<SecurityEvent> findAllByOrderByCreatedAtDesc();
}
